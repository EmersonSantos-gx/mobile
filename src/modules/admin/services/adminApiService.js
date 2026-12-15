import api from '../../../services/api';

export const adminApiService = {
  // 01. Visão geral (indicadores agregados)
  async getDashboardOverview() {
    const [pendingRes, activeRes, blockedRes, estRes, tplRes, inspRes, plansRes] =
      await Promise.allSettled([
        api.get('/users', { params: { status: 'PENDING' } }),
        api.get('/users', { params: { status: 'ACTIVE' } }),
        api.get('/users', { params: { status: 'BLOCKED' } }),
        api.get('/establishments'),
        api.get('/checklists/templates', { params: { includeInactive: true } }),
        api.get('/inspections'),
        api.get('/plans'),
      ]);

    const pendingUsers =
      pendingRes.status === 'fulfilled' && Array.isArray(pendingRes.value.data)
        ? pendingRes.value.data
        : [];
    const activeUsers =
      activeRes.status === 'fulfilled' && Array.isArray(activeRes.value.data)
        ? activeRes.value.data
        : [];
    const blockedUsers =
      blockedRes.status === 'fulfilled' && Array.isArray(blockedRes.value.data)
        ? blockedRes.value.data
        : [];
    const establishments =
      estRes.status === 'fulfilled' && Array.isArray(estRes.value.data)
        ? estRes.value.data
        : [];
    const templates =
      tplRes.status === 'fulfilled' && Array.isArray(tplRes.value.data)
        ? tplRes.value.data
        : [];
    const inspections =
      inspRes.status === 'fulfilled' && Array.isArray(inspRes.value.data)
        ? inspRes.value.data
        : [];
    const plans =
      plansRes.status === 'fulfilled' && Array.isArray(plansRes.value.data)
        ? plansRes.value.data
        : [];

    return {
      pendingUsers,
      activeUsers,
      blockedUsers,
      establishments,
      templates,
      inspections,
      plans,
    };
  },

  // 02, 07 e 08. Usuários, aprovação, permissões e vínculo com unidades
  async listUsers(status = '') {
    const { data } = await api.get('/users', {
      params: status ? { status } : {},
    });
    return Array.isArray(data) ? data : [];
  },

  async updateUserStatusAndRole(userId, { status, role }) {
    const { data } = await api.patch(`/users/${userId}/status`, {
      status,
      role,
    });
    return data;
  },

  async getUserEstablishments(userId) {
    try {
      const { data } = await api.get(`/users/${userId}/establishments`);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  async linkUserEstablishment(
    userId,
    { establishment_id, can_inspect = 1, can_manage_plans = 1 }
  ) {
    const { data } = await api.post(`/users/${userId}/establishments`, {
      establishment_id,
      can_inspect,
      can_manage_plans,
    });
    return data;
  },

  async unlinkUserEstablishment(userId, establishmentId) {
    const { data } = await api.delete(
      `/users/${userId}/establishments/${establishmentId}`
    );
    return data;
  },

  // 03. Estabelecimentos
  async listEstablishments() {
    const { data } = await api.get('/establishments');
    return Array.isArray(data) ? data : [];
  },

  async createEstablishment(payload) {
    const { data } = await api.post('/establishments', payload);
    return data;
  },

  async updateEstablishment(id, payload) {
    const { data } = await api.put(`/establishments/${id}`, payload);
    return data;
  },

  // 04 e 09. Checklists e edição de perguntas
  async listTemplates(includeInactive = true) {
    const { data } = await api.get('/checklists/templates', {
      params: { includeInactive },
    });
    return Array.isArray(data) ? data : [];
  },

  async getTemplateFull(templateId) {
    const { data } = await api.get(`/checklists/templates/${templateId}/full`);
    return data;
  },

  async createQuestion(sectionId, payload) {
    const { data } = await api.post(
      `/checklists/sections/${sectionId}/questions`,
      payload
    );
    return data;
  },

  async updateQuestion(questionId, payload) {
    const { data } = await api.put(
      `/checklists/questions/${questionId}`,
      payload
    );
    return data;
  },

  async toggleQuestionActive(questionId) {
    const { data } = await api.patch(
      `/checklists/questions/${questionId}/toggle`
    );
    return data;
  },

  // 05, 06, 10 e 11. Sincronização, detalhes do envio e relatórios
  async listInspections(params = {}) {
    const { data } = await api.get('/inspections', { params });
    return Array.isArray(data) ? data : [];
  },

  async getInspectionDetails(inspectionId) {
    const { data } = await api.get(`/inspections/${inspectionId}`);
    return data;
  },

  async requestInspectionResend(inspectionId, { consultantId, message }) {
    const { data } = await api.post(
      `/inspections/${inspectionId}/request-resend`,
      {
        consultant_id: consultantId,
        message,
      }
    );
    return data;
  },
};