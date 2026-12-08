import api from '../../../services/api';

const INITIAL_CONSULTATIONS = [
  {
    id: 'cons-1',
    establishmentId: '1',
    establishmentName: 'Dev & Code',
    title: 'Auditoria de boas práticas',
    date: '2026-11-12', // YYYY-MM-DD
    startTime: '09:00',
    endTime: '11:00',
    modality: 'PRESENCIAL', // PRESENCIAL | ONLINE
    location: 'Rua das Palmeiras, 420 · Pajuçara, Maceió - AL',
    meetingLink: '',
    consultant: 'Dra. Camila Nogueira',
    objective: 'Revisão das planilhas de temperatura e validação de POPs.',
    checklistId: 'tpl-1',
    checklistTitle: 'Boas práticas de cozinha',
    reminder: '1 hora antes',
    status: 'SCHEDULED',
  },
  {
    id: 'cons-2',
    establishmentId: '2',
    establishmentName: 'Cheiro da Terra',
    title: 'Alinhamento de plano de ação',
    date: '2026-11-12',
    startTime: '14:30',
    endTime: '15:30',
    modality: 'ONLINE',
    location: '',
    meetingLink: 'https://meet.google.com/nutrysan-visita',
    consultant: 'Dra. Camila Nogueira',
    objective: 'Acompanhar pendências críticas da última vistoria.',
    checklistId: 'tpl-1',
    checklistTitle: 'Boas práticas de cozinha',
    reminder: '30 minutos antes',
    status: 'SCHEDULED',
  },
  {
    id: 'cons-3',
    establishmentId: '1',
    establishmentName: 'Dev & Code',
    title: 'Treinamento da equipe de manipulação',
    date: '2026-11-18',
    startTime: '10:00',
    endTime: '12:00',
    modality: 'PRESENCIAL',
    location: 'Rua das Palmeiras, 420 · Pajuçara, Maceió - AL',
    meetingLink: '',
    consultant: 'Dra. Fernanda Lima',
    objective: 'Reciclagem sobre higienização de mãos e controle de validade.',
    checklistId: 'tpl-1',
    checklistTitle: 'Boas práticas de cozinha',
    reminder: '1 dia antes',
    status: 'SCHEDULED',
  },
];

let consultationsStore = [...INITIAL_CONSULTATIONS];

export const plansService = {
  async listConsultations({ month, date } = {}) {
    try {
      const { data } = await api.get('/consultations', {
        params: { month, date },
      });
      if (Array.isArray(data)) {
        consultationsStore = data;
        return data;
      }
    } catch {
      // Fallback local caso a rota /consultations ainda não esteja ativa na API
    }

    return consultationsStore.filter((item) => {
      if (date) return item.date === date;
      if (month) return item.date.startsWith(month);
      return true;
    });
  },

  async createConsultation(payload) {
    try {
      const { data } = await api.post('/consultations', payload);
      if (data?.id) {
        consultationsStore = [data, ...consultationsStore];
        return data;
      }
    } catch {
      // Segue para gravação local
    }

    const newRecord = {
      ...payload,
      id: `cons-${Date.now()}`,
      status: 'SCHEDULED',
    };
    consultationsStore = [newRecord, ...consultationsStore];
    return newRecord;
  },

  async updateConsultation(id, payload) {
    try {
      const { data } = await api.put(`/consultations/${id}`, payload);
      if (data?.id) {
        consultationsStore = consultationsStore.map((item) =>
          item.id === id ? data : item
        );
        return data;
      }
    } catch {
      // Segue para atualização local
    }

    let updated = null;
    consultationsStore = consultationsStore.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...payload, id };
        return updated;
      }
      return item;
    });

    return updated || { ...payload, id };
  },

  async listPendingActions(params = {}) {
    const { data } = await api.get('/plans', { params });
    return data;
  },
};