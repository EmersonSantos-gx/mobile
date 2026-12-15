import React, { useCallback, useEffect, useState } from 'react';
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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';

const SYNC_FILTERS = [
  { key: 'ALL', label: 'Todos' },
  { key: 'SYNCED', label: 'Sincronizados' },
  { key: 'IN_PROGRESS', label: 'Em campo' },
  { key: 'NEEDS_REVIEW', label: 'Com pendência' },
];

const ADMIN_TABS = [
  { id: 'overview', label: 'Visão geral', icon: 'grid-outline', route: 'AdminOverview' },
  { id: 'users', label: 'Usuários', icon: 'people-outline', route: 'AdminUsers' },
  { id: 'units', label: 'Unidades', icon: 'storefront-outline', route: 'AdminEstablishments' },
  { id: 'sync', label: 'Sync', icon: 'sync-outline', route: 'AdminSync' },
  { id: 'profile', label: 'Perfil ADM', icon: 'shield-checkmark-outline', route: 'AdminProfile' },
];

function classifySyncStatus(item) {
  if (item.sync_status === 'NEEDS_REVIEW' || item.resend_requested) {
    return 'NEEDS_REVIEW';
  }
  const st = String(item.status || '').toUpperCase();
  if (st === 'COMPLETED') return 'SYNCED';
  return 'IN_PROGRESS';
}

function getBadgeMeta(syncKey) {
  if (syncKey === 'SYNCED') {
    return {
      label: 'Sincronizado',
      bg: '#E7F3EE',
      text: '#1E6B5C',
      icon: 'checkmark-circle',
    };
  }
  if (syncKey === 'NEEDS_REVIEW') {
    return {
      label: 'Reenvio / Falha',
      bg: '#FDECEC',
      text: '#9B2C2C',
      icon: 'alert-circle',
    };
  }
  return {
    label: 'Em andamento',
    bg: '#FBF3DC',
    text: '#8A6216',
    icon: 'time',
  };
}

export default function AdminSyncScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [inspections, setInspections] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubmissions = useCallback(async () => {
    try {
      const list = await adminApiService.listInspections();
      setInspections(list);
    } catch {
      setInspections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  async function onRefresh() {
    setRefreshing(true);
    await loadSubmissions();
    setRefreshing(false);
  }

  const syncedCount = inspections.filter(
    (i) => classifySyncStatus(i) === 'SYNCED'
  ).length;
  const inProgressCount = inspections.filter(
    (i) => classifySyncStatus(i) === 'IN_PROGRESS'
  ).length;
  const reviewCount = inspections.filter(
    (i) => classifySyncStatus(i) === 'NEEDS_REVIEW'
  ).length;

  const filteredList = inspections.filter((item) => {
    const syncKey = classifySyncStatus(item);
    if (filter !== 'ALL' && syncKey !== filter) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;

    const unitName = (item.establishment_name || item.trade_name || '').toLowerCase();
    const consultantName = (item.consultant_name || item.inspector_name || '').toLowerCase();
    const title = (item.template_title || '').toLowerCase();

    return (
      unitName.includes(q) ||
      consultantName.includes(q) ||
      title.includes(q) ||
      String(item.id).includes(q)
    );
  });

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

        <Text style={styles.kicker}>05 · SINCRONIZAÇÃO DE ENVIOS</Text>
        <Text style={styles.title}>Monitoramento de envios</Text>
        <Text style={styles.subtitle}>
          Acompanhe as vistorias enviadas pelas consultoras e revise pendências.
        </Text>

        {/* Resumo rápido no topo */}
        <View style={styles.summaryStrip}>
          <View style={styles.summaryPill}>
            <Text style={styles.summaryValue}>{syncedCount}</Text>
            <Text style={styles.summaryLabel}>Sincronizados</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryPill}>
            <Text style={styles.summaryValue}>{inProgressCount}</Text>
            <Text style={styles.summaryLabel}>Em campo</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryPill}>
            <Text style={[styles.summaryValue, { color: '#D4B05E' }]}>
              {reviewCount}
            </Text>
            <Text style={styles.summaryLabel}>Com falha</Text>
          </View>
        </View>
      </View>

      {/* Filtros */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {SYNC_FILTERS.map((f) => {
            const selected = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.tabPill, selected && styles.tabPillActive]}
                onPress={() => setFilter(f.key)}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    selected && styles.tabPillTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Busca */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6C7D82" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por unidade, consultora ou checklist..."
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

      {/* Lista de envios */}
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
            <Text style={styles.emptyText}>Verificando envios...</Text>
          </View>
        ) : filteredList.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cloud-done-outline" size={30} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhum envio encontrado</Text>
            <Text style={styles.emptyText}>
              Os registros sincronizados pelas consultoras aparecerão aqui.
            </Text>
          </View>
        ) : (
          filteredList.map((item) => {
            const syncKey = classifySyncStatus(item);
            const badge = getBadgeMeta(syncKey);
            const unitName =
              item.establishment_name || item.trade_name || 'Unidade';
            const consultantName =
              item.consultant_name || item.inspector_name || 'Consultora';
            const dateLabel = item.completed_at || item.started_at || 'Recente';

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.syncCard}
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('AdminSubmissionDetails', {
                    user: adminUser,
                    submission: item,
                  })
                }
              >
                <View style={styles.cardTopRow}>
                  <Text style={styles.codeLabel}>
                    INS-{String(item.id).padStart(4, '0')}
                  </Text>
                  <View
                    style={[styles.statusBadge, { backgroundColor: badge.bg }]}
                  >
                    <Ionicons
                      name={badge.icon}
                      size={12}
                      color={badge.text}
                    />
                    <Text
                      style={[styles.statusBadgeText, { color: badge.text }]}
                    >
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.unitTitle}>{unitName}</Text>
                <Text style={styles.checklistSub}>
                  {item.template_title || 'Checklist sanitário'}
                </Text>

                <View style={styles.cardFooter}>
                  <View style={styles.consultantRow}>
                    <Ionicons
                      name="person-circle-outline"
                      size={16}
                      color="#1E6B5C"
                    />
                    <Text style={styles.consultantText}>{consultantName}</Text>
                  </View>

                  <View style={styles.rightFooter}>
                    <Text style={styles.dateText}>
                      {String(dateLabel).slice(0, 10)}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#6C7D82"
                    />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Barra inferior exclusiva Admin */}
      <View style={styles.bottomTabBar}>
        {ADMIN_TABS.map((tab) => {
          const isActive = tab.id === 'sync';
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              activeOpacity={0.75}
              onPress={() => {
                if (!isActive) {
                  navigation.navigate(tab.route, { user: adminUser });
                }
              }}
            >
              <View
                style={[
                  styles.tabIconWrapper,
                  isActive && styles.tabIconWrapperActive,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={20}
                  color={isActive ? '#0B343E' : '#5E6E73'}
                />
              </View>
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
    marginBottom: 16,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  summaryPill: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#B8C9CD',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingVertical: 10,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  tabPillActive: {
    backgroundColor: '#0B343E',
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  tabPillTextActive: {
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
    paddingBottom: 24,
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
  syncCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  codeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#6C7D82',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  unitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  checklistSub: {
    fontSize: 12,
    color: '#6C7D82',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
    paddingTop: 10,
  },
  consultantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  consultantText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B343E',
  },
  rightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    color: '#6C7D82',
  },
  bottomTabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECECE6',
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapper: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  tabIconWrapperActive: {
    backgroundColor: '#E3F1EC',
  },
  tabLabel: {
    fontSize: 10,
    color: '#5E6E73',
  },
  tabLabelActive: {
    color: '#0B343E',
    fontWeight: '700',
  },
});