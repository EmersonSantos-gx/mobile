import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';
import { useAppAlert } from '../../../shared/context/AlertContext';

let Print = null;
let Sharing = null;
try {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
} catch {
  // Caso expo-print / expo-sharing não estejam disponíveis
}

const PERIOD_FILTERS = [
  { key: '30D', label: 'Últimos 30 dias' },
  { key: '90D', label: 'Trimestre' },
  { key: 'ALL', label: 'Todo período' },
];

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getInspectionDateRaw(item) {
  return (
    item?.completed_at ||
    item?.submitted_at ||
    item?.updated_at ||
    item?.started_at ||
    ''
  );
}

function formatDateShort(raw) {
  if (!raw) return 'Sem data';
  const ymd = String(raw).slice(0, 10);
  const parts = ymd.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return ymd;
}

export default function AdminReportsScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [period, setPeriod] = useState('30D');
  const [establishments, setEstablishments] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadReportsData = useCallback(async () => {
    try {
      const [estList, inspList] = await Promise.all([
        adminApiService.listEstablishments(),
        adminApiService.listInspections(),
      ]);
      setEstablishments(Array.isArray(estList) ? estList : []);
      setInspections(Array.isArray(inspList) ? inspList : []);
    } catch {
      setEstablishments([]);
      setInspections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReportsData();
  }, [loadReportsData]);

  async function onRefresh() {
    setRefreshing(true);
    await loadReportsData();
    setRefreshing(false);
  }

  const filteredInspections = useMemo(() => {
    if (period === 'ALL') return inspections;
    const days = period === '90D' ? 90 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    return inspections.filter((item) => {
      const raw = getInspectionDateRaw(item);
      if (!raw) return true;
      const dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) return true;
      return dt.getTime() >= cutoff;
    });
  }, [inspections, period]);

  const completedInspections = useMemo(
    () =>
      filteredInspections.filter(
        (i) =>
          String(i.status || '').toUpperCase() === 'COMPLETED' ||
          Boolean(i.completed_at)
      ),
    [filteredInspections]
  );

  const scoredItems = useMemo(
    () =>
      completedInspections.filter(
        (i) => i.conformity_score !== null && i.conformity_score !== undefined
      ),
    [completedInspections]
  );

  const averageConformity = useMemo(() => {
    if (scoredItems.length > 0) {
      return Math.round(
        scoredItems.reduce(
          (acc, item) => acc + Number(item.conformity_score || 0),
          0
        ) / scoredItems.length
      );
    }
    if (establishments.length > 0) {
      return Math.round(
        establishments.reduce(
          (acc, u) => acc + Number(u.conformity_score || 0),
          0
        ) / establishments.length
      );
    }
    return 0;
  }, [scoredItems, establishments]);

  async function handleExportConsolidatedPdf() {
    if (!Print || !Sharing) {
      showAlert({
        type: 'info',
        title: 'Exportação PDF',
        message:
          'Para gerar o PDF no celular, verifique se os pacotes **expo-print** e **expo-sharing** estão instalados.',
        primaryText: 'Entendi',
      });
      return;
    }

    try {
      setExporting(true);
      const rowsHtml = establishments
        .map((u) => {
          const score =
            u.conformity_score !== null && u.conformity_score !== undefined
              ? `${Math.round(Number(u.conformity_score))}%`
              : '—';
          return `
            <tr>
              <td style="padding:8px;border-bottom:1px solid #e5e5e0;">${escapeHtml(
                u.trade_name || 'Unidade'
              )}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e5e0;">${escapeHtml(
                u.segment || '—'
              )}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e5e0;font-weight:bold;color:#1E6B5C;">${score}</td>
            </tr>
          `;
        })
        .join('');

      const html = `
        <html>
          <body style="font-family: Arial, sans-serif; color: #0B343E; padding: 28px;">
            <div style="background:#0B343E;color:#FAF8F3;padding:20px;border-radius:12px;">
              <div style="color:#D4B05E;font-size:11px;font-weight:bold;letter-spacing:1px;">NUTRYSAN CONSULTORIA SANITÁRIA</div>
              <h1 style="margin:6px 0 4px;font-size:22px;">Relatório Gerencial de Conformidade</h1>
              <p style="margin:0;font-size:12px;color:#C7D5D9;">Gerado por ${escapeHtml(
                adminUser.name
              )} · ${new Date().toLocaleDateString('pt-BR')}</p>
            </div>

            <div style="display:flex;gap:16px;margin:20px 0;">
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:14px;">
                <div style="font-size:11px;color:#5E6E73;">CONFORMIDADE MÉDIA</div>
                <div style="font-size:26px;font-weight:bold;color:#1E6B5C;">${averageConformity}%</div>
              </div>
              <div style="flex:1;border:1px solid #e5e5e0;border-radius:10px;padding:14px;">
                <div style="font-size:11px;color:#5E6E73;">VISTORIAS CONCLUÍDAS</div>
                <div style="font-size:26px;font-weight:bold;">${
                  completedInspections.length
                }</div>
              </div>
            </div>

            <h3 style="margin-top:20px;">Desempenho por Estabelecimento</h3>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              <thead>
                <tr style="background:#F4F2EC;text-align:left;">
                  <th style="padding:8px;">Unidade</th>
                  <th style="padding:8px;">Segmento</th>
                  <th style="padding:8px;">Conformidade</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rowsHtml ||
                  '<tr><td colspan="3" style="padding:12px;">Nenhuma unidade cadastrada.</td></tr>'
                }
              </tbody>
            </table>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Compartilhar Relatório Gerencial Nutrysan',
        });
      } else {
        showAlert({
          type: 'success',
          title: 'PDF gerado',
          message: `Arquivo salvo em: ${uri}`,
          primaryText: 'OK',
        });
      }
    } catch {
      showAlert({
        type: 'error',
        title: 'Erro ao exportar',
        message: 'Não foi possível exportar o PDF consolidado agora.',
        primaryText: 'Entendi',
      });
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              style={styles.backRow}
              onPress={() =>
                navigation.navigate('AdminOverview', { user: adminUser })
              }
            >
              <Ionicons name="chevron-back" size={18} color="#D4B05E" />
              <Text style={styles.backText}>Visão geral</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.exportPill}
              activeOpacity={0.85}
              onPress={handleExportConsolidatedPdf}
              disabled={exporting}
            >
              <Ionicons name="download-outline" size={15} color="#0B343E" />
              <Text style={styles.exportPillText}>
                {exporting ? 'Gerando...' : 'Exportar PDF'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Relatórios e conformidade</Text>
          <Text style={styles.subtitle}>
            Receba os relatórios das consultoras e acompanhe o índice sanitário
            das unidades.
          </Text>
        </View>

        <View style={styles.periodBar}>
          {PERIOD_FILTERS.map((item) => {
            const selected = period === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.periodPill, selected && styles.periodPillActive]}
                onPress={() => setPeriod(item.key)}
              >
                <Text
                  style={[
                    styles.periodPillText,
                    selected && styles.periodPillTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.body}>
          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator size="small" color="#1E6B5C" />
              <Text style={styles.emptyText}>Consolidando relatórios...</Text>
            </View>
          ) : (
            <>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryKicker}>
                  CONFORMIDADE MÉDIA DA REDE
                </Text>
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreBig}>{averageConformity}%</Text>
                  <View style={styles.badgeGood}>
                    <Text style={styles.badgeGoodText}>
                      {completedInspections.length} visita(s) concluída(s)
                    </Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(
                          100,
                          Math.max(0, averageConformity)
                        )}%`,
                      },
                    ]}
                  />
                </View>
              </View>

              <Text style={styles.sectionTitle}>Desempenho por unidade</Text>

              {establishments.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    Nenhum estabelecimento cadastrado para comparar.
                  </Text>
                </View>
              ) : (
                <View style={styles.card}>
                  {establishments.map((unit, idx) => {
                    const score = Math.round(
                      Number(unit.conformity_score || 0)
                    );
                    return (
                      <View key={String(unit.id)}>
                        <View style={styles.unitProgressRow}>
                          <View style={styles.unitRowTop}>
                            <Text style={styles.unitName}>
                              {unit.trade_name}
                            </Text>
                            <Text style={styles.unitScore}>{score}%</Text>
                          </View>
                          <View style={styles.miniTrack}>
                            <View
                              style={[
                                styles.miniFill,
                                {
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, score)
                                  )}%`,
                                },
                              ]}
                            />
                          </View>
                        </View>
                        {idx < establishments.length - 1 && (
                          <View style={styles.divider} />
                        )}
                      </View>
                    );
                  })}
                </View>
              )}

              <Text style={styles.sectionTitle}>
                Relatórios recebidos das consultoras
              </Text>

              {filteredInspections.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="document-text-outline"
                    size={28}
                    color="#8A999E"
                  />
                  <Text style={styles.emptyText}>
                    Nenhum relatório recebido nesse período.
                  </Text>
                </View>
              ) : (
                filteredInspections.map((insp) => {
                  const score =
                    insp.conformity_score !== null &&
                    insp.conformity_score !== undefined
                      ? `${Math.round(Number(insp.conformity_score))}%`
                      : 'Em andamento';
                  const consultantLabel =
                    insp.inspector_name || insp.consultant_name || '';

                  return (
                    <TouchableOpacity
                      key={String(insp.id)}
                      style={styles.visitCard}
                      activeOpacity={0.8}
                      onPress={() =>
                        navigation.navigate('AdminVisitReport', {
                          user: adminUser,
                          inspectionId: insp.id,
                          inspection: insp,
                        })
                      }
                    >
                      <View style={styles.visitIconBox}>
                        <Ionicons
                          name="document-text-outline"
                          size={20}
                          color="#1E6B5C"
                        />
                      </View>

                      <View style={styles.visitInfo}>
                        <Text style={styles.visitUnit}>
                          {insp.establishment_name ||
                            insp.trade_name ||
                            'Unidade'}
                        </Text>
                        <Text style={styles.visitMeta}>
                          {insp.template_title || 'Checklist sanitário'} ·{' '}
                          {formatDateShort(getInspectionDateRaw(insp))}
                          {consultantLabel ? ` · ${consultantLabel}` : ''}
                        </Text>
                      </View>

                      <View style={styles.visitRight}>
                        <Text style={styles.visitScore}>{score}</Text>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color="#6C7D82"
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </>
          )}
        </View>
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminReports"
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
    paddingBottom: 28,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 22,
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
    color: '#D4B05E',
    fontSize: 14,
    fontWeight: '600',
  },
  exportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#D4B05E',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  exportPillText: {
    color: '#0B343E',
    fontSize: 12,
    fontWeight: '700',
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
  periodBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  periodPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
  },
  periodPillActive: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  periodPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F6066',
  },
  periodPillTextActive: {
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  summaryKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#6C7D82',
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  scoreBig: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  badgeGood: {
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeGoodText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E6ECEB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  unitProgressRow: {
    paddingVertical: 10,
  },
  unitRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  unitName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    paddingRight: 8,
  },
  unitScore: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  miniTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E6ECEB',
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 3,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0EEE6',
  },
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ECECE6',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  visitIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  visitInfo: {
    flex: 1,
    paddingRight: 8,
  },
  visitUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  visitMeta: {
    fontSize: 12,
    color: '#6C7D82',
  },
  visitRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  visitScore: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
});