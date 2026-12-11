import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  Animated,
  Easing,
  Pressable,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const INITIAL_NOTIFICATIONS = [
  {
    id: '1',
    group: 'Hoje, 5 dez',
    category: 'Plano de ação',
    categoryType: 'warning',
    icon: 'time-outline',
    time: '09h00',
    unread: true,
    title: '2 ações vencem hoje',
    description: 'Confira as medidas previstas para a unidade.',
    actionLabel: 'Abrir plano de ação',
  },
  {
    id: '2',
    group: 'Hoje, 5 dez',
    category: 'Inspeção',
    categoryType: 'success',
    icon: 'clipboard-outline',
    time: '08h40',
    unread: true,
    title: 'Inspeção em andamento',
    description: 'Boas práticas de manipulação · 18 de 30 itens',
    actionLabel: 'Continuar inspeção',
  },
  {
    id: '3',
    group: 'Ontem, 4 dez',
    category: 'Documento',
    categoryType: 'neutral',
    icon: 'document-text-outline',
    time: '16h20',
    unread: false,
    title: 'Relatório disponível',
    description: 'Consulte o resultado da inspeção de 4 de dezembro.',
    actionLabel: 'Ver relatório',
  },
];

export default function NotificationsScreen({ navigation, route }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  // Animação da janela descendo do topo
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

  function handleCloseDrawer() {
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

  function handleMarkAllAsRead() {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
  }

  function handleOpenNotification(item) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    Alert.alert(item.category, `${item.actionLabel} em breve.`);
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

      {/* Fundo escurecido clicável para recolher a janela */}
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
      >
        <Pressable style={styles.flex} onPress={handleCloseDrawer} />
      </Animated.View>

      {/* Janela que desce do topo */}
      <Animated.View
        style={[
          styles.drawerSheet,
          { transform: [{ translateY: slideY }] },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho escuro */}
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

              {/* Botão recolher/fechar janela */}
              <TouchableOpacity
                style={styles.closePill}
                onPress={handleCloseDrawer}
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

          {/* Corpo principal */}
          <View style={styles.body}>
            {/* Filtro segmentado */}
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

            {/* Lista de notificações */}
            {groupedSections.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={42}
                  color="#1E6B5C"
                />
                <Text style={styles.emptyTitle}>Tudo em dia!</Text>
                <Text style={styles.emptySubtitle}>
                  Você não possui notificações não lidas no momento.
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

        {/* Puxador inferior clicável para subir a janela e voltar */}
        <TouchableOpacity
          style={styles.pullUpFooter}
          onPress={handleCloseDrawer}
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
    backgroundColor: 'transparent',
  },
  flex: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 52, 62, 0.55)',
  },
  drawerSheet: {
    maxHeight: '88%',
    backgroundColor: '#FAF8F3',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 14,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 48,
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
    width: 145,
    height: 40,
  },
  closePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 176, 94, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  closePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAF8F3',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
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
    marginBottom: 20,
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
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  filterTextActive: {
    color: '#FAF8F3',
  },
  section: {
    marginBottom: 16,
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
    fontSize: 12,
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
    marginBottom: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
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
    fontSize: 12,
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
    fontSize: 13,
    color: '#5E6E73',
    lineHeight: 19,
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
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginTop: 10,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
  pullUpFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: '#F3EFE6',
    borderTopWidth: 1,
    borderTopColor: '#E5E0D5',
    gap: 4,
  },
  pullHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#B8C2C4',
  },
  pullUpText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5E6E73',
  },
});