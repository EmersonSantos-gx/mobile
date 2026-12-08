import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';

const INITIAL_DOCUMENTS = [
  {
    id: 'doc-1',
    type: 'Inspeção',
    categoryLabel: 'Inspeções',
    title: 'Relatório de inspeção',
    establishmentName: 'Dev & Code',
    version: '1.0',
    reviewDate: '04/12/2026',
    dateLabel: '04 dez 2026',
    fileFormat: 'PDF',
    fileName: 'relatorio-inspecao.pdf',
    fileUri: null,
    summary:
      'Relatório técnico consolidado da vistoria sanitária com avaliação de conformidade e registros da unidade.',
    sections: [
      '01 Avaliação geral e conformidade',
      '02 Apontamentos e planos de ação',
    ],
  },
  {
    id: 'doc-2',
    type: 'Manual',
    categoryLabel: 'Manuais',
    title: 'Manual de boas práticas',
    establishmentName: 'Cheiro da Terra',
    version: '2.0',
    reviewDate: '07/12/2026',
    dateLabel: '02 dez 2026',
    fileFormat: 'PDF',
    fileName: 'manual-boas-praticas.pdf',
    fileUri: null,
    summary:
      'Este manual reúne as rotinas da unidade para o preparo, o armazenamento e a higienização dos alimentos.',
    sections: [
      '01 Higiene e organização',
      '02 Registros da cozinha',
    ],
  },
  {
    id: 'doc-3',
    type: 'Licença',
    categoryLabel: 'Licenças',
    title: 'Licença sanitária',
    establishmentName: 'Dev & Code',
    version: '1.0',
    reviewDate: '28/11/2026',
    dateLabel: '28 nov 2026',
    fileFormat: 'PDF',
    fileName: 'licenca-sanitaria.pdf',
    fileUri: null,
    summary:
      'Documento comprobatório de regularidade sanitária do estabelecimento perante o órgão competente.',
    sections: [
      '01 Dados cadastrais da unidade',
      '02 Validade e condições sanitárias',
    ],
  },
  {
    id: 'doc-4',
    type: 'POP',
    categoryLabel: 'POPs',
    title: 'Higienização de superfícies',
    establishmentName: 'Dev & Code',
    version: '1.2',
    reviewDate: '25/11/2026',
    dateLabel: '25 nov 2026',
    fileFormat: 'PDF',
    fileName: 'pop-higienizacao-superficies.pdf',
    fileUri: null,
    summary:
      'Procedimento Operacional Padronizado com frequência, diluição e conferência da higienização de bancadas e utensílios.',
    sections: [
      '01 Materiais e diluições',
      '02 Passo a passo e conferência',
    ],
  },
];

let documentsStore = [...INITIAL_DOCUMENTS];

const TYPE_TO_PLURAL = {
  Manual: 'Manuais',
  Inspeção: 'Inspeções',
  Licença: 'Licenças',
  POP: 'POPs',
};

export function getDocumentsList() {
  return [...documentsStore];
}

export function getDocumentById(id) {
  return documentsStore.find((item) => item.id === id) || documentsStore[0];
}

export function addDocumentRecord(payload) {
  const categoryLabel = TYPE_TO_PLURAL[payload.type] || 'Manuais';
  const fileName =
    payload.fileName ||
    `${payload.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'documento'}.pdf`;

  const newDoc = {
    id: `doc-${Date.now()}`,
    type: payload.type || 'Manual',
    categoryLabel,
    title: payload.title.trim(),
    establishmentName: payload.establishmentName || 'Dev & Code',
    version: payload.version?.trim() || '1.0',
    reviewDate: payload.reviewDate?.trim() || '07/12/2026',
    dateLabel: '07 dez 2026',
    fileFormat: 'PDF',
    fileName,
    fileUri: payload.fileUri || null,
    summary: `Documento do tipo ${
      payload.type || 'Manual'
    } vinculado à unidade ${payload.establishmentName || 'Dev & Code'}.`,
    sections: [
      '01 Identificação e escopo',
      '02 Diretrizes e registros da unidade',
    ],
  };

  documentsStore = [newDoc, ...documentsStore];
  return newDoc;
}

export async function pickDocumentFile(fallbackTitle = 'documento') {
  try {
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
  } catch {
    // Fallback local caso o pacote não esteja configurado no ambiente atual
  }

  const slug =
    fallbackTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'manual-boas-praticas';

  return {
    fileName: `${slug}.pdf`,
    fileUri: null,
  };
}

export async function shareDocumentPdf(doc, onFallbackAlert) {
  try {
    if (doc?.fileUri && Sharing?.isAvailableAsync) {
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(doc.fileUri, {
          mimeType: 'application/pdf',
          dialogTitle: doc.title,
        });
        return;
      }
    }
  } catch {
    // Segue para fallback informativo
  }

  if (onFallbackAlert) {
    onFallbackAlert(doc);
  }
}