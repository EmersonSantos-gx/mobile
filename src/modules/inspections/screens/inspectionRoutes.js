const express = require('express');
const { pool } = require('../../config/db');
const { authRequired } = require('../../middlewares/authMiddleware');
const { upload } = require('../../config/upload');

const router = express.Router();

// Recalcula contadores e conformidade na tabela inspections
async function recalculateInspectionStats(connection, inspectionId) {
  const [[insp]] = await connection.query(
    'SELECT template_id FROM inspections WHERE id = ? LIMIT 1',
    [inspectionId]
  );
  if (!insp) return;

  const [[totalRow]] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM checklist_questions q
     INNER JOIN checklist_sections s ON s.id = q.section_id
     WHERE s.template_id = ? AND q.is_active = 1`,
    [insp.template_id]
  );

  const [[counts]] = await connection.query(
    `SELECT
       COUNT(*) AS answered,
       SUM(CASE WHEN status = 'CONFORMING' THEN 1 ELSE 0 END) AS conforming,
       SUM(CASE WHEN status = 'NON_CONFORMING' THEN 1 ELSE 0 END) AS non_conforming,
       SUM(CASE WHEN status = 'NOT_APPLICABLE' THEN 1 ELSE 0 END) AS not_applicable
     FROM inspection_answers
     WHERE inspection_id = ?`,
    [inspectionId]
  );

  const totalQuestions = Number(totalRow?.total || 0);
  const answeredQuestions = Number(counts?.answered || 0);
  const conformingCount = Number(counts?.conforming || 0);
  const nonConformingCount = Number(counts?.non_conforming || 0);
  const notApplicableCount = Number(counts?.not_applicable || 0);

  const evaluated = conformingCount + nonConformingCount;
  const conformityScore =
    evaluated > 0 ? Number(((conformingCount / evaluated) * 100).toFixed(2)) : 0;

  await connection.query(
    `UPDATE inspections
     SET total_questions = ?,
         answered_questions = ?,
         conforming_count = ?,
         non_conforming_count = ?,
         not_applicable_count = ?,
         conformity_score = ?
     WHERE id = ?`,
    [
      totalQuestions,
      answeredQuestions,
      conformingCount,
      nonConformingCount,
      notApplicableCount,
      conformityScore,
      inspectionId,
    ]
  );
}

// Listar inspeções (opcional ?establishment_id=1&status=IN_PROGRESS)
router.get('/', authRequired, async (req, res) => {
  try {
    const { establishment_id, status } = req.query;
    const params = [];
    let sql = `
      SELECT i.*, e.trade_name AS establishment_name, t.title AS template_title,
             u.name AS inspector_name
      FROM inspections i
      INNER JOIN establishments e ON e.id = i.establishment_id
      INNER JOIN checklist_templates t ON t.id = i.template_id
      INNER JOIN users u ON u.id = i.inspector_id
      WHERE 1 = 1
    `;

    if (req.user.role !== 'ADMIN') {
      sql += ` AND i.establishment_id IN (
        SELECT establishment_id FROM user_establishments WHERE user_id = ?
      )`;
      params.push(req.user.id);
    }

    if (establishment_id) {
      sql += ' AND i.establishment_id = ?';
      params.push(establishment_id);
    }

    if (status) {
      sql += ' AND i.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY i.started_at DESC';

    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error('Erro em GET /inspections:', error);
    return res.status(500).json({ message: 'Erro ao listar inspeções.' });
  }
});

// Iniciar nova inspeção em um estabelecimento
router.post('/', authRequired, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { establishment_id, template_id, sector } = req.body;

    if (!establishment_id || !template_id) {
      return res
        .status(400)
        .json({ message: 'establishment_id e template_id são obrigatórios.' });
    }

    await connection.beginTransaction();

    const [result] = await connection.query(
      `INSERT INTO inspections
        (establishment_id, template_id, inspector_id, sector, status)
       VALUES (?, ?, ?, ?, 'IN_PROGRESS')`,
      [establishment_id, template_id, req.user.id, sector || null]
    );

    const inspectionId = result.insertId;
    await recalculateInspectionStats(connection, inspectionId);

    await connection.commit();

    const [created] = await connection.query(
      'SELECT * FROM inspections WHERE id = ? LIMIT 1',
      [inspectionId]
    );

    return res.status(201).json(created[0]);
  } catch (error) {
    await connection.rollback();
    console.error('Erro em POST /inspections:', error);
    return res.status(500).json({ message: 'Erro ao iniciar inspeção.' });
  } finally {
    connection.release();
  }
});

// Buscar inspeção detalhada com respostas e mídias
router.get('/:id', authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const [[inspection]] = await pool.query(
      `SELECT i.*, e.trade_name AS establishment_name, t.title AS template_title,
              u.name AS inspector_name
       FROM inspections i
       INNER JOIN establishments e ON e.id = i.establishment_id
       INNER JOIN checklist_templates t ON t.id = i.template_id
       INNER JOIN users u ON u.id = i.inspector_id
       WHERE i.id = ? LIMIT 1`,
      [id]
    );

    if (!inspection) {
      return res.status(404).json({ message: 'Inspeção não encontrada.' });
    }

    const [answers] = await pool.query(
      `SELECT * FROM inspection_answers WHERE inspection_id = ? ORDER BY id ASC`,
      [id]
    );

    const [media] = await pool.query(
      `SELECT m.*
       FROM inspection_answer_media m
       INNER JOIN inspection_answers a ON a.id = m.answer_id
       WHERE a.inspection_id = ?
       ORDER BY m.created_at ASC`,
      [id]
    );

    const answersWithMedia = answers.map((ans) => ({
      ...ans,
      media: media.filter((m) => m.answer_id === ans.id),
    }));

    return res.json({
      ...inspection,
      answers: answersWithMedia,
    });
  } catch (error) {
    console.error('Erro em GET /inspections/:id:', error);
    return res.status(500).json({ message: 'Erro ao buscar inspeção.' });
  }
});

// Salvar ou atualizar resposta de uma pergunta na inspeção
router.put('/:id/answers/:questionId', authRequired, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id, questionId } = req.params;
    const { status, observation } = req.body;

    const validStatuses = ['CONFORMING', 'NON_CONFORMING', 'NOT_APPLICABLE'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: 'status deve ser CONFORMING, NON_CONFORMING ou NOT_APPLICABLE.',
      });
    }

    const [[question]] = await connection.query(
      'SELECT id, question_text FROM checklist_questions WHERE id = ? LIMIT 1',
      [questionId]
    );

    if (!question) {
      return res.status(404).json({ message: 'Pergunta não encontrada.' });
    }

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO inspection_answers
        (inspection_id, question_id, question_snapshot, status, observation)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        question_snapshot = VALUES(question_snapshot),
        status = VALUES(status),
        observation = VALUES(observation),
        answered_at = CURRENT_TIMESTAMP`,
      [id, questionId, question.question_text, status, observation || null]
    );

    const [[answerRow]] = await connection.query(
      `SELECT * FROM inspection_answers
       WHERE inspection_id = ? AND question_id = ? LIMIT 1`,
      [id, questionId]
    );

    await recalculateInspectionStats(connection, id);
    await connection.commit();

    return res.json({ answer: answerRow });
  } catch (error) {
    await connection.rollback();
    console.error('Erro em PUT /inspections/:id/answers/:questionId:', error);
    return res.status(500).json({ message: 'Erro ao salvar resposta.' });
  } finally {
    connection.release();
  }
});

// Anexar foto ou vídeo a uma resposta (multipart/form-data com campo "file")
router.post(
  '/answers/:answerId/media',
  authRequired,
  upload.single('file'),
  async (req, res) => {
    try {
      const { answerId } = req.params;

      if (!req.file) {
        return res
          .status(400)
          .json({ message: 'Nenhum arquivo de foto ou vídeo enviado.' });
      }

      const [[answer]] = await pool.query(
        'SELECT id FROM inspection_answers WHERE id = ? LIMIT 1',
        [answerId]
      );

      if (!answer) {
        return res.status(404).json({ message: 'Resposta não encontrada.' });
      }

      const isVideo = req.file.mimetype.startsWith('video/');
      const mediaType = isVideo ? 'VIDEO' : 'PHOTO';
      const fileUrl = `/uploads/${req.file.filename}`;

      const [result] = await pool.query(
        `INSERT INTO inspection_answer_media
          (answer_id, media_type, file_url, file_name, mime_type, size_bytes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          answerId,
          mediaType,
          fileUrl,
          req.file.originalname,
          req.file.mimetype,
          req.file.size,
        ]
      );

      return res.status(201).json({
        id: result.insertId,
        answer_id: Number(answerId),
        media_type: mediaType,
        file_url: fileUrl,
        mime_type: req.file.mimetype,
      });
    } catch (error) {
      console.error('Erro em POST /inspections/answers/:answerId/media:', error);
      return res.status(500).json({ message: 'Erro ao salvar mídia.' });
    }
  }
);

// Concluir inspeção e atualizar conformidade do estabelecimento
router.post('/:id/complete', authRequired, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const { summary_notes } = req.body || {};

    await connection.beginTransaction();
    await recalculateInspectionStats(connection, id);

    await connection.query(
      `UPDATE inspections
       SET status = 'COMPLETED',
           summary_notes = COALESCE(?, summary_notes),
           completed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [summary_notes || null, id]
    );

    const [[inspection]] = await connection.query(
      'SELECT * FROM inspections WHERE id = ? LIMIT 1',
      [id]
    );

    if (inspection) {
      await connection.query(
        'UPDATE establishments SET conformity_score = ? WHERE id = ?',
        [inspection.conformity_score, inspection.establishment_id]
      );
    }

    await connection.commit();
    return res.json(inspection || {});
  } catch (error) {
    await connection.rollback();
    console.error('Erro em POST /inspections/:id/complete:', error);
    return res.status(500).json({ message: 'Erro ao concluir inspeção.' });
  } finally {
    connection.release();
  }
});

module.exports = router;