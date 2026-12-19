import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { plansService } from '../../plans/services/plansService';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import { useEstablishment } from '../../../shared/context/EstablishmentContext';

const { width } = Dimensions.get('window');
const READ_STORAGE_KEY = '@nutrysan:read_notifications';

function toYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDaysFromToday(ymd) {
  if (!ymd) return null;
  const parts = String(ymd).slice(0, 10).split('-');
  if (parts.length !== 3) return null;
  const target = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

function formatDateBr(ymd) {
  if (!ymd) return '';
  const parts = String(ymd).slice(0, 10).split('-');
  if (parts.length !== 3) return ymd;
  const meses = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
  ];
  return `${parts[2]} ${meses[Number(parts[1]) - 1] || parts[1]}`;
}

function getGroupLabel(diff) {
  if (diff === null) return 'Avisos recentes';
  if (diff < 0) return 'Atenção · Pendentes';
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  return 'Próximos dias';
}

export default function NotificationsScreen({ navigation, route }) {
  const { selectedEstablishment } = useEstablishment();

  const establishment =
    (selectedEstablishment?.id && selectedEstablishment) ||
    (route?.params?.establishment?.id && route.params.establishment) || {
      id: null,
      name: 'Todas as unidades',
      conformity: 0,
    };

  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const storedReadRaw = await AsyncStorage.getItem(READ_STORAGE_KEY);
      const storedRead = storedReadRaw ? JSON.parse(storedReadRaw) : [];
      const readSet = new Set(Array.isArray(storedRead) ? storedRead : []);
      setReadIds(Array.from(readSet));

      const [consultRes, plansRes, serverRes] = await Promise.allSettled([
        plansService.listConsultations(),
        plansService.listPendingActions(),
        api.get('/notifications'),
      ]);

      const items = [];
      const todayYmd = toYMD(new Date());

      // 1. Consultorias agendadas (hoje e próximos 7 dias)
      const consultations =
        consultRes.status === 'fulfilled' && Array.isArray(consultRes.value)
          ? consultRes.value
          : [];

      consultations.forEach((c) => {
        const status = String(c?.status || '').toUpperCase();
        if (status === 'CANCELED' || status === 'COMPLETED') return;

        const rawDate = String(c?.date || c?.consultation_date || '').slice(
          0,
          10
        );
        const diff = diffDaysFromToday(rawDate);
        if (diff === null || diff < 0 || diff > 7) return;

        const timeLabel = String(c?.startTime || c?.start_time || '09:00').slice(
          0,
          5
        );
        const unitName =
          c?.establishmentName || c?.establishment_name || 'Unidade';
        const modality =
          String(c?.modality || '').toUpperCase() === 'ONLINE'
            ? 'Online'
            : 'Presencial';
        const id = `consult-${c.id}-${rawDate}`;

        items.push({
          id,
          sortOrder: diff * 100,
          group: getGroupLabel(diff),
          category: 'Agenda · Consultoria',
          categoryType: diff === 0 ? 'warning' : 'success',
          icon: 'calendar-outline',
          time: diff === 0 ? timeLabel : `${formatDateBr(rawDate)} · ${timeLabel}`,
          unread: !readSet.has(id),
          title: c?.title || 'Consultoria agendada',
          description: `${unitName} · ${modality}${
            c?.reminder ? ` · Lembrete: ${c.reminder}` : ''
          }`,
          actionLabel: 'Abrir agenda',
          targetRoute: 'PlansSchedule',
        });
      });

      // 2. Ações pendentes (atrasadas, vencendo hoje ou nos próximos 3 dias)
      const plans =
        plansRes.status === 'fulfilled' && Array.isArray(plansRes.value)
          ? plansRes.value
          : [];

      plans.forEach((p) => {
        const status = String(p?.status || '').toUpperCase();
        if (
          status === 'RESOLVED' ||
          status === 'COMPLETED' ||
          status === 'DONE'
        ) {
          return;
        }

        const rawDate = String(
          p?.due_date || p?.dueDate || p?.deadline || ''
        ).slice(0, 10);
        const diff = diffDaysFromToday(rawDate);
        if (diff !== null && diff > 3) return;

        const id = `plan-${p.id}-${rawDate || todayYmd}`;
        const deadlineText =
          diff === null
            ? 'Sem prazo'
            : diff < 0
            ? `Vencida (${formatDateBr(rawDate)})`
            : diff === 0
            ? 'Vence hoje'
            : `Vence em ${formatDateBr(rawDate)}`;

        items.push({
          id,
          sortOrder: diff === null ? 500 : diff * 100 + 10,
          group: getGroupLabel(diff),
          category: 'Plano de ação',
          categoryType: diff !== null && diff <= 0 ? 'warning' : 'neutral',
          icon: 'time-outline',
          time: deadlineText,
          unread: !readSet.has(id),
          title: p?.title || 'Ação pendente',
          description:
            p?.description ||
            p?.sector ||
            'Confira esta medida prevista no plano sanitário.',
          actionLabel: 'Ver pendências',
          targetRoute: 'PendingActions',
        });
      });

      // 3. Notificações vindas do servidor (se houver rota /notifications)
      const serverData =
        serverRes.status === 'fulfilled' ? serverRes.value?.data : null;
      const serverList = Array.isArray(serverData)
        ? serverData
        : Array.isArray(serverData?.notifications)
        ? serverData.notifications
        : [];

      serverList.forEach((n) => {
        const id = `srv-${n.id}`;
        items.push({
          id,
          sortOrder: 900,
          group: 'Avisos do sistema',
          category: n?.category || 'Nutrysan',
          categoryType: 'neutral',
          icon: 'notifications-outline',
          time: n?.created_at ? formatDateBr(n.created_at) : 'Recente',
          unread: !n?.is_read && !readSet.has(id),
          title: n?.title || 'Atualização',
          description: n?.message || n?.body || '',
          actionLabel: 'Visualizar',
          targetRoute: 'Inspections',
        });
      });

      items.sort((a, b) => a.sortOrder - b.sortOrder);
      setNotifications(items);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications(false);
    }, [loadNotifications])
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const filteredNotifications = useMemo(
    () =>
      filter === 'unread'
        ? notifications.filter((item) => item.unread)
        : notifications,
    [filter, notifications]
  );

  const groupedSections = useMemo(() => {
    return filteredNotifications.reduce((acc, item) => {
      const existing = acc.find((section) => section.title === item.group);
      if (existing) {
        existing.items.push(item);
      } else {
        acc.push({ title: item.group, items: [item] });
      }
      return acc;
    }, []);
  }, [filteredNotifications]);

  async function persistReadIds(nextIds) {
    setReadIds(nextIds);
    try {
      await AsyncStorage.setItem(READ_STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // ignora erro de cache local
    }
  }

  async function handleMarkAllAsRead() {
    const allIds = Array.from(
      new Set([...readIds, ...notifications.map((n) => n.id)])
    );
    await persistReadIds(allIds);
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
  }

  async function handleOpenNotification(item) {
    if (item.unread) {
      const nextIds = Array.from(new Set([...readIds, item.id]));
      await persistReadIds(nextIds);
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
      );
    }

    if (item.targetRoute) {
      navigation.navigate(item.targetRoute, { establishment });
    }
  }

  function getCategoryColors(type) {
    if (type === 'warning') {
      return { bg: '#F3E9D2', icon: '#7A561E', text: '#7A561E' };
    }
    if (type === 'success') {
      return { bg: '#E6F4EE', icon: '#1E6B5C', text: '#1E6B5C' };
    }
    return { bg: '#ECEFEF', icon: '#4F6066', text: '#4F6066' };
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNotifications(true)}
            tintColor="#1E6B5C"
            colors={['#1E6B5C']}
          />
        }
      >
        {/* Cabeçalho escuro */}
        <View style={styles.headerBackground}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Notificações</Text>
          <Text style={styles.subtitle}>
            Agenda e pendências · {establishment.name}
          </Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[
                styles.filterTab,
                filter === 'all' && styles.filterTabActive,
              ]}
              onPress={() => setFilter('all')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'all' && styles.filterTextActive,
                ]}
              >
                Todas ({notifications.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterTab,
                filter === 'unread' && styles.filterTabActive,
              ]}
              onPress={() => setFilter('unread')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'unread' && styles.filterTextActive,
                ]}
              >
                Não lidas ({unreadCount})
              </Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#1E6B5C" />
              <Text style={styles.loadingText}>
                Verificando agenda e pendências...
              </Text>
            </View>
          ) : groupedSections.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="checkmark-circle-outline"
                size={44}
                color="#1E6B5C"
              />
              <Text style={styles.emptyTitle}>Tudo em dia!</Text>
              <Text style={styles.emptySubtitle}>
                {filter === 'unread'
                  ? 'Você não possui notificações não lidas no momento.'
                  : 'Nenhuma consultoria próxima ou pendência urgente encontrada.'}
              </Text>
            </View>
          ) : (
            groupedSections.map((section, sectionIndex) => (
              <View key={section.title} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>

                  {sectionIndex === 0 && unreadCount > 0 && (
                    <TouchableOpacity
                      onPress={handleMarkAllAsRead}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.markAllText}>
                        Marcar todas como lidas
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {section.items.map((item) => {
                  const colors = getCategoryColors(item.categoryType);

                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.card}
                      activeOpacity={0.85}
                      onPress={() => handleOpenNotification(item)}
                    >
                      <View style={styles.cardTopRow}>
                        <View style={styles.categoryRow}>
                          <View
                            style={[
                              styles.iconBox,
                              { backgroundColor: colors.bg },
                            ]}
                          >
                            <Ionicons
                              name={item.icon}
                              size={18}
                              color={colors.icon}
                            />
                          </View>
                          <Text
                            style={[
                              styles.categoryLabel,
                              { color: colors.text },
                            ]}
                          >
                            {item.category}
                          </Text>
                        </View>

                        <View style={styles.timeRow}>
                          <Text style={styles.timeText}>{item.time}</Text>
                          {item.unread && <View style={styles.unreadDot} />}
                        </View>
                      </View>

                      <Text style={styles.cardTitle}>{item.title}</Text>
                      {Boolean(item.description) && (
                        <Text style={styles.cardDescription}>
                          {item.description}
                        </Text>
                      )}

                      <View style={styles.cardActionRow}>
                        <Text style={styles.cardActionText}>
                          {item.actionLabel}
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={18}
                          color="#1E6B5C"
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Home"
        establishment={establishment}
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
  headerBackground: {
    backgroundColor: '#0B343E',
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
    opacity: 0.2,
  },
  headerLogo: {
    width: 155,
    height: 44,
    marginBottom: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#FAF8F3',
    fontWeight: '500',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -28,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 5,
    marginBottom: 24,
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  filterTab: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: '#0B343E',
  },
  filterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  filterTextActive: {
    color: '#FAF8F3',
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#5E6E73',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  markAllText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 13,
    color: '#6C7D82',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#1E6B5C',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardActionText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    marginTop: 12,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6C7D82',
    textAlign: 'center',
  },
});