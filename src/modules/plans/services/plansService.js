import api from '../../../services/api';
import {
  scheduleConsultationNotifications,
  schedulePlanDeadlineNotifications,
} from '../../../services/pushNotificationService';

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
    scheduleConsultationNotifications(list);
    return list;
  },

  async createConsultation(payload) {
    const { data } = await api.post('/consultations', payload);
    if (data?.id) {
      consultationsStore = [data, ...consultationsStore];
      scheduleConsultationNotifications(consultationsStore);
    }
    return data;
  },
  async updateConsultation(id, payload) {
    const { data } = await api.put(`/consultations/${id}`, payload);
    if (data?.id) {
      consultationsStore = consultationsStore.map((item) =>
        String(item.id) === String(id) ? data : item
      );
      scheduleConsultationNotifications(consultationsStore);
    }
    return data;
  },

  async deleteConsultation(id) {
    const { data } = await api.delete(`/consultations/${id}`);
    consultationsStore = consultationsStore.filter(
      (item) => String(item.id) !== String(id)
    );
    scheduleConsultationNotifications(consultationsStore);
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
    const list = Array.isArray(data) ? data : [];
    schedulePlanDeadlineNotifications(list);
    return list;
  },
};