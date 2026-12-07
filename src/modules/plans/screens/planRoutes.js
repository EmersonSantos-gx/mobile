const express = require('express');
const { pool } = require('../../config/db');
const { authRequired } = require('../../middlewares/authMiddleware');

const router = express.Router();

// Listar planos de ação (opcional ?establishment_id=1&status=PENDING&due=today)
router.get('/', authRequired, async (req, res) => {
  try {
    const { establishment_id, status, due } = req.query;
    const params = [];

    let sql = `
      SELECT p.*, e.trade_name AS establishment_name
      FROM action_plans p
      INNER JOIN establishments e ON e.id = p.establishment_id
      WHERE 1 = 1
    `;

    if (req.user.role !== 'ADMIN') {
      sql += ` AND p.establishment_id IN (
        SELECT establishment_id FROM user_establishments WHERE user_id = ?
      )`;
      params.push(req.user.id);
    }

    if (establishment_id) {
      sql += ' AND p.establishment_id = ?';
      params.push(establishment_id);
    }

    if (status) {
      sql += ' AND p.status = ?';
      params.push(status);
    }

    if (due === 'today') {
      sql += ' AND p.due_date = CURDATE()';
    }

    sql += ' ORDER BY p.due_date ASC, p.id DESC';

    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error('Erro em GET /plans:', error);
    return res.status(500).json({ message: 'Erro ao listar planos de ação.' });
  }
});

// Criar ação corretiva / pendência
router.post('/', authRequired, async (req, res) => {
  try {
    const {
      establishment_id,
      inspection_id,
      answer_id,
      title,
      description,
      sector,
      responsible_role,
      due_date,
    } = req.body;

    if (!establishment_id || !title || !due_date) {
      return res.status(400).json({
        message: 'establishment_id, title e due_date são obrigatórios.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO action_plans
        (establishment_id, inspection_id, answer_id, title, description,
         sector, responsible_role, due_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        establishment_id,
        inspection_id || null,
        answer_id || null,
        title.trim(),
        description || null,
        sector || null,
        responsible_role || null,
        due_date,
      ]
    );

    const [created] = await pool.query(
      'SELECT * FROM action_plans WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    return res.status(201).json(created[0]);
  } catch (error) {
    console.error('Erro em POST /plans:', error);
    return res.status(500).json({ message: 'Erro ao criar ação no plano.' });
  }
});

// Atualizar status da ação (PENDING, IN_PROGRESS, RESOLVED)
router.patch('/:id/status', authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'IN_PROGRESS', 'RESOLVED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status inválido.' });
    }

    const resolvedAt = status === 'RESOLVED' ? new Date() : null;

    await pool.query(
      `UPDATE action_plans
       SET status = ?, resolved_at = ?
       WHERE id = ?`,
      [status, resolvedAt, id]
    );

    const [rows] = await pool.query(
      'SELECT * FROM action_plans WHERE id = ? LIMIT 1',
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Ação não encontrada.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error('Erro em PATCH /plans/:id/status:', error);
    return res.status(500).json({ message: 'Erro ao atualizar ação.' });
  }
});

module.exports = router;