import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';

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

export default function AdminProfileScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    email: 'admin@nutrysan.com.br',
    role: 'ADMIN',
  };

  const [notifyNewRegistrations, setNotifyNewRegistrations] = useState(true);
  const [requirePhotoDefault, setRequirePhotoDefault] = useState(true);
  const [autoSyncReports, setAutoSyncReports] = useState(true);

  function handleLogout() {
    Alert.alert('Encerrar sessão', 'Deseja sair da conta administrativa?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove(['@nutrysan:token', '@nutrysan:user']);
            delete api.defaults.headers.common.Authorization;
          } catch {
            // ignora erro de limpeza local
          }
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.kicker}>12 · PERFIL ADM</Text>
          <Text style={styles.title}>Conta e configurações</Text>
          <Text style={styles.subtitle}>
            Gerencie sua conta de administrador, segurança e preferências da
            operação.
          </Text>
        </View>

        <View style={styles.body}>
          {/* Cartão de Identidade ADM */}
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {getInitials(adminUser.name || 'AD')}
              </Text>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{adminUser.name}</Text>
              <Text style={styles.profileEmail}>{adminUser.email}</Text>
              <View style={styles.roleBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#8A6216" />
                <Text style={styles.roleBadgeText}>
                  Administrador · Acesso total
                </Text>
              </View>
            </View>
          </View>

          {/* Alternar entre Painel Admin e Modo Consultoria */}
          <Text style={styles.sectionTitle}>Modo de operação</Text>
          <TouchableOpacity
            style={styles.switchModeCard}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Home', { user: adminUser })}
          >
            <View style={styles.switchIconBox}>
              <Ionicons
                name="swap-horizontal-outline"
                size={20}
                color="#1E6B5C"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchModeTitle}>
                Alternar para modo consultoria
              </Text>
              <Text style={styles.switchModeSub}>
                Visualizar o aplicativo padrão utilizado em campo
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#0B343E" />
          </TouchableOpacity>

          {/* Preferências do sistema */}
          <Text style={styles.sectionTitle}>Regras e notificações</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>
                  Alertar novos cadastros
                </Text>
                <Text style={styles.settingSub}>
                  Destacar solicitações pendentes na tela inicial do ADM
                </Text>
              </View>
              <Switch
                value={notifyNewRegistrations}
                onValueChange={setNotifyNewRegistrations}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={notifyNewRegistrations ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>
                  Foto obrigatória por padrão
                </Text>
                <Text style={styles.settingSub}>
                  Sugerir evidência fotográfica ao criar novas perguntas
                </Text>
              </View>
              <Switch
                value={requirePhotoDefault}
                onValueChange={setRequirePhotoDefault}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={requirePhotoDefault ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>
                  Sincronização automática
                </Text>
                <Text style={styles.settingSub}>
                  Atualizar indicadores ao abrir o aplicativo
                </Text>
              </View>
              <Switch
                value={autoSyncReports}
                onValueChange={setAutoSyncReports}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={autoSyncReports ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>
          </View>

          {/* Segurança e acesso */}
          <Text style={styles.sectionTitle}>Segurança e servidor</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() =>
              navigation.navigate('SecurityAccount', { user: adminUser })
                }
            >
              <Ionicons name="key-outline" size={20} color="#1E6B5C" />
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Alterar senha</Text>
                <Text style={styles.menuSub}>
                  Atualizar credencial de acesso administrativo
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6C7D82" />
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.menuRow}>
              <Ionicons name="server-outline" size={20} color="#1E6B5C" />
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Servidor conectado</Text>
                <Text style={styles.menuSub} numberOfLines={1}>
                  {api.defaults.baseURL || 'https://nutrysanconsultoria.space/api'}
                </Text>
              </View>
            </View>
          </View>

          {/* Sair da conta */}
          <TouchableOpacity
            style={styles.logoutBtn}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={19} color="#9B2C2C" />
            <Text style={styles.logoutBtnText}>Sair da conta ADM</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra inferior exclusiva Admin */}
      <View style={styles.bottomTabBar}>
        {ADMIN_TABS.map((tab) => {
          const isActive = tab.id === 'profile';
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
    paddingBottom: 34,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 32,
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
  body: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#D4B05E',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 12,
    color: '#6C7D82',
    marginBottom: 7,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FBF3DC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 5,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8A6216',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 10,
  },
  switchModeCard: {
    backgroundColor: '#EFECE3',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  switchIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchModeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  switchModeSub: {
    fontSize: 12,
    color: '#5E6E73',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 12,
  },
  settingTextCol: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  settingSub: {
    fontSize: 12,
    color: '#6C7D82',
    lineHeight: 17,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  menuSub: {
    fontSize: 12,
    color: '#6C7D82',
  },
  divider: {
    height: 1,
    backgroundColor: '#F2EFE7',
  },
  logoutBtn: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5C7C7',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9B2C2C',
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