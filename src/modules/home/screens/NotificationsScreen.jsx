import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Animated,
  Easing,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../../services/api';

const { width, height } = Dimensions.get('window');

function formatDateGroup(dateStr) {
  if (!dateStr) return 'Recentes';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recentes';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const day = date.getDate();
  const month = date.toLocaleDateString('pt-BR', { month: 'short' });
  if (isToday) return `Hoje, ${day} ${month}`;
  if (isYesterday) return `Ontem, ${day} ${month}`;
  return `${day} ${month}`;
}

function formatHour(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return `${String(date.getHours()).padStart(2, '0')}h${String(
    date.getMinutes()
  ).padStart(2, '0')}`;
}

function mapNotificationFromApi(raw) {
  const category = raw.category || 'Aviso';
  const categoryType =
    raw.category_type ||
    (category.toLowerCase().includes('inspe')
      ? 'warning'
      : category.toLowerCase().includes('plano')
      ? 'warning'
      : 'success');

  const icon =
    categoryType === 'warning'
      ? 'alert-circle-outline'
      : category.toLowerCase().includes('inspe')
      ? 'clipboard-outline'
      : 'notifications-outline';

  return {
    id: String(raw.id),
    establishment_id: raw.establishment_id,
    group: formatDateGroup(raw.created_at),
    category,
    categoryType,
    icon,
    time: formatHour(raw.created_at),
    unread: Number(raw.is_read) === 0,
    title: raw.title || 'Notificação',
    description: raw.description || '',
    actionLabel: raw.action_label || 'Abrir detalhes',
  };
}

export default function NotificationsScreen({ navigation, route }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const establishment = route?.params?.establishment || {
    id: null,
    name: 'Todas as unidades',
    conformity: 0,
  };

  const slideY = useRef(new Animated.Value(-height)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(slideY, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [backdropOpacity, slideY]);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/notifications');
      const list = Array.isArray(data) ? data.map(mapNotificationFromApi) : [];
      setNotifications(list);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  function handleCloseDrawer(callbackAfterClose) {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideY, {
        toValue: -height,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.goBack();
      if (typeof callbackAfterClose === 'function') {
        callbackAfterClose();
      }
    });
  }

  const unreadCount = notifications.filter((item) => item.unread).length;

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((item) => item.unread)
      : notifications;

  const groupedSections = filteredNotifications.reduce((acc, item) => {
    const existing = acc.find((section) => section.title === item.group);
    if (existing) {
      existing.items.push(item);
    } else {
      acc.push({ title: item.group, items: [item] });
    }
    return acc;
  }, []);

  async function handleMarkAllAsRead() {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
    try {
      await api.patch('/notifications/read-all');
    } catch {
      // mantém estado local atualizado
    }
  }

  async function handleOpenNotification(item) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );

    try {
      await api.patch(`/notifications/${item.id}/read`);
    } catch {
      // segue navegação normalmente
    }

    const cat = (item.category || '').toLowerCase();
    handleCloseDrawer(() => {
      if (cat.includes('plano')) {
        navigation.navigate('PendingActions', { establishment });
      } else if (cat.includes('inspe')) {
        navigation.navigate('InspectionPreparation', { establishment });
      } else if (cat.includes('doc')) {
        navigation.navigate('Documents', { establishment });
      }
    });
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
    <View style={styles.overlayRoot}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable style={styles.flex} onPress={() => handleCloseDrawer()} />
      </Animated.View>

      <Animated.View
        style={[styles.drawerSheet, { transform: [{ translateY: slideY }] }]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBackground}>
            <Image
              source={require('../../../../assets/Gravura_2.png')}
              style={styles.topGraphic}
              resizeMode="contain"
            />

            <View style={styles.topHeaderRow}>
              <Image
                source={require('../../../../assets/Nutrysanicon.png')}
                style={styles.headerLogo}
                resizeMode="contain"
              />

              <TouchableOpacity
                style={styles.closePill}
                onPress={() => handleCloseDrawer()}
                activeOpacity={0.75}
              >
                <Ionicons name="chevron-up" size={18} color="#D4B05E" />
                <Text style={styles.closePillText}>Fechar</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.title}>Notificações</Text>
            <Text style={styles.subtitle}>
              Estabelecimento · {establishment.name}
            </Text>
          </View>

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
              <ActivityIndicator
                size="small"
                color="#1E6B5C"
                style={{ marginVertical: 32 }}
              />
            ) : groupedSections.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={42}
                  color="#1E6B5C"
                />
                <Text style={styles.emptyTitle}>Tudo em dia!</Text>
                <Text style={styles.emptySubtitle}>
                  Você não possui notificações no momento.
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
                        <Text style={styles.cardDescription}>
                          {item.description}
                        </Text>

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

        <TouchableOpacity
          style={styles.pullUpFooter}
          onPress={() => handleCloseDrawer()}
          activeOpacity={0.8}
        >
          <View style={styles.pullHandle} />
          <Text style={styles.pullUpText}>Toque para voltar</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({
  overlayRoot: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  flex: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 52, 62, 0.55)',
  },
  drawerSheet: {
    height: height * 0.88,
    backgroundColor: '#FAF8F3',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 14,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 50,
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
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerLogo: {
    width: 150,
    height: 42,
  },
  closePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  closePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FAF8F3',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -26,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 5,
    marginBottom: 22,
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  filterTab: {
    flex: 1,
    height: 42,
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
  section: {
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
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
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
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
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 20,
    marginBottom: 14,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardActionText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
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
  pullUpFooter: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECECE6',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pullHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C9D2D5',
  },
  pullUpText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
});