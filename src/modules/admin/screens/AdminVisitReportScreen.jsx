import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import api from '../../../services/api';
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

let Print = null;
let Sharing = null;
try {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
} catch {
  // Caso expo-print / expo-sharing ainda não estejam instalados
}

const STATUS_LABELS = {
  CONFORMING: { label: 'Conforme', bg: '#E7F3EE', text: '#1E6B5C' },
  NON_CONFORMING: { label: 'Não conforme', bg: '#FDECEC', text: '#9B2C2C' },
  NOT_APPLICABLE: { label: 'Não se aplica', bg: '#F3F1EA', text: '#5E6E73' },
};

function resolveMediaUrl(fileUrl = '') {
  if (!fileUrl) return '';
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
    return fileUrl;
  }
  const base = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
  return `${base}${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
}

export default function AdminVisitReportScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };
  const inspectionId =
    route?.params?.inspectionId || route?.params?.inspection?.id;
  const fallbackInspection = route?.params?.inspection || {};

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadVisitReport = useCallback(async () => {
    if (!inspectionId) {
      setLoading(false);
      return;
    }

    try {
      const data = await adminApiService.getInspectionDetails(inspectionId);
      setReportData(data);
    } catch {
      setReportData(null);
    } finally {
      setLoading(false);
    }
  }, [inspectionId]);

  useEffect(() => {
    loadVisitReport();
  }, [loadVisitReport]);

  const inspection = reportData?.inspection || fallbackInspection;
  const answers = Array.isArray(reportData?.answers) ? reportData.answers : [];

  const conformingCount = answers.filter(
    (a) => String(a.status || '').toUpperCase() === 'CONFORMING'
  ).length;
  const nonConformingCount = answers.filter(
    (a) => String(a.status || '').toUpperCase() === 'NON_CONFORMING'
  ).length;
  const naCount = answers.filter(
    (a) => String(a.status || '').toUpperCase() === 'NOT_APPLICABLE'
  ).length;

  const scoreValue =
    inspection.conformity_score !== null &&
    inspection.conformity_score !== undefined
      ? Math.round(Number(inspection.conformity_score))
      : conformingCount + nonConformingCount > 0
      ? Math.round(
          (conformingCount / (conformingCount + nonConformingCount)) * 100
        )
      : 0;

  const unitName =
    inspection.establishment_name || inspection.trade_name || 'Unidade';
  const consultantName =
    inspection.consultant_name || inspection.inspector_name || 'Consultora';
  const visitDate = String(
    inspection.completed_at || inspection.started_at || ''
  ).slice(0, 10);

  async function handleExportPdf() {
    if (!Print || !Sharing) {
      Alert.alert(
        'Exportação PDF',
        'Instale expo-print e expo-sharing no projeto mobile para gerar o PDF da visita.'
      );
      return;
    }

    try {
      setExporting(true);

      const itemsHtml = answers
        .map((ans, index) => {
          const stKey = String(ans.status || '').toUpperCase();
          const stLabel = STATUS_LABELS[stKey]?.label || stKey;
          const color =
            stKey === 'NON_CONFORMING'
              ? '#9B2C2C'
              : stKey === 'CONFORMING'
              ? '#1E6B5C'
              : '#5E6E73';
          const mediaCount = Array.isArray(ans.media) ? ans.media.length : 0;

          return `
            <div style="border:1px solid #e5e5e0;border-radius:10px;padding:12px;margin-bottom:10px;">
              <div style="font-size:11px;font-weight:bold;color:${color};margin-bottom:4px;">
                ITEM ${String(index + 1).padStart(2, '0')} · ${stLabel}
              </div>
              <div style="font-size:13px;font-weight:bold;color:#0B343E;margin-bottom:4px;">
                ${ans.question_text || 'Pergunta avaliada'}
              </div>
              ${
                ans.observation
                  ? `<div style="font-size:12px;color:#4F6066;">Observação: ${ans.observation}</div>`
                  : ''
              }
              ${
                mediaCount > 0
                  ? `<div style="font-size:11px;color:#1E6B5C;margin-top:4px;">${mediaCount} evidência(s) anexada(s)</div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      const html = `
        <html>
          <body style="font-family: Arial, sans-serif; color: #0B343E; padding: 28px;">
            <div style="background:#0B343E;color:#FAF8F3;padding:20px;border-radius:12px;">
              <div style="color:#D4B05E;font-size:11px;font-weight:bold;letter-spacing:1px;">
                RELATÓRIO TÉCNICO DE VISITA · NUTRYSAN
              </div>
              <h1 style="margin:6px 0 4px;font-size:22px;">${unitName}</h1>
              <p style="margin:0;font-size:12px;color:#C7D5D9;">
                ${inspection.template_title || 'Checklist sanitário'} · Data: ${
        visitDate || '—'
      } · Consultora: ${consultantName}
              </p>
            </div>

            <div style="display:flex;gap:12px;margin:18px 0;">
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:12px;text-align:center;">
                <div style="font-size:10px;color:#5E6E73;">CONFORMIDADE</div>
                <div style="font-size:24px;font-weight:bold;color:#1E6B5C;">${scoreValue}%</div>
              </div>
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:12px;text-align:center;">
                <div style="font-size:10px;color:#5E6E73;">CONFORMES</div>
                <div style="font-size:24px;font-weight:bold;">${conformingCount}</div>
              </div>
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:12px;text-align:center;">
                <div style="font-size:10px;color:#5E6E73;">NÃO CONFORMES</div>
                <div style="font-size:24px;font-weight:bold;color:#9B2C2C;">${nonConformingCount}</div>
              </div>
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:12px;text-align:center;">
                <div style="font-size:10px;color:#5E6E73;">N/A</div>
                <div style="font-size:24px;font-weight:bold;">${naCount}</div>
              </div>
            </div>

            <h3>Detalhamento dos Itens Avaliados</h3>
            ${
              itemsHtml ||
              '<p style="color:#5E6E73;">Nenhuma resposta registrada nesta visita.</p>'
            }
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Relatório Visita - ${unitName}`,
        });
      } else {
        Alert.alert('PDF gerado', `Arquivo salvo em: ${uri}`);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível gerar o PDF desta visita.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={18} color="#D4B05E" />
              <Text style={styles.backText}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pdfBtn}
              activeOpacity={0.85}
              onPress={handleExportPdf}
              disabled={exporting}
            >
              <Ionicons name="document-outline" size={15} color="#0B343E" />
              <Text style={styles.pdfBtnText}>
                {exporting ? 'Gerando...' : 'Exportar PDF'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.kicker}>11 · RELATÓRIO DA VISITA</Text>
          <Text style={styles.title}>{unitName}</Text>
          <Text style={styles.subtitle}>
            {inspection.template_title || 'Checklist sanitário'}
            {visitDate ? ` · ${visitDate}` : ''} · {consultantName}
          </Text>
        </View>

        <View style={styles.body}>
          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator size="small" color="#1E6B5C" />
              <Text style={styles.emptyText}>
                Carregando resultados e evidências...
              </Text>
            </View>
          ) : (
            <>
              {/* Resumo de pontuação */}
              <View style={styles.scoreCard}>
                <View style={styles.scoreHeaderRow}>
                  <View>
                    <Text style={styles.scoreKicker}>ÍNDICE DA VISITA</Text>
                    <Text style={styles.scoreBig}>{scoreValue}%</Text>
                  </View>

                  <View style={styles.countersGrid}>
                    <View style={styles.counterPill}>
                      <Text style={styles.counterNumGood}>{conformingCount}</Text>
                      <Text style={styles.counterLabel}>Conformes</Text>
                    </View>
                    <View style={styles.counterPill}>
                      <Text style={styles.counterNumBad}>
                        {nonConformingCount}
                      </Text>
                      <Text style={styles.counterLabel}>Não conf.</Text>
                    </View>
                    <View style={styles.counterPill}>
                      <Text style={styles.counterNumNa}>{naCount}</Text>
                      <Text style={styles.counterLabel}>N/A</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Itens e evidências */}
              <Text style={styles.sectionTitle}>
                Resultados e evidências ({answers.length})
              </Text>

              {answers.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="clipboard-outline"
                    size={28}
                    color="#8A999E"
                  />
                  <Text style={styles.emptyText}>
                    Nenhuma resposta detalhada encontrada para esta visita.
                  </Text>
                </View>
              ) : (
                answers.map((ans, index) => {
                  const stKey = String(ans.status || '').toUpperCase();
                  const badge =
                    STATUS_LABELS[stKey] || STATUS_LABELS.CONFORMING;
                  const mediaList = Array.isArray(ans.media) ? ans.media : [];

                  return (
                    <View key={ans.id || index} style={styles.answerCard}>
                      <View style={styles.answerTopRow}>
                        <Text style={styles.itemNum}>
                          ITEM {String(index + 1).padStart(2, '0')}
                        </Text>
                        <View
                          style={[
                            styles.statusBadge,
                            { backgroundColor: badge.bg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              { color: badge.text },
                            ]}
                          >
                            {badge.label}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.questionText}>
                        {ans.question_text || 'Pergunta avaliada'}
                      </Text>

                      {ans.observation ? (
                        <View style={styles.obsBox}>
                          <Text style={styles.obsLabel}>Observação:</Text>
                          <Text style={styles.obsText}>{ans.observation}</Text>
                        </View>
                      ) : null}

                      {mediaList.length > 0 && (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.mediaStrip}
                        >
                          {mediaList.map((m, mIdx) => {
                            const uri = resolveMediaUrl(m.file_url);
                            const isVideo =
                              String(m.media_type || '').toUpperCase() ===
                              'VIDEO';

                            if (isVideo) {
                              return (
                                <View
                                  key={m.id || mIdx}
                                  style={styles.videoThumb}
                                >
                                  <Ionicons
                                    name="videocam"
                                    size={22}
                                    color="#D4B05E"
                                  />
                                  <Text style={styles.videoThumbText}>
                                    Vídeo
                                  </Text>
                                </View>
                              );
                            }

                            return (
                              <Image
                                key={m.id || mIdx}
                                source={{ uri }}
                                style={styles.photoThumb}
                                resizeMode="cover"
                              />
                            );
                          })}
                        </ScrollView>
                      )}
                    </View>
                  );
                })
              )}

              {/* Botão inferior de exportação PDF */}
              <TouchableOpacity
                style={styles.exportFullBtn}
                activeOpacity={0.85}
                onPress={handleExportPdf}
                disabled={exporting}
              >
                <Ionicons name="share-outline" size={19} color="#FAF8F3" />
                <Text style={styles.exportFullBtnText}>
                  {exporting
                    ? 'Gerando relatório PDF...'
                    : 'Compartilhar relatório em PDF'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminSync"
        user={adminUser}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 38,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 28,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D4B05E',
  },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4B05E',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 5,
  },
  pdfBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B343E',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#C7D5D9',
    lineHeight: 19,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 8,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  scoreHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreKicker: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#6C7D82',
    marginBottom: 4,
  },
  scoreBig: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  countersGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  counterPill: {
    backgroundColor: '#F7F5EE',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 62,
  },
  counterNumGood: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  counterNumBad: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#9B2C2C',
  },
  counterNumNa: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5E6E73',
  },
  counterLabel: {
    fontSize: 10,
    color: '#6C7D82',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 10,
  },
  answerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  answerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemNum: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#6C7D82',
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  questionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    lineHeight: 20,
  },
  obsBox: {
    backgroundColor: '#F8F7F2',
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
  },
  obsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F6066',
    marginBottom: 2,
  },
  obsText: {
    fontSize: 12,
    color: '#0B343E',
    lineHeight: 17,
  },
  mediaStrip: {
    gap: 8,
    marginTop: 10,
  },
  photoThumb: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#EFECE3',
  },
  videoThumb: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  videoThumbText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FAF8F3',
  },
  exportFullBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#1E6B5C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  exportFullBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF8F3',
  },
});