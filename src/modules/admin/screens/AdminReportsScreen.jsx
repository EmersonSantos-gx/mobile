import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';

let Print = null;
let Sharing = null;
try {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
} catch {
  // Caso expo-print / expo-sharing ainda não estejam instalados
}

const PERIOD_FILTERS = [
  { key: '30D', label: 'Últimos 30 dias' },
  { key: '90D', label: 'Trimestre' },
  { key: 'ALL', label: 'Todo período' },
];

export default function AdminReportsScreen({ navigation, route }) {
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
      setEstablishments(estList);
      setInspections(inspList);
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

  const completedInspections = inspections.filter(
    (i) => String(i.status || '').toUpperCase() === 'COMPLETED'
  );

  const scoredItems = completedInspections.filter(
    (i) => i.conformity_score !== null && i.conformity_score !== undefined
  );

  const averageConformity =
    scoredItems.length > 0
      ? Math.round(
          scoredItems.reduce(
            (acc, item) => acc + Number(item.conformity_score || 0),
            0
          ) / scoredItems.length
        )
      : establishments.length > 0
      ? Math.round(
          establishments.reduce(
            (acc, u) => acc + Number(u.conformity_score || 0),
            0
          ) / establishments.length
        )
      : 0;

  async function handleExportConsolidatedPdf() {
    if (!Print || !Sharing) {
      Alert.alert(
        'Exportação PDF',
        'Para gerar o PDF no celular, instale os pacotes expo-print e expo-sharing no projeto mobile.'
      );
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
              <td style="padding:8px;border-bottom:1px solid #e5e5e0;">${
                u.trade_name || 'Unidade'
              }</td>
              <td style="padding:8px;border-bottom:1px solid #e5e5e0;">${
                u.segment || '—'
              }</td>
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
              <p style="margin:0;font-size:12px;color:#C7D5D9;">Gerado por ${
                adminUser.name
              } · ${new Date().toLocaleDateString('pt-BR')}</p>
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
        Alert.alert('PDF gerado', `Arquivo salvo em: ${uri}`);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível exportar o PDF consolidado.');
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
        {/* Cabeçalho */}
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

          <Text style={styles.kicker}>06 · RELATÓRIOS E INDICADORES</Text>
          <Text style={styles.title}>Conformidade e evolução</Text>
          <Text style={styles.subtitle}>
            Acompanhe o índice sanitário das unidades e acesse os laudos de
            visita.
          </Text>
        </View>

        {/* Seletor de período */}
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
              {/* Cartão principal de média geral */}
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
                      { width: `${Math.min(100, Math.max(0, averageConformity))}%` },
                    ]}
                  />
                </View>
              </View>

              {/* Evolução por estabelecimento */}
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
                    const score = Math.round(Number(unit.conformity_score || 0));
                    return (
                      <View key={unit.id}>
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
                                  width: `${Math.min(100, Math.max(0, score))}%`,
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

              {/* Últimos relatórios de visita (abre Tela 11) */}
              <Text style={styles.sectionTitle}>Relatórios de visita</Text>

              {inspections.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="document-text-outline"
                    size={28}
                    color="#8A999E"
                  />
                  <Text style={styles.emptyText}>
                    Nenhuma visita registrada ainda.
                  </Text>
                </View>
              ) : (
                inspections.map((insp) => {
                  const score =
                    insp.conformity_score !== null &&
                    insp.conformity_score !== undefined
                      ? `${Math.round(Number(insp.conformity_score))}%`
                      : 'Em andamento';

                  return (
                    <TouchableOpacity
                      key={insp.id}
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
                          {String(
                            insp.completed_at || insp.started_at || ''
                          ).slice(0, 10)}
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
    paddingBottom: 36,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 24,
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
  exportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4B05E',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 5,
  },
  exportPillText: {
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
    fontSize: 26,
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  periodPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  periodPillActive: {
    backgroundColor: '#0B343E',
  },
  periodPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  periodPillTextActive: {
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 6,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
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
    backgroundColor: '#E7F3EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeGoodText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EFECE3',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  unitProgressRow: {
    paddingVertical: 12,
  },
  unitRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
  },
  unitName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
  },
  unitScore: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  miniTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EFECE3',
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 3,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2EFE7',
  },
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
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
    gap: 6,
  },
  visitScore: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
});