import api from '../../../services/api';
import {
  fetchWithCache,
  sendOrEnqueue,
} from '../../../services/offlineSyncService';
import { compressEvidenceImage } from '../../../shared/utils/compressImage';
import { schedulePlanDeadlineNotifications } from '../../../services/pushNotificationService';

export const inspectionApiService = {
  async getActiveTemplates() {
    const { data } = await fetchWithCache(
      '/checklists/templates',
      {},
      'checklists:templates'
    );
    return data;
  },

  async getTemplateFull(templateId) {
    const { data } = await fetchWithCache(
      `/checklists/templates/${templateId}/full`,
      {},
      `checklists:template:${templateId}`
    );
    return data;
  },

  async startInspection({ establishment_id, template_id, sector }) {
    const { data } = await api.post('/inspections', {
      establishment_id,
      template_id,
      sector,
    });
    return data;
  },

  async getInspectionDetails(inspectionId) {
    const { data } = await fetchWithCache(
      `/inspections/${inspectionId}`,
      {},
      `inspection:${inspectionId}`
    );
    return data;
  },

  async saveAnswer(inspectionId, questionId, { status, observation }) {
    const result = await sendOrEnqueue({
      method: 'put',
      url: `/inspections/${inspectionId}/answers/${questionId}`,
      data: { status, observation },
      label: `Resposta da inspeção #${inspectionId}`,
    });

    if (result.synced) {
      return result.response?.answer || result.response;
    }

    return {
      id: `offline-${inspectionId}-${questionId}`,
      inspection_id: inspectionId,
      question_id: questionId,
      status,
      observation,
      pendingSync: true,
    };
  },

  async uploadAnswerMedia(answerId, fileAsset) {
    const isVideo =
      fileAsset.type === 'video' ||
      (fileAsset.mimeType && fileAsset.mimeType.startsWith('video/'));

    let finalUri = fileAsset.uri;
    let finalName =
      fileAsset.fileName ||
      (isVideo
        ? `evidencia_${Date.now()}.mp4`
        : `evidencia_${Date.now()}.jpg`);
    let finalMime =
      fileAsset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');

    if (!isVideo && finalUri) {
      finalUri = await compressEvidenceImage(finalUri, {
        maxWidth: 1280,
        compress: 0.72,
      });
      finalName = finalName.replace(/\.[^.]+$/, '') + '.jpg';
      finalMime = 'image/jpeg';
    }

    const result = await sendOrEnqueue({
      method: 'post',
      url: `/inspections/answers/${answerId}/media`,
      file: {
        fieldName: 'file',
        uri: finalUri,
        name: finalName,
        type: finalMime,
      },
      label: isVideo ? 'Vídeo de evidência' : 'Foto de evidência',
    });

    if (result.synced) {
      return result.response;
    }

    return {
      id: `offline-media-${Date.now()}`,
      answer_id: answerId,
      file_url: finalUri,
      uri: finalUri,
      media_type: isVideo ? 'video' : 'image',
      pendingSync: true,
    };
  },

  async completeInspection(inspectionId, summaryNotes = '') {
    const result = await sendOrEnqueue({
      method: 'post',
      url: `/inspections/${inspectionId}/complete`,
      data: { summary_notes: summaryNotes },
      label: `Finalização da inspeção #${inspectionId}`,
    });

    if (result.synced) {
      return result.response;
    }

    return {
      id: inspectionId,
      status: 'completed',
      summary_notes: summaryNotes,
      pendingSync: true,
    };
  },

  async sendReportToAdmin(inspectionId, { establishment_id, summary_notes = '' } = {}) {
    const payload = {
      establishment_id: establishment_id || null,
      status: 'COMPLETED',
      sync_status: 'SYNCED',
      report_sent_at: new Date().toISOString(),
      ...(summary_notes ? { summary_notes } : {}),
    };

    const result = await sendOrEnqueue({
      method: 'post',
      url: `/inspections/${inspectionId}/complete`,
      data: payload,
      label: `Envio de relatório da inspeção #${inspectionId}`,
    });

    if (result.synced) {
      return result.response;
    }

    return {
      id: inspectionId,
      ...payload,
      pendingSync: true,
    };
  },

  async listPlans(params = {}) {
    const cacheKey = `plans:${JSON.stringify(params || {})}`;
    const { data } = await fetchWithCache('/plans', { params }, cacheKey);
    if (Array.isArray(data)) {
      schedulePlanDeadlineNotifications(data);
    }
    return data;
  },

  async createPlan(payload) {
    const result = await sendOrEnqueue({
      method: 'post',
      url: '/plans',
      data: payload,
      label: `Plano de ação: ${payload?.title || 'Novo plano'}`,
    });

    if (result.synced) {
      return result.response;
    }

    return {
      id: `offline-plan-${Date.now()}`,
      ...payload,
      status: payload?.status || 'pending',
      pendingSync: true,
    };
  },

  async updatePlanStatus(planId, status) {
    const result = await sendOrEnqueue({
      method: 'patch',
      url: `/plans/${planId}/status`,
      data: { status },
      label: `Status do plano #${planId}`,
    });

    if (result.synced) {
      return result.response;
    }

    return {
      id: planId,
      status,
      pendingSync: true,
    };
  },
};