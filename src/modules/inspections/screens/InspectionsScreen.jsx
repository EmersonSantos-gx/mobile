import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Platform,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../../services/api';
import BottomTabBar from '../../../shared/components/BottomTabBar';

function normalizeStatus(rawStatus) {
  const s = String(rawStatus || '').toUpperCase();
  if (s === 'IN_PROGRESS' || s === 'EM ANDAMENTO') return 'IN_PROGRESS';
  if (s === 'SCHEDULED' || s === 'AGENDADA') return 'SCHEDULED';
  if (s === 'DRAFT' || s === 'RASCUNHO') return 'DRAFT';
  if (s === 'COMPLETED' || s === 'CONCLUÍDA' || s === 'CONCLUIDA') return 'COMPLETED';
  return 'IN_PROGRESS';
}

function getStatusBadgeLabel(status) {
  switch (status) {
    case 'IN_PROGRESS':
      return 'EM ANDAMENTO';
    case 'SCHEDULED':
      return 'AGENDADA';
    case 'DRAFT':
      return 'RASCUNHO';
    case 'COMPLETED':
      return 'CONCLUÍDA';
    default:
      return 'INSPEÇÃO';
  }
}

export default function InspectionsScreen({ navigation, route }) {
  const initialEst = route?.params?.establishment?.id
    ? route.params.establishment
    : null;

  const [establishments, setEstablishments] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState(initialEst);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(null);
  const [unitModalVisible, setUnitModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const selectedUnitIdRef = useRef(initialEst?.id ? String(initialEst.id) : null);
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    const paramEst = route?.params?.establishment;
    if (paramEst?.id && String(paramEst.id) !== selectedUnitIdRef.current) {
      selectedUnitIdRef.current = String(paramEst.id);
      setSelectedUnit(paramEst);
    }
  }, [route?.params?.establishment]);

  const loadData = useCallback(async (isPullRefresh = false) => {
    try {
      if (isPullRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedOnceRef.current) {
        setLoading(true);
      }

      const [estRes, insRes] = await Promise.allSettled([
        api.get('/establishments'),
        api.get('/inspections'),
      ]);

      if (
        estRes.status === 'fulfilled' &&
        Array.isArray(estRes.value?.data)
      ) {
        const mappedUnits = estRes.value.data.map((u) => ({
          ...u,
          id: String(u.id),
          name: u.trade_name || u.name || 'Unidade',
          type: u.segment || u.type || 'Estabelecimento',
          city: u.city || '',
          uf: u.uf || '',
        }));
        setEstablishments(mappedUnits);

        if (mappedUnits.length > 0) {
          const found = mappedUnits.find(
            (u) => String(u.id) === String(selectedUnitIdRef.current)
          );
          const nextUnit = found || mappedUnits[0];
          selectedUnitIdRef.current = String(nextUnit.id);
          setSelectedUnit(nextUnit);
        } else {
          selectedUnitIdRef.current = null;
          setSelectedUnit(null);
        }
      } else {
        setEstablishments([]);
        selectedUnitIdRef.current = null;
        setSelectedUnit(null);
      }

      if (
        insRes.status === 'fulfilled' &&
        Array.isArray(insRes.value?.data)
      ) {
        const mappedIns = insRes.value.data.map((item) => {
          const normStatus = normalizeStatus(item.status);
          const total = Number(item.total_questions || item.totalCount || 0);
          const answered = Number(
            item.answered_questions || item.answeredCount || 0
          );
          return {
            ...item,
            id: String(item.id),
            status: normStatus,
            dateLabel: item.date_label || item.dateLabel || 'Recente',
            title:
              item.template_title ||
              item.title ||
              'Inspeção sanitária',
            subtitle:
              normStatus === 'IN_PROGRESS' && total > 0
                ? `${answered} de ${total} perguntas`
                : [
                    item.sector || 'Geral',
                    total > 0 ? `${total} perguntas` : null,
                  ]
                    .filter(Boolean)
                    .join(' · '),
            answeredCount: answered,
            totalCount: total,
            establishmentId: String(
              item.establishment_id || item.establishmentId || ''
            ),
          };
        });
        setInspections(mappedIns);
      } else {
        setInspections([]);
      }
    } catch {
      setEstablishments([]);
      setInspections([]);
    } finally {
      hasLoadedOnceRef.current = true;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const unitInspections = selectedUnit?.id
    ? inspections.filter(
        (item) => String(item.establishmentId) === String(selectedUnit.id)
      )
    : [];

  const counts = {
    IN_PROGRESS: unitInspections.filter((i) => i.status === 'IN_PROGRESS').length,
    SCHEDULED: unitInspections.filter((i) => i.status === 'SCHEDULED').length,
    DRAFT: unitInspections.filter((i) => i.status === 'DRAFT').length,
    COMPLETED: unitInspections.filter((i) => i.status === 'COMPLETED').length,
  };

  const FILTER_CHIPS = [
    {
      id: 'IN_PROGRESS',
      label: 'Em andamento',
      count: counts.IN_PROGRESS,
      icon: 'time-outline',
      badgeBg: '#E6F4EE',
      badgeColor: '#1E6B5C',
    },
    {
      id: 'SCHEDULED',
      label: 'Agendadas',
      count: counts.SCHEDULED,
      icon: 'calendar-outline',
      badgeBg: '#E8EFF7',
      badgeColor: '#2B5B84',
    },
    {
      id: 'DRAFT',
      label: 'Rascunhos',
      count: counts.DRAFT,
      icon: 'pencil-outline',
      badgeBg: '#F6EEDB',
      badgeColor: '#8C621D',
    },
    {
      id: 'COMPLETED',
      label: 'Concluídas',
      count: counts.COMPLETED,
      icon: 'checkmark-circle-outline',
      badgeBg: '#ECEFEF',
      badgeColor: '#4F6066',
    },
  ];

  const filteredInspections = unitInspections.filter((item) => {
    if (activeFilter && item.status !== activeFilter) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title?.toLowerCase().includes(q) ||
      item.subtitle?.toLowerCase().includes(q)
    );
  });

  function handleOpenInspection(item) {
    if (item.status === 'IN_PROGRESS' || item.status === 'DRAFT') {
      navigation.navigate('InspectionExecution', {
        establishment: selectedUnit,
        inspectionId: item.id,
      });
      return;
    }

    if (item.status === 'COMPLETED') {
      navigation.navigate('InspectionReport', {
        establishment: selectedUnit,
        inspectionId: item.id,
      });
      return;
    }

    navigation.navigate('InspectionPreparation', {
      establishment: selectedUnit,
      inspection: item,
    });
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
          />
        }
      >
        {/* Cabeçalho escuro padrão com botão ←, título centralizado e logo N */}
        <View style={styles.header}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              activeOpacity={0.75}
              onPress={() => {
                if (navigation?.canGoBack?.()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Home', { establishment: selectedUnit });
                }
              }}
            >
              <Ionicons name="arrow-back" size={20} color="#FAF8F3" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Inspeções</Text>

            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogoIcon}
              resizeMode="contain"
            />
          </View>

          {/* Seletor de Estabelecimento */}
          <TouchableOpacity
            style={styles.unitSelector}
            activeOpacity={0.8}
            onPress={() => {
              if (establishments.length > 0) setUnitModalVisible(true);
            }}
          >
            <View style={styles.unitIconBox}>
              <Ionicons name="storefront-outline" size={20} color="#D4B05E" />
            </View>

            <View style={styles.unitTextCol}>
              <Text style={styles.unitLabel}>ESTABELECIMENTO</Text>
              <Text style={styles.unitName} numberOfLines={1}>
                {selectedUnit?.name || 'Nenhuma unidade vinculada'}
              </Text>
            </View>

            <Ionicons name="chevron-down" size={20} color="#FAF8F3" />
          </TouchableOpacity>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Busca + botão de filtro */}
          <View style={styles.searchRow}>
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={20} color="#5E6E73" />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar inspeção"
                placeholderTextColor="#6C7D82"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#8FA7AF" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.filterBtn,
                activeFilter && styles.filterBtnActive,
              ]}
              activeOpacity={0.8}
              onPress={() => setFilterModalVisible(true)}
            >
              <Ionicons name="options-outline" size={20} color="#FAF8F3" />
            </TouchableOpacity>
          </View>

          {/* Chips de status 2x2 */}
          <View style={styles.chipsGrid}>
            {FILTER_CHIPS.map((chip) => {
              const isActive = activeFilter === chip.id;
              return (
                <TouchableOpacity
                  key={chip.id}
                  style={[styles.chip, isActive && styles.chipActive]}
                  activeOpacity={0.78}
                  onPress={() =>
                    setActiveFilter(isActive ? null : chip.id)
                  }
                >
                  <Ionicons
                    name={chip.icon}
                    size={16}
                    color={isActive ? '#1E6B5C' : '#4F6066'}
                  />
                  <Text
                    style={[styles.chipText, isActive && styles.chipTextActive]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {chip.label}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: isActive ? '#1E6B5C' : chip.badgeBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: isActive ? '#FAF8F3' : chip.badgeColor },
                      ]}
                    >
                      {chip.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Cabeçalho Visão geral */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Visão geral</Text>
            <Text style={styles.sectionCounter}>
              {filteredInspections.length}{' '}
              {filteredInspections.length === 1 ? 'inspeção' : 'inspeções'}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 24 }}
            />
          ) : !selectedUnit?.id ? (
            <View style={styles.emptyState}>
              <Ionicons name="storefront-outline" size={32} color="#8FA7AF" />
              <Text style={styles.emptyText}>
                Aguardando vínculo de unidade pelo administrador para listar as
                inspeções.
              </Text>
            </View>
          ) : filteredInspections.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="clipboard-outline" size={32} color="#8FA7AF" />
              <Text style={styles.emptyText}>
                Nenhuma inspeção registrada para esta unidade.
              </Text>
              {activeFilter && (
                <TouchableOpacity onPress={() => setActiveFilter(null)}>
                  <Text style={styles.clearFilterLink}>Limpar filtro</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            filteredInspections.map((item) => {
              const pct =
                item.totalCount > 0
                  ? Math.round((item.answeredCount / item.totalCount) * 100)
                  : 0;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.inspectionCard}
                  activeOpacity={0.82}
                  onPress={() => handleOpenInspection(item)}
                >
                  <View style={styles.cardTopRow}>
                    <Text
                      style={[
                        styles.statusLabel,
                        item.status === 'SCHEDULED' && { color: '#2B5B84' },
                        item.status === 'DRAFT' && { color: '#8C621D' },
                        item.status === 'COMPLETED' && { color: '#4F6066' },
                      ]}
                    >
                      {getStatusBadgeLabel(item.status)}
                    </Text>
                    <Text style={styles.dateLabel}>{item.dateLabel}</Text>
                  </View>

                  <Text style={styles.cardTitle}>{item.title}</Text>

                  {item.status === 'IN_PROGRESS' && item.totalCount > 0 ? (
                    <>
                      <View style={styles.progressMetaRow}>
                        <Text style={styles.cardSubtitleNoMargin}>
                          {item.subtitle}
                        </Text>
                        <Text style={styles.progressPct}>{pct}%</Text>
                      </View>
                      <View style={styles.progressBarBg}>
                        <View
                          style={[
                            styles.progressBarFill,
                            { width: `${Math.min(pct, 100)}%` },
                          ]}
                        />
                      </View>
                    </>
                  ) : (
                    <View style={styles.bottomLinkRow}>
                      <Text style={styles.cardSubtitleNoMargin}>
                        {item.subtitle}
                      </Text>
                      <Text style={styles.detailsLink}>Ver detalhes ›</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          )}

          {/* Botão Nova inspeção */}
          <TouchableOpacity
            style={styles.newInspectionBtn}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('InspectionPreparation', {
                establishment: selectedUnit,
              })
            }
          >
            <Ionicons name="add" size={22} color="#D4B05E" />
            <Text style={styles.btnText}>Nova inspeção</Text>
            <Ionicons name="arrow-forward" size={19} color="#D4B05E" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de Seleção de Estabelecimento */}
      <Modal
        visible={unitModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUnitModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setUnitModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecionar estabelecimento</Text>
            {establishments.map((unit) => {
              const isSelected =
                String(unit.id) === String(selectedUnit?.id);
              return (
                <TouchableOpacity
                  key={unit.id}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    selectedUnitIdRef.current = String(unit.id);
                    setSelectedUnit(unit);
                    setUnitModalVisible(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.modalOptionName,
                        isSelected && styles.modalOptionSelectedText,
                      ]}
                    >
                      {unit.name}
                    </Text>
                    <Text style={styles.modalOptionSub}>
                      {unit.type}
                      {unit.city
                        ? ` · ${unit.city}${unit.uf ? `/${unit.uf}` : ''}`
                        : ''}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal de Filtro Rápido */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filtrar por status</Text>

            <TouchableOpacity
              style={[
                styles.modalOption,
                activeFilter === null && styles.modalOptionSelected,
              ]}
              onPress={() => {
                setActiveFilter(null);
                setFilterModalVisible(false);
              }}
            >
              <Text
                style={[
                  styles.modalOptionName,
                  activeFilter === null && styles.modalOptionSelectedText,
                ]}
              >
                Todas as inspeções
              </Text>
              {activeFilter === null && (
                <Ionicons name="checkmark" size={20} color="#1E6B5C" />
              )}
            </TouchableOpacity>

            {FILTER_CHIPS.map((chip) => {
              const isSelected = activeFilter === chip.id;
              return (
                <TouchableOpacity
                  key={chip.id}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setActiveFilter(chip.id);
                    setFilterModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionName,
                      isSelected && styles.modalOptionSelectedText,
                    ]}
                  >
                    {chip.label} ({chip.count})
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Inspections"
        establishment={selectedUnit}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -20,
    width: 180,
    height: 190,
    opacity: 0.2,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    minHeight: 42,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoIcon: {
    width: 42,
    height: 42,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    paddingHorizontal: 8,
  },
  unitSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  unitIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(212, 176, 94, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  unitTextCol: {
    flex: 1,
  },
  unitLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9BB2B8',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  unitName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E2D9',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#0B343E',
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    backgroundColor: '#1E6B5C',
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 22,
  },
  chip: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E8E5DC',
    gap: 5,
  },
  chipActive: {
    borderColor: '#1E6B5C',
    backgroundColor: '#F1F8F5',
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: 'bold',
    color: '#0B343E',
    flex: 1,
  },
  chipTextActive: {
    color: '#1E6B5C',
  },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  sectionCounter: {
    fontSize: 13,
    color: '#6C7D82',
  },
  inspectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E6B5C',
    letterSpacing: 0.5,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6C7D82',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 6,
  },
  cardSubtitleNoMargin: {
    fontSize: 13,
    color: '#5E6E73',
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E6ECEB',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#1E6B5C',
  },
  progressPct: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  bottomLinkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsLink: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  newInspectionBtn: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  btnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 12,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6C7D82',
    textAlign: 'center',
  },
  clearFilterLink: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.48)',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  modalOptionSelected: {
    backgroundColor: '#E6F4EE',
  },
  modalOptionName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  modalOptionSelectedText: {
    color: '#1E6B5C',
  },
  modalOptionSub: {
    fontSize: 12,
    color: '#6C7D82',
    marginTop: 2,
  },
});