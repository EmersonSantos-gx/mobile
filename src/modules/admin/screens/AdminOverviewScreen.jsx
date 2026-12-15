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
  Image,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';

const { width } = Dimensions.get('window');

const ADMIN_TABS = [
  { id: 'overview', label: 'Visão geral', icon: 'grid-outline', route: 'AdminOverview' },
  { id: 'users', label: 'Usuários', icon: 'people-outline', route: 'AdminUsers' },
  { id: 'units', label: 'Unidades', icon: 'storefront-outline', route: 'AdminEstablishments' },
  { id: 'sync', label: 'Sync', icon: 'sync-outline', route: 'AdminSync' },
  { id: 'profile', label: 'Perfil ADM', icon: 'shield-checkmark-outline', route: 'AdminProfile' },
];

export default function AdminOverviewScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    pendingUsers: [],
    activeUsers: [],
    blockedUsers: [],
    establishments: [],
    templates: [],
    inspections: [],
    plans: [],
  });

  const loadOverview = useCallback(async () => {
    try {
      const result = await adminApiService.getDashboardOverview();
      setData(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function onRefresh() {
    setRefreshing(true);
    await loadOverview();
    setRefreshing(false);
  }

  const pendingCount = data.pendingUsers.length;
  const activeEstCount = data.establishments.length;
  const inProgressInspections = data.inspections.filter(
    (i) => i.status === 'IN_PROGRESS'
  ).length;
  const openPlansCount = data.plans.filter(
    (p) => p.status !== 'RESOLVED'
  ).length;

  const SHORTCUTS = [
    {
      id: '02-users',
      number: '02',
      icon: 'people-outline',
      title: 'Usuários e aprovações',
      subtitle:
        pendingCount > 0
          ? `${pendingCount} cadastro(s) aguardando liberação`
          : 'Gerenciar equipe, perfis e bloqueios',
      badge: pendingCount > 0 ? String(pendingCount) : null,
      onPress: () => navigation.navigate('AdminUsers', { user: adminUser }),
    },
    {
      id: '03-establishments',
      number: '03',
      icon: 'storefront-outline',
      title: 'Estabelecimentos',
      subtitle: 'Cadastrar unidades e checklists habilitados',
      badge: null,
      onPress: () =>
        navigation.navigate('AdminEstablishments', { user: adminUser }),
    },
    {
      id: '04-checklists',
      number: '04',
      icon: 'clipboard-outline',
      title: 'Modelos de checklist',
      subtitle: 'Blocos, perguntas, pesos e fotos obrigatórias',
      badge: null,
      onPress: () =>
        navigation.navigate('AdminChecklists', { user: adminUser }),
    },
    {
      id: '05-sync',
      number: '05',
      icon: 'cloud-upload-outline',
      title: 'Sincronização de envios',
      subtitle: 'Monitorar vistorias e solicitar reenvio',
      badge: null,
      onPress: () => navigation.navigate('AdminSync', { user: adminUser }),
    },
    {
      id: '06-reports',
      number: '06',
      icon: 'bar-chart-outline',
      title: 'Relatórios e conformidade',
      subtitle: 'Evolução das unidades e exportação PDF',
      badge: null,
      onPress: () => navigation.navigate('AdminReports', { user: adminUser }),
    },
  ];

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
        {/* Cabeçalho exclusivo ADMIN */}
        <View style={styles.header}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          <View style={styles.headerTopBar}>
            <View style={styles.rolePill}>
              <View style={styles.roleDot} />
              <Text style={styles.rolePillText}>PAINEL ADMINISTRATIVO</Text>
            </View>

            <TouchableOpacity
              style={styles.profileChip}
              onPress={() =>
                navigation.navigate('AdminProfile', { user: adminUser })
              }
              activeOpacity={0.8}
            >
              <Ionicons name="shield-checkmark" size={15} color="#D4B05E" />
              <Text style={styles.profileChipText}>ADM</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.kicker}>01 · VISÃO GERAL</Text>
          <Text style={styles.title}>Olá, {adminUser.name}</Text>
          <Text style={styles.subtitle}>
            Acompanhe cadastros, unidades, checklists e envios da equipe.
          </Text>
        </View>

        <View style={styles.body}>
          {loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color="#1E6B5C" />
              <Text style={styles.loaderText}>Sincronizando indicadores...</Text>
            </View>
          ) : (
            <>
              {/* Grade de 4 KPIs */}
              <View style={styles.kpiGrid}>
                <TouchableOpacity
                  style={[
                    styles.kpiCard,
                    pendingCount > 0 && styles.kpiCardAlert,
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('AdminUsers', {
                      user: adminUser,
                      initialTab: 'PENDING',
                    })
                  }
                >
                  <Text style={styles.kpiLabel}>Cadastros pendentes</Text>
                  <Text style={styles.kpiValue}>
                    {String(pendingCount).padStart(2, '0')}
                  </Text>
                  <Text style={styles.kpiHint}>Aguardando análise</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.kpiCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('AdminEstablishments', {
                      user: adminUser,
                    })
                  }
                >
                  <Text style={styles.kpiLabel}>Estabelecimentos</Text>
                  <Text style={styles.kpiValue}>
                    {String(activeEstCount).padStart(2, '0')}
                  </Text>
                  <Text style={styles.kpiHint}>Unidades ativas</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.kpiCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('AdminSync', { user: adminUser })
                  }
                >
                  <Text style={styles.kpiLabel}>Inspeções abertas</Text>
                  <Text style={styles.kpiValue}>
                    {String(inProgressInspections).padStart(2, '0')}
                  </Text>
                  <Text style={styles.kpiHint}>Em campo agora</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.kpiCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('AdminReports', { user: adminUser })
                  }
                >
                  <Text style={styles.kpiLabel}>Planos pendentes</Text>
                  <Text style={styles.kpiValue}>
                    {String(openPlansCount).padStart(2, '0')}
                  </Text>
                  <Text style={styles.kpiHint}>Ações corretivas</Text>
                </TouchableOpacity>
              </View>

              {/* Fila rápida de aprovação se houver pendentes */}
              {pendingCount > 0 && (
                <View style={styles.pendingSection}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>Fila de aprovação</Text>
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('AdminUsers', {
                          user: adminUser,
                          initialTab: 'PENDING',
                        })
                      }
                    >
                      <Text style={styles.linkText}>Ver todos</Text>
                    </TouchableOpacity>
                  </View>

                  {data.pendingUsers.slice(0, 3).map((candidate) => (
                    <TouchableOpacity
                      key={candidate.id}
                      style={styles.pendingRowCard}
                      activeOpacity={0.8}
                      onPress={() =>
                        navigation.navigate('AdminAnalyzeRegistration', {
                          user: adminUser,
                          candidate,
                        })
                      }
                    >
                      <View style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>
                          {(candidate.name || 'U').slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.pendingInfo}>
                        <Text style={styles.pendingName}>{candidate.name}</Text>
                        <Text style={styles.pendingEmail}>
                          {candidate.email}
                        </Text>
                      </View>
                      <View style={styles.reviewBadge}>
                        <Text style={styles.reviewBadgeText}>Analisar</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Atalhos das áreas administrativas */}
              <Text style={styles.sectionTitle}>Módulos de gestão</Text>

              <View style={styles.menuCard}>
                {SHORTCUTS.map((item, idx) => (
                  <View key={item.id}>
                    <TouchableOpacity
                      style={styles.menuRow}
                      activeOpacity={0.75}
                      onPress={item.onPress}
                    >
                      <View style={styles.menuIconBox}>
                        <Ionicons name={item.icon} size={20} color="#1E6B5C" />
                      </View>

                      <View style={styles.menuTextCol}>
                        <Text style={styles.menuTitle}>{item.title}</Text>
                        <Text style={styles.menuSub}>{item.subtitle}</Text>
                      </View>

                      {item.badge && (
                        <View style={styles.countBadge}>
                          <Text style={styles.countBadgeText}>{item.badge}</Text>
                        </View>
                      )}

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#5E6E73"
                      />
                    </TouchableOpacity>

                    {idx < SHORTCUTS.length - 1 && (
                      <View style={styles.divider} />
                    )}
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Barra inferior exclusiva do Admin */}
      <View style={styles.bottomTabBar}>
        {ADMIN_TABS.map((tab) => {
          const isActive = tab.id === 'overview';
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 52,
    overflow: 'hidden',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -15,
    width: width * 0.45,
    height: 200,
    opacity: 0.18,
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 7,
  },
  roleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#D4B05E',
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 5,
  },
  profileChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FAF8F3',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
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
    marginTop: -30,
  },
  loaderBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  loaderText: {
    fontSize: 13,
    color: '#5E6E73',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 22,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  kpiCardAlert: {
    borderColor: '#D4B05E',
    backgroundColor: '#FFFDF7',
  },
  kpiLabel: {
    fontSize: 12,
    color: '#5E6E73',
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  kpiHint: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E6B5C',
  },
  pendingSection: {
    marginBottom: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 10,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  pendingRowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  pendingInfo: {
    flex: 1,
    paddingRight: 8,
  },
  pendingName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
  },
  pendingEmail: {
    fontSize: 12,
    color: '#6C7D82',
  },
  reviewBadge: {
    backgroundColor: '#FBF3DC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  reviewBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8A6216',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  menuSub: {
    fontSize: 12,
    color: '#6C7D82',
  },
  countBadge: {
    backgroundColor: '#FBF3DC',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginRight: 8,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8A6216',
  },
  divider: {
    height: 1,
    backgroundColor: '#F2EFE7',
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