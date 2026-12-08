import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import api from '../../../services/api';

let documentsStore = [];

const TYPE_TO_PLURAL = {
  Manual: 'Manuais',
  Inspeção: 'Inspeções',
  Licença: 'Licenças',
  POP: 'POPs',
};

function enrichDocWithSections(doc) {
  return {
    ...doc,
    sections: doc.sections || [
      '01 Identificação e escopo',
      '02 Diretrizes e registros da unidade',
    ],
  };
}

function formatTodayBR() {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export async function fetchDocumentsList(params = {}) {
  const queryParams = {};
  if (params.establishmentId) {
    queryParams.establishment_id = params.establishmentId;
  }
  if (params.type && params.type !== 'Todos') {
    queryParams.category = params.type;
  }
  if (params.q) {
    queryParams.q = params.q;
  }

  const { data } = await api.get('/documents', { params: queryParams });
  const mapped = Array.isArray(data) ? data.map(enrichDocWithSections) : [];
  documentsStore = mapped;
  return mapped;
}

export function getDocumentsList() {
  return documentsStore.map(enrichDocWithSections);
}

export function getDocumentById(id) {
  const found = documentsStore.find((item) => String(item.id) === String(id));
  return found ? enrichDocWithSections(found) : null;
}

function buildLocalDocRecord(payload) {
  const categoryLabel = TYPE_TO_PLURAL[payload.type] || 'Manuais';
  const todayBR = formatTodayBR();
  const fileName =
    payload.fileName ||
    `${payload.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'documento'}.pdf`;

  return enrichDocWithSections({
    id: `doc-${Date.now()}`,
    establishmentId: String(payload.establishmentId || ''),
    type: payload.type || 'Manual',
    categoryLabel,
    title: payload.title.trim(),
    establishmentName: payload.establishmentName || '',
    version: payload.version?.trim() || '1.0',
    reviewDate: payload.reviewDate?.trim() || todayBR,
    dateLabel: todayBR,
    fileFormat: 'PDF',
    fileName,
    fileUri: payload.fileUri || null,
    fileUrl: '',
    summary: `Documento do tipo ${payload.type || 'Manual'}.`,
  });
}

export async function addDocumentRecordAsync(payload) {
  const estId = payload.establishmentId;
  const docType = payload.type || 'Manual';
  const docVersion = payload.version?.trim() || '1.0';
  const reviewDate = payload.reviewDate?.trim() || formatTodayBR();

  let responseData = null;

  if (payload.fileUri) {
    const formData = new FormData();
    if (estId) formData.append('establishmentId', String(estId));
    formData.append('title', payload.title.trim());
    formData.append('type', docType);
    formData.append('version', docVersion);
    formData.append('reviewDate', reviewDate);
    formData.append('file', {
      uri: payload.fileUri,
      name: payload.fileName || 'documento.pdf',
      type: 'application/pdf',
    });

    const { data } = await api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    responseData = data;
  } else {
    const { data } = await api.post('/documents', {
      establishmentId: estId,
      title: payload.title.trim(),
      type: docType,
      version: docVersion,
      reviewDate,
      fileName: payload.fileName,
    });
    responseData = data;
  }

  const created = enrichDocWithSections({
    ...responseData,
    establishmentName:
      responseData?.establishmentName || payload.establishmentName || '',
  });
  documentsStore = [created, ...documentsStore];
  return created;
}

export function addDocumentRecord(payload) {
  const newDoc = buildLocalDocRecord(payload);
  documentsStore = [newDoc, ...documentsStore];
  return newDoc;
}

export async function pickDocumentFile(fallbackTitle = 'documento') {
  if (DocumentPicker?.getDocumentAsync) {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets?.length) {
      const asset = result.assets[0];
      return {
        fileName: asset.name || 'documento.pdf',
        fileUri: asset.uri,
      };
    }
    return null;
  }

  const slug =
    fallbackTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'documento';

  return {
    fileName: `${slug}.pdf`,
    fileUri: null,
  };
}

export async function shareDocumentPdf(doc, onFallbackAlert) {
  try {
    const shareTarget =
      doc?.fileUri ||
      (doc?.fileUrl && api.defaults?.baseURL
        ? `${api.defaults.baseURL.replace(/\/$/, '')}${doc.fileUrl}`
        : null);

    if (shareTarget && Sharing?.isAvailableAsync) {
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(shareTarget, {
          mimeType: 'application/pdf',
          dialogTitle: doc.title,
        });
        return;
      }
    }
  } catch {
    // Segue para callback informativo caso não haja arquivo local/URL compartilhável
  }

  if (onFallbackAlert) {
    onFallbackAlert(doc);
  }
}