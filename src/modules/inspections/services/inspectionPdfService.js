import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import api from '../../../services/api';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getBaseApiUrl() {
  const base = api?.defaults?.baseURL || 'https://nutrysanconsultoria.space';
  return base.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

async function readLocalFileAsBase64(localUri) {
  try {
    if (!localUri || !FileSystem?.readAsStringAsync) return null;
    const encoding = FileSystem.EncodingType?.Base64 || 'base64';
    return await FileSystem.readAsStringAsync(localUri, { encoding });
  } catch {
    return null;
  }
}

async function loadNutrysanLogoDataUri() {
  try {
    const asset = Asset.fromModule(
      require('../../../../assets/Nutrysanicon.png')
    );
    await asset.downloadAsync();
    const uri = asset.localUri || asset.uri;
    const base64 = await readLocalFileAsBase64(uri);
    if (base64) {
      return `data:image/png;base64,${base64}`;
    }
  } catch {
    // Segue com fallback textual se a imagem não estiver disponível
  }
  return null;
}

async function resolveImageSrc(rawUri) {
  if (!rawUri) return null;
  const src = String(rawUri).trim();
  if (!src) return null;

  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }

  if (src.startsWith('/')) {
    return `${getBaseApiUrl()}${src}`;
  }

  if (src.startsWith('file://') || src.startsWith('content://')) {
    const base64 = await readLocalFileAsBase64(src);
    if (base64) {
      return `data:image/jpeg;base64,${base64}`;
    }
  }

  return null;
}

function normalizeNonConformities(inspection) {
  const rawList =
    inspection?.nonConformities ||
    inspection?.non_conformities ||
    inspection?.answers ||
    [];

  if (!Array.isArray(rawList)) return [];

  return rawList.filter((item) => {
    const status = String(item?.status || '').toLowerCase();
    // Se já veio filtrado como nonConformities ou tem status de não conformidade
    if (!item?.status) return true;
    return (
      status === 'non_compliant' ||
      status === 'nao_conforme' ||
      status === 'não conforme' ||
      status === 'nc' ||
      status === 'critical'
    );
  });
}

async function extractPhotosForItem(item) {
  const rawPhotos =
    item?.photos ||
    item?.media ||
    item?.evidences ||
    (item?.photoUri ? [item.photoUri] : []);

  if (!Array.isArray(rawPhotos)) return [];

  const resolved = [];
  for (const photo of rawPhotos) {
    const uri =
      typeof photo === 'string'
        ? photo
        : photo?.file_url || photo?.url || photo?.uri || photo?.path;
    const isVideo =
      typeof photo === 'object' &&
      (photo?.media_type === 'video' ||
        String(photo?.mimeType || '').startsWith('video/'));

    if (!isVideo && uri) {
      const imgSrc = await resolveImageSrc(uri);
      if (imgSrc) resolved.push(imgSrc);
    }
  }
  return resolved;
}

function buildSignatureHtml(signature) {
  if (!signature) return '';

  const signerName = escapeHtml(
    signature.signerName || signature.name || 'Responsável pelo estabelecimento'
  );
  const signedAt = signature.signedAt
    ? escapeHtml(signature.signedAt)
    : new Date().toLocaleDateString('pt-BR');

  let visual = '';
  if (Array.isArray(signature.paths) && signature.paths.length > 0) {
    const pathsMarkup = signature.paths
      .map(
        (d) =>
          `<path d="${escapeHtml(d)}" stroke="#0B343E" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />`
      )
      .join('');
    visual = `
      <svg viewBox="0 0 320 120" width="240" height="90" style="display:block;margin:0 auto;">
        ${pathsMarkup}
      </svg>
    `;
  } else if (signature.svg) {
    visual = signature.svg;
  } else if (signature.imageUri) {
    visual = `<img src="${signature.imageUri}" style="max-height:90px;max-width:240px;display:block;margin:0 auto;" />`;
  }

  return `
    <div class="signature-box">
      <div class="section-title" style="margin-top:0;">Assinatura do Responsável</div>
      <div class="signature-area">${visual || '<div style="height:60px;"></div>'}</div>
      <div class="signature-line"></div>
      <div class="signature-name">${signerName}</div>
      <div class="signature-meta">Assinado digitalmente em ${signedAt}</div>
    </div>
  `;
}

export async function generateInspectionPdf({
  inspection = {},
  establishment = {},
  signature = null,
}) {
  const logoDataUri = await loadNutrysanLogoDataUri();

  const unitName = escapeHtml(
    establishment?.name ||
      establishment?.trade_name ||
      inspection?.establishmentName ||
      'Estabelecimento'
  );
  const sector = escapeHtml(
    inspection?.sector || establishment?.type || 'Inspeção Sanitária'
  );
  const dateLabel = escapeHtml(
    inspection?.dateLabel ||
      inspection?.completedAt ||
      new Date().toLocaleDateString('pt-BR')
  );

  const conformityRaw =
    inspection?.conformity_score ??
    inspection?.conformity ??
    inspection?.score ??
    0;
  const conformity = Math.round(Number(conformityRaw) || 0);

  const compliantCount =
    inspection?.compliantCount ?? inspection?.compliant_count ?? '—';
  const nonCompliantItems = normalizeNonConformities(inspection);
  const nonCompliantCount =
    inspection?.nonCompliantCount ??
    inspection?.non_compliant_count ??
    nonCompliantItems.length;

  const summaryNotes = escapeHtml(
    inspection?.summary_notes || inspection?.summaryNotes || ''
  );

  const itemsHtmlParts = [];
  for (let i = 0; i < nonCompliantItems.length; i += 1) {
    const item = nonCompliantItems[i];
    const title = escapeHtml(
      item?.question_text ||
        item?.question ||
        item?.title ||
        `Item não conforme #${i + 1}`
    );
    const area = escapeHtml(item?.category || item?.section || '');
    const obs = escapeHtml(
      item?.observation || item?.notes || 'Sem observações adicionais.'
    );
    const photos = await extractPhotosForItem(item);

    const photosMarkup =
      photos.length > 0
        ? `<div class="photos-grid">${photos
            .map((src) => `<img class="evidence-photo" src="${src}" />`)
            .join('')}</div>`
        : '';

    itemsHtmlParts.push(`
      <div class="nc-card">
        <div class="nc-header">
          <span class="nc-badge">NC ${i + 1}</span>
          ${area ? `<span class="nc-area">${area}</span>` : ''}
        </div>
        <div class="nc-title">${title}</div>
        <div class="nc-obs"><strong>Observação:</strong> ${obs}</div>
        ${photosMarkup}
      </div>
    `);
  }

  const ncSectionHtml =
    itemsHtmlParts.length > 0
      ? itemsHtmlParts.join('')
      : `<div class="empty-nc">Nenhuma não conformidade registrada nesta inspeção.</div>`;

  const scoreColor =
    conformity >= 80 ? '#1E6B5C' : conformity >= 60 ? '#B88425' : '#B83B3B';

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
            margin: 0;
            padding: 0;
            color: #0B343E;
            background: #FFFFFF;
          }
          .header {
            background: #0B343E;
            color: #FAF8F3;
            padding: 28px 32px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .logo {
            height: 44px;
            object-fit: contain;
          }
          .logo-text {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #FAF8F3;
          }
          .header-right {
            text-align: right;
          }
          .report-tag {
            font-size: 11px;
            letter-spacing: 1px;
            text-transform: uppercase;
            color: #D4B05E;
            font-weight: 700;
          }
          .report-date {
            font-size: 13px;
            color: #C7D5D9;
            margin-top: 4px;
          }
          .container {
            padding: 24px 32px 32px;
          }
          .unit-banner {
            background: #FAF8F3;
            border: 1px solid #E6E3DA;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 20px;
          }
          .unit-label {
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.8px;
            color: #6C7D82;
            text-transform: uppercase;
          }
          .unit-name {
            font-size: 20px;
            font-weight: 800;
            color: #0B343E;
            margin-top: 4px;
          }
          .unit-sub {
            font-size: 13px;
            color: #51666C;
            margin-top: 2px;
          }
          .kpi-grid {
            display: flex;
            gap: 12px;
            margin-bottom: 24px;
          }
          .kpi-card {
            flex: 1;
            border: 1px solid #E6E3DA;
            border-radius: 12px;
            padding: 14px 16px;
            background: #FFFFFF;
          }
          .kpi-label {
            font-size: 11px;
            font-weight: 700;
            color: #6C7D82;
            text-transform: uppercase;
          }
          .kpi-value {
            font-size: 28px;
            font-weight: 800;
            margin-top: 6px;
            color: #0B343E;
          }
          .section-title {
            font-size: 16px;
            font-weight: 800;
            color: #0B343E;
            margin: 22px 0 12px;
            padding-bottom: 6px;
            border-bottom: 2px solid #E6E3DA;
          }
          .nc-card {
            border: 1px solid #EED6D6;
            border-left: 4px solid #B83B3B;
            background: #FFFDFD;
            border-radius: 10px;
            padding: 14px 16px;
            margin-bottom: 12px;
            page-break-inside: avoid;
          }
          .nc-header {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
          }
          .nc-badge {
            background: #FDECEC;
            color: #B83B3B;
            font-size: 11px;
            font-weight: 800;
            padding: 3px 8px;
            border-radius: 999px;
          }
          .nc-area {
            font-size: 11px;
            font-weight: 600;
            color: #6C7D82;
          }
          .nc-title {
            font-size: 14px;
            font-weight: 700;
            color: #0B343E;
            margin-bottom: 6px;
          }
          .nc-obs {
            font-size: 13px;
            color: #42565C;
            line-height: 1.45;
          }
          .photos-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 10px;
          }
          .evidence-photo {
            width: 160px;
            height: 120px;
            object-fit: cover;
            border-radius: 8px;
            border: 1px solid #E2E0D8;
          }
          .empty-nc {
            background: #EBF5F1;
            color: #1E6B5C;
            border-radius: 10px;
            padding: 14px 16px;
            font-size: 13.5px;
            font-weight: 600;
          }
          .notes-box {
            background: #FAF8F3;
            border-radius: 10px;
            padding: 14px 16px;
            font-size: 13px;
            color: #35494F;
            line-height: 1.5;
          }
          .signature-box {
            margin-top: 26px;
            border: 1px solid #E6E3DA;
            border-radius: 12px;
            padding: 16px 20px;
            text-align: center;
            page-break-inside: avoid;
          }
          .signature-area {
            margin: 10px 0 6px;
          }
          .signature-line {
            width: 240px;
            height: 1px;
            background: #0B343E;
            margin: 0 auto 8px;
          }
          .signature-name {
            font-size: 14px;
            font-weight: 700;
            color: #0B343E;
          }
          .signature-meta {
            font-size: 11.5px;
            color: #6C7D82;
            margin-top: 2px;
          }
          .footer {
            margin-top: 32px;
            padding-top: 12px;
            border-top: 1px solid #E6E3DA;
            font-size: 11px;
            color: #7A8A8F;
            display: flex;
            justify-content: space-between;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            ${
              logoDataUri
                ? `<img src="${logoDataUri}" class="logo" />`
                : `<div class="logo-text">NUTRYSAN</div>`
            }
          </div>
          <div class="header-right">
            <div class="report-tag">Relatório de Inspeção Sanitária</div>
            <div class="report-date">Data: ${dateLabel}</div>
          </div>
        </div>

        <div class="container">
          <div class="unit-banner">
            <div class="unit-label">Estabelecimento avaliado</div>
            <div class="unit-name">${unitName}</div>
            <div class="unit-sub">${sector}</div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Conformidade</div>
              <div class="kpi-value" style="color:${scoreColor};">${conformity}%</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Conformes</div>
              <div class="kpi-value" style="color:#1E6B5C;">${compliantCount}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Não conformes</div>
              <div class="kpi-value" style="color:#B83B3B;">${nonCompliantCount}</div>
            </div>
          </div>

          <div class="section-title">Não Conformidades e Evidências</div>
          ${ncSectionHtml}

          ${
            summaryNotes
              ? `
                <div class="section-title">Considerações Técnicas</div>
                <div class="notes-box">${summaryNotes}</div>
              `
              : ''
          }

          ${buildSignatureHtml(signature)}

          <div class="footer">
            <span>Nutrysan Consultoria Sanitária</span>
            <span>Gerado em ${new Date().toLocaleString('pt-BR')}</span>
          </div>
        </div>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });
  return uri;
}

export async function shareInspectionPdf({
  inspection = {},
  establishment = {},
  signature = null,
}) {
  const pdfUri = await generateInspectionPdf({
    inspection,
    establishment,
    signature,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    return { shared: false, uri: pdfUri };
  }

  await Sharing.shareAsync(pdfUri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Compartilhar Relatório de Inspeção (PDF)',
    UTI: 'com.adobe.pdf',
  });

  return { shared: true, uri: pdfUri };
}