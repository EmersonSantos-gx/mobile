import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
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
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getInspectionDate(item) {
  const raw =
    item.completed_at ||
    item.submitted_at ||
    item.updated_at ||
    item.started_at ||
    '';
  return raw ? String(raw).slice(0, 10) : 'Sem data';
}

function getConformityValue(item) {
  const raw =
    item.conformity_score ??
    item.conformity ??
    item.score ??
    null;
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  return Number.isNaN(num) ? null : Math.round(num);
}

export default function AdminReportsScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [establishments, setEstablishments] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState('ALL');
  const [expandedUnitIds, setExpandedUnitIds] = useState({});
  const [downloadingId, setDownloadingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadReportsData = useCallback(async () => {
    try {
      const [estList, inspList] = await Promise.all([
        adminApiService.listEstablishments(),
        adminApiService.listInspections(),
      ]);
      setEstablishments(estList);
      setInspections(inspList);

      const initialExpanded = {};
      estList.slice(0, 3).forEach((u) => {
        initialExpanded[String(u.id)] = true;
      });
      setExpandedUnitIds((prev) =>
        Object.keys(prev).length > 0 ? prev : initialExpanded
      );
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

  // Considera relatórios enviados/concluídos; se houver itens em campo, também ficam acessíveis
  const receivedInspections = useMemo(() => {
    const completedOrSynced = inspections.filter((item) => {
      const st = String(item.status || '').toUpperCase();
      const syncSt = String(item.sync_status || '').toUpperCase();
      return (
        st === 'COMPLETED' ||
        syncSt === 'SYNCED' ||
        Boolean(item.completed_at) ||
        Boolean(item.report_url)
      );
    });
    return completedOrSynced.length > 0 ? completedOrSynced : inspections;
  }, [inspections]);

  const groupedByEstablishment = useMemo(() => {
    const map = new Map();

    establishments.forEach((est) => {
      const id = String(est.id);
      map.set(id, {
        id,
        name: est.trade_name || est.name || 'Unidade',
        segment: est.segment || est.type || 'Estabelecimento',
        city: est.city || '',
        uf: est.uf || '',
        reports: [],
      });
    });

    receivedInspections.forEach((item) => {
      const estId = String(
        item.establishment_id || item.establishmentId || 'sem-unidade'
      );
      if (!map.has(estId)) {
        map.set(estId, {
          id: estId,
          name:
            item.establishment_name ||
            item.trade_name ||
            'Unidade não identificada',
          segment: item.segment || 'Estabelecimento',
          city: item.city || '',
          uf: item.uf || '',
          reports: [],
        });
      }
      map.get(estId).reports.push(item);
    });

    return Array.from(map.values())
      .filter((group) => {
        if (selectedUnitId !== 'ALL' && group.id !== String(selectedUnitId)) {
          return false;
        }
        const q = search.trim().toLowerCase();
        if (!q) return true;

        const unitMatch =
          group.name.toLowerCase().includes(q) ||
          group.city.toLowerCase().includes(q) ||
          group.segment.toLowerCase().includes(q);

        const reportMatch = group.reports.some((r) => {
          const title = String(r.template_title || r.title || '').toLowerCase();
          const consultant = String(
            r.consultant_name || r.inspector_name || ''
          ).toLowerCase();
          return (
            title.includes(q) ||
            consultant.includes(q) ||
            String(r.id).includes(q)
          );
        });

        return unitMatch || reportMatch;
      })
      .sort((a, b) => b.reports.length - a.reports.length);
  }, [establishments, receivedInspections, search, selectedUnitId]);

  function toggleExpandUnit(unitId) {
    setExpandedUnitIds((prev) => ({
      ...prev,
      [unitId]: !prev[unitId],
    }));
  }

  async function handleDownloadReport(group, reportItem) {
    const downloadKey = `${group.id}-${reportItem.id}`;
    try {
      setDownloadingId(downloadKey);

      let detailedReport = reportItem;
      try {
        const fetched = await adminApiService.getInspectionDetails(reportItem.id);
        if (fetched && typeof fetched === 'object') {
          detailedReport = { ...reportItem, ...fetched };
        }
      } catch {
        // Usa os dados já carregados caso o endpoint de detalhe não esteja disponível
      }

      const conformity = getConformityValue(detailedReport);
      const consultant =
        detailedReport.consultant_name ||
        detailedReport.inspector_name ||
        'Consultor(a)';
      const checklistTitle =
        detailedReport.template_title ||
        detailedReport.title ||
        'Relatório de Inspeção Sanitária';
      const dateStr = getInspectionDate(detailedReport);

      const htmlContent = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body { font-family: Arial, sans-serif; padding: 24px; color: #0B343E; }
              .header { background: #072C35; color: #FAF8F3; padding: 18px; border-radius: 10px; margin-bottom: 18px; }
              .kicker { color: #D4B05E; font-size: 11px; font-weight: bold; letter-spacing: 1px; }
              .title { font-size: 20px; font-weight: bold; margin: 4px 0 0; }
              .box { border: 1px solid #E2DFD7; border-radius: 8px; padding: 14px; margin-bottom: 14px; }
              .row { margin-bottom: 8px; font-size: 13px; }
              .label { font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="kicker">NUTRYSAN · RELATÓRIO RECEBIDO</div>
              <div class="title">${escapeHtml(group.name)}</div>
            </div>
            <div class="box">
              <div class="row"><span class="label">Protocolo:</span> INS-${escapeHtml(String(reportItem.id).padStart(4, '0'))}</div>
              <div class="row"><span class="label">Checklist:</span> ${escapeHtml(checklistTitle)}</div>
              <div class="row"><span class="label">Consultor(a):</span> ${escapeHtml(consultant)}</div>
              <div class="row"><span class="label">Data de envio:</span> ${escapeHtml(dateStr)}</div>
              <div class="row"><span class="label">Conformidade:</span> ${conformity !== null ? `${conformity}%` : 'Não informada'}</div>
            </div>
          </body>
        </html>
      `;

      let PrintModule = null;
      let SharingModule = null;

      try {
        PrintModule = await import('expo-print');
        SharingModule = await import('expo-sharing');
      } catch {
        PrintModule = null;
        SharingModule = null;
      }

      if (PrintModule?.printToFileAsync) {
        const { uri } = await PrintModule.printToFileAsync({ html: htmlContent });

        if (SharingModule?.isAvailableAsync && (await SharingModule.isAvailableAsync())) {
          await SharingModule.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: `Baixar relatório · ${group.name}`,
            UTI: 'com.adobe.pdf',
          });
        } else {
          Alert.alert(
            'Relatório gerado',
            `Arquivo PDF salvo em:\n${uri}`
          );
        }
      } else {
        Alert.alert(
          'Relatório pronto',
          `Unidade: ${group.name}\nChecklist: ${checklistTitle}\nConsultor(a): ${consultant}\nData: ${dateStr}\nConformidade: ${
            conformity !== null ? `${conformity}%` : '—'
          }`
        );
      }
    } catch {
      Alert.alert(
        'Erro ao baixar relatório',
        'Não foi possível gerar ou compartilhar o arquivo deste relatório.'
      );
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backRow}
          onPress={() =>
            navigation.navigate('AdminOverview', { user: adminUser })
          }
        >
          <Ionicons name="chevron-back" size={18} color="#D4B05E" />
          <Text style={styles.backText}>Visão geral</Text>
        </TouchableOpacity>

        <Text style={styles.kicker}>07 · RECEBIMENTO DE RELATÓRIOS</Text>
        <Text style={styles.title}>Relatórios por unidade</Text>
        <Text style={styles.subtitle}>
          Consulte os relatórios recebidos organizados por estabelecimento e
          baixe o arquivo.
        </Text>
      </View>

      {/* Filtro rápido por estabelecimento */}
      {establishments.length > 0 && (
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <TouchableOpacity
              style={[
                styles.unitChip,
                selectedUnitId === 'ALL' && styles.unitChipActive,
              ]}
              onPress={() => setSelectedUnitId('ALL')}
            >
              <Text
                style={[
                  styles.unitChipText,
                  selectedUnitId === 'ALL' && styles.unitChipTextActive,
                ]}
              >
                Todas as unidades
              </Text>
            </TouchableOpacity>

            {establishments.map((est) => {
              const id = String(est.id);
              const active = selectedUnitId === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={[
                    styles.unitChip,
                    active && styles.unitChipActive,
                  ]}
                  onPress={() => {
                    setSelectedUnitId(id);
                    setExpandedUnitIds((prev) => ({ ...prev, [id]: true }));
                  }}
                >
                  <Text
                    style={[
                      styles.unitChipText,
                      active && styles.unitChipTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {est.trade_name || est.name || 'Unidade'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Busca */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6C7D82" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar estabelecimento, consultor(a) ou checklist..."
            placeholderTextColor="#8A999E"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#8A999E" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Lista organizada por estabelecimento */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#1E6B5C" />
            <Text style={styles.emptyText}>
              Carregando relatórios por estabelecimento...
            </Text>
          </View>
        ) : groupedByEstablishment.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="folder-open-outline" size={30} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhum relatório encontrado</Text>
            <Text style={styles.emptyText}>
              Os relatórios enviados aparecerão agrupados por unidade aqui.
            </Text>
          </View>
        ) : (
          groupedByEstablishment.map((group) => {
            const isExpanded = Boolean(expandedUnitIds[group.id]);
            return (
              <View key={group.id} style={styles.groupCard}>
                <TouchableOpacity
                  style={styles.groupHeader}
                  activeOpacity={0.8}
                  onPress={() => toggleExpandUnit(group.id)}
                >
                  <View style={styles.groupIconBox}>
                    <Ionicons
                      name="storefront-outline"
                      size={20}
                      color="#1E6B5C"
                    />
                  </View>

                  <View style={styles.groupInfo}>
                    <Text style={styles.groupTitle}>{group.name}</Text>
                    <Text style={styles.groupMeta}>
                      {group.segment}
                      {group.city
                        ? ` · ${group.city}${group.uf ? `/${group.uf}` : ''}`
                        : ''}
                    </Text>
                  </View>

                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>
                      {group.reports.length}{' '}
                      {group.reports.length === 1 ? 'relatório' : 'relatórios'}
                    </Text>
                  </View>

                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#5E6E73"
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.reportsList}>
                    {group.reports.length === 0 ? (
                      <Text style={styles.noReportText}>
                        Nenhum relatório recebido para esta unidade ainda.
                      </Text>
                    ) : (
                      group.reports.map((rep, idx) => {
                        const conformity = getConformityValue(rep);
                        const consultant =
                          rep.consultant_name ||
                          rep.inspector_name ||
                          'Consultor(a)';
                        const dateStr = getInspectionDate(rep);
                        const downloadKey = `${group.id}-${rep.id}`;
                        const isDownloading = downloadingId === downloadKey;

                        return (
                          <View
                            key={String(rep.id)}
                            style={[
                              styles.reportItem,
                              idx < group.reports.length - 1 &&
                                styles.reportItemBorder,
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.reportMainRow}
                              activeOpacity={0.8}
                              onPress={() =>
                                navigation.navigate('AdminVisitReport', {
                                  user: adminUser,
                                  establishment: group,
                                  inspection: rep,
                                })
                              }
                            >
                              <View style={{ flex: 1, paddingRight: 8 }}>
                                <Text style={styles.reportCode}>
                                  REL-{String(rep.id).padStart(4, '0')} ·{' '}
                                  {dateStr}
                                </Text>
                                <Text style={styles.reportTitle}>
                                  {rep.template_title ||
                                    rep.title ||
                                    'Relatório de inspeção'}
                                </Text>
                                <Text style={styles.reportSub}>
                                  Enviado por {consultant}
                                  {conformity !== null
                                    ? ` · Conformidade ${conformity}%`
                                    : ''}
                                </Text>
                              </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.downloadBtn}
                              activeOpacity={0.8}
                              disabled={isDownloading}
                              onPress={() => handleDownloadReport(group, rep)}
                            >
                              {isDownloading ? (
                                <ActivityIndicator
                                  size="small"
                                  color="#0B343E"
                                />
                              ) : (
                                <>
                                  <Ionicons
                                    name="download-outline"
                                    size={16}
                                    color="#0B343E"
                                  />
                                  <Text style={styles.downloadBtnText}>
                                    Baixar
                                  </Text>
                                </>
                              )}
                            </TouchableOpacity>
                          </View>
                        );
                      })
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminOverview"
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
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 22,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 14,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D4B05E',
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
  filterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingVertical: 10,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  unitChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
    maxWidth: 200,
  },
  unitChipActive: {
    backgroundColor: '#0B343E',
  },
  unitChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#5E6E73',
  },
  unitChipTextActive: {
    color: '#FAF8F3',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4E1D8',
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0B343E',
  },
  scroll: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 12,
    overflow: 'hidden',
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  groupIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupInfo: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
  },
  groupMeta: {
    fontSize: 12,
    color: '#6C7D82',
    marginTop: 1,
  },
  countPill: {
    backgroundColor: '#E7F3EE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  reportsList: {
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#FCFBF7',
  },
  noReportText: {
    fontSize: 12.5,
    color: '#6C7D82',
    paddingVertical: 10,
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    gap: 8,
  },
  reportItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE3',
  },
  reportMainRow: {
    flex: 1,
  },
  reportCode: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6C7D82',
    marginBottom: 2,
  },
  reportTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  reportSub: {
    fontSize: 12,
    color: '#5E6E73',
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBF3DC',
    borderWidth: 1,
    borderColor: '#E5CE8E',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 4,
  },
  downloadBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B343E',
  },
});