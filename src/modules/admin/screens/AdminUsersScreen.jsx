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

const STATUS_TABS = [
  { key: 'PENDING', label: 'Pendentes' },
  { key: 'ACTIVE', label: 'Ativos' },
  { key: 'REJECTED', label: 'Rejeitados' },
  { key: 'BLOCKED', label: 'Bloqueados' },
];

const ROLE_LABELS = {
  ADMIN: 'Administrador',
  CONSULTANT: 'Consultora',
  CLIENT_MANAGER: 'Gestor do cliente',
  CLIENT_STAFF: 'Equipe do cliente',
};

const ADMIN_TABS = [
  { id: 'overview', label: 'Visão geral', icon: 'grid-outline', route: 'AdminOverview' },
  { id: 'users', label: 'Usuários', icon: 'people-outline', route: 'AdminUsers' },
  { id: 'units', label: 'Unidades', icon: 'storefront-outline', route: 'AdminEstablishments' },
  { id: 'sync', label: 'Sync', icon: 'sync-outline', route: 'AdminSync' },
  { id: 'profile', label: 'Perfil ADM', icon: 'shield-checkmark-outline', route: 'AdminProfile' },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function AdminUsersScreen({ navigation, route }) {
  const adminUser = route?.params?.user || { name: 'Administrador', role: 'ADMIN' };
  const initialTab = route?.params?.initialTab || 'PENDING';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = useCallback(async (statusToLoad = activeTab) => {
    try {
      setLoading(true);
      const list = await adminApiService.listUsers(statusToLoad);
      setUsers(list);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadUsers(activeTab);
  }, [activeTab, loadUsers]);

  async function onRefresh() {
    setRefreshing(true);
    await loadUsers(activeTab);
    setRefreshing(false);
  }

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      (ROLE_LABELS[u.role] || '').toLowerCase().includes(q)
    );
  });

  function handleOpenUser(item) {
    if (item.status === 'PENDING') {
      navigation.navigate('AdminAnalyzeRegistration', {
        user: adminUser,
        candidate: item,
      });
    } else {
      navigation.navigate('AdminManageAccess', {
        user: adminUser,
        targetUser: item,
      });
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backRow}
          onPress={() => navigation.navigate('AdminOverview', { user: adminUser })}
        >
          <Ionicons name="chevron-back" size={18} color="#D4B05E" />
          <Text style={styles.backText}>Visão geral</Text>
        </TouchableOpacity>

        <Text style={styles.kicker}>02 · USUÁRIOS E EQUIPE</Text>
        <Text style={styles.title}>Usuários e aprovações</Text>
        <Text style={styles.subtitle}>
          Analise novos cadastros, defina perfis e gerencie acessos por unidade.
        </Text>
      </View>

      {/* Abas de status */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {STATUS_TABS.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabPill, isSelected && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    isSelected && styles.tabPillTextActive,
                  ]}
                >
                  {tab.label}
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
            placeholder="Buscar por nome, e-mail ou perfil..."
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

      {/* Lista de usuários */}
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
            <Text style={styles.emptyText}>Carregando fila de usuários...</Text>
          </View>
        ) : filteredUsers.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={28} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhum usuário encontrado</Text>
            <Text style={styles.emptyText}>
              Não há registros nesta categoria no momento.
            </Text>
          </View>
        ) : (
          filteredUsers.map((item) => {
            const isPending = item.status === 'PENDING';
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.userCard}
                activeOpacity={0.8}
                onPress={() => handleOpenUser(item)}
              >
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {getInitials(item.name || 'U')}
                  </Text>
                </View>

                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userEmail}>{item.email}</Text>
                  <View style={styles.metaRow}>
                    <View style={styles.roleBadge}>
                      <Text style={styles.roleBadgeText}>
                        {ROLE_LABELS[item.role] || item.role}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.rightCol}>
                  <View
                    style={[
                      styles.actionChip,
                      isPending ? styles.actionChipPending : styles.actionChipManage,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionChipText,
                        isPending
                          ? styles.actionChipTextPending
                          : styles.actionChipTextManage,
                      ]}
                    >
                      {isPending ? 'Analisar' : 'Gerenciar'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#6C7D82" />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Barra inferior exclusiva Admin */}
      <View style={styles.bottomTabBar}>
        {ADMIN_TABS.map((tab) => {
          const isActive = tab.id === 'users';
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
    paddingBottom: 24,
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
    fontSize: 13,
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
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  userInfo: {
    flex: 1,
    paddingRight: 8,
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#6C7D82',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleBadge: {
    backgroundColor: '#F4F3ED',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4F6066',
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  actionChipPending: {
    backgroundColor: '#FBF3DC',
  },
  actionChipManage: {
    backgroundColor: '#E7F3EE',
  },
  actionChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionChipTextPending: {
    color: '#8A6216',
  },
  actionChipTextManage: {
    color: '#1E6B5C',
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