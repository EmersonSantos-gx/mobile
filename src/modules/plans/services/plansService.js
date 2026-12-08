import api from '../../../services/api';

let consultationsStore = [];

export const plansService = {
  async listConsultations(paramsOrMonth = {}) {
    const month =
      typeof paramsOrMonth === 'string'
        ? paramsOrMonth
        : paramsOrMonth?.month || '';
    const date =
      typeof paramsOrMonth === 'object' && paramsOrMonth !== null
        ? paramsOrMonth.date || ''
        : '';
    const establishmentId =
      typeof paramsOrMonth === 'object' && paramsOrMonth !== null
        ? paramsOrMonth.establishmentId || ''
        : '';

    const { data } = await api.get('/consultations', {
      params: {
        ...(month ? { month } : {}),
        ...(date ? { date } : {}),
        ...(establishmentId ? { establishment_id: establishmentId } : {}),
      },
    });

    const list = Array.isArray(data) ? data : [];
    consultationsStore = list;
    return list;
  },

  async createConsultation(payload) {
    const { data } = await api.post('/consultations', payload);
    if (data?.id) {
      consultationsStore = [data, ...consultationsStore];
    }
    return data;
  },

  async updateConsultation(id, payload) {
    const { data } = await api.put(`/consultations/${id}`, payload);
    if (data?.id) {
      consultationsStore = consultationsStore.map((item) =>
        item.id === id ? data : item
      );
    }
    return data;
  },

  async saveConsultation(payload) {
    if (payload?.id) {
      return this.updateConsultation(payload.id, payload);
    }
    return this.createConsultation(payload);
  },

  async listPendingActions(params = {}) {
    const { data } = await api.get('/plans', { params });
    return Array.isArray(data) ? data : [];
  },
};