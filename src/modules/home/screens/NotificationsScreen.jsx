import React, { useState } from 'react';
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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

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

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function NotificationsScreen({ navigation }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState('home');

  const unreadCount = notifications.filter((item) => item.unread).length;

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((item) => item.unread)
      : notifications;

  // Agrupa notificações por data mantendo a ordem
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
    // Marca a notificação clicada como lida
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    Alert.alert(item.category, `${item.actionLabel} em breve.`);
  }

  function getCategoryColors(type) {
    if (type === 'warning') {
      return {
        bg: '#F3E9D2',
        icon: '#7A561E',
        text: '#7A561E',
      };
    }
    if (type === 'success') {
      return {
        bg: '#E6F4EE',
        icon: '#1E6B5C',
        text: '#1E6B5C',
      };
    }
    return {
      bg: '#ECEFEF',
      icon: '#4F6066',
      text: '#4F6066',
    };
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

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

          {/* Logótipo horizontal */}
          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          {/* Botão Voltar (Início) */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Início</Text>
          </TouchableOpacity>

          {/* Título e Estabelecimento */}
          <Text style={styles.title}>Notificações</Text>
          <Text style={styles.subtitle}>Estabelecimento · Dev &amp; Code</Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Filtro segmentado (sobreposto ao cabeçalho) */}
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

          {/* Lista de notificações agrupadas por data */}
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
                      {/* Topo do cartão: ícone + categoria | horário + ponto */}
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

                      {/* Título e descrição */}
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardDescription}>
                        {item.description}
                      </Text>

                      {/* Link de ação */}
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

      {/* Barra de navegação inferior */}
      <View style={styles.bottomTabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => {
                setActiveTab(tab.id);
                if (tab.id === 'home') {
                  navigation.navigate('Home');
                }
              }}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.tabIconWrapper,
                  isActive && styles.tabIconWrapperActive,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={21}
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
    fontSize: 11,
    color: '#5E6E73',
  },
  tabLabelActive: {
    color: '#0B343E',
    fontWeight: 'bold',
  },
});