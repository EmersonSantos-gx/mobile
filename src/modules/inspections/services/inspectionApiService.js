import api from '../../../services/api';

export const inspectionApiService = {
  async getActiveTemplates() {
    const { data } = await api.get('/checklists/templates');
    return data;
  },

  async getTemplateFull(templateId) {
    const { data } = await api.get(`/checklists/templates/${templateId}/full`);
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
    const { data } = await api.get(`/inspections/${inspectionId}`);
    return data;
  },

  async saveAnswer(inspectionId, questionId, { status, observation }) {
    const { data } = await api.put(
      `/inspections/${inspectionId}/answers/${questionId}`,
      { status, observation }
    );
    return data.answer;
  },

  async uploadAnswerMedia(answerId, fileAsset) {
    const formData = new FormData();
    const isVideo =
      fileAsset.type === 'video' ||
      (fileAsset.mimeType && fileAsset.mimeType.startsWith('video/'));

    formData.append('file', {
      uri: fileAsset.uri,
      name:
        fileAsset.fileName ||
        (isVideo
          ? `evidencia_${Date.now()}.mp4`
          : `evidencia_${Date.now()}.jpg`),
      type:
        fileAsset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg'),
    });

    const { data } = await api.post(
      `/inspections/answers/${answerId}/media`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return data;
  },

  async completeInspection(inspectionId, summaryNotes = '') {
    const { data } = await api.post(`/inspections/${inspectionId}/complete`, {
      summary_notes: summaryNotes,
    });
    return data;
  },

  async listPlans(params = {}) {
    const { data } = await api.get('/plans', { params });
    return data;
  },

  async createPlan(payload) {
    const { data } = await api.post('/plans', payload);
    return data;
  },

  async updatePlanStatus(planId, status) {
    const { data } = await api.patch(`/plans/${planId}/status`, { status });
    return data;
  },
};