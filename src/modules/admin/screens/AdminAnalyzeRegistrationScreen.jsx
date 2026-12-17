import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

const ROLE_OPTIONS = [
  {
    value: 'CONSULTANT',
    label: 'Consultora',
    description: 'Realiza inspeções, planos de ação e relatórios em campo.',
  },
  {
    value: 'CLIENT_MANAGER',
    label: 'Gestor do cliente',
    description: 'Acompanha indicadores, documentos e planos da unidade.',
  },
  {
    value: 'CLIENT_STAFF',
    label: 'Equipe do cliente',
    description: 'Visualiza pendências e executa ações corretivas.',
  },
  {
    value: 'ADMIN',
    label: 'Administrador',
    description: 'Acesso completo ao painel administrativo.',
  },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function AdminAnalyzeRegistrationScreen({ navigation, route }) {
  const adminUser = route?.params?.user || { name: 'Administrador', role: 'ADMIN' };
  const candidate = route?.params?.candidate || {};

  const [selectedRole, setSelectedRole] = useState(
    candidate.role || 'CONSULTANT'
  );
  const [establishments, setEstablishments] = useState([]);
  const [selectedEstIds, setSelectedEstIds] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadEstablishments() {
      try {
        const list = await adminApiService.listEstablishments();
        if (mounted) setEstablishments(list);
      } catch {
        if (mounted) setEstablishments([]);
      } finally {
        if (mounted) setLoadingUnits(false);
      }
    }

    loadEstablishments();
    return () => {
      mounted = false;
    };
  }, []);

  function toggleEstablishment(estId) {
    setSelectedEstIds((prev) =>
      prev.includes(estId)
        ? prev.filter((id) => id !== estId)
        : [...prev, estId]
    );
  }

  async function handleApprove() {
    if (!candidate.id) return;

    if (selectedRole !== 'ADMIN' && selectedEstIds.length === 0) {
      Alert.alert(
        'Vincular unidade',
        'Selecione pelo menos um estabelecimento para liberar o acesso.'
      );
      return;
    }

    try {
      setSaving(true);
      await adminApiService.updateUserStatusAndRole(candidate.id, {
        status: 'ACTIVE',
        role: selectedRole,
      });

      const canInspect =
        selectedRole === 'CONSULTANT' || selectedRole === 'ADMIN' ? 1 : 0;

      for (const estId of selectedEstIds) {
        await adminApiService.linkUserEstablishment(candidate.id, {
          establishment_id: estId,
          can_inspect: canInspect,
          can_manage_plans: 1,
        });
      }

      Alert.alert(
        'Cadastro aprovado',
        `${candidate.name} agora está ativo e sincronizado no app.`,
        [
          {
            text: 'Concluir',
            onPress: () =>
              navigation.navigate('AdminUsers', {
                user: adminUser,
                initialTab: 'ACTIVE',
              }),
          },
        ]
      );
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        'Não foi possível aprovar este cadastro agora.';
      Alert.alert('Erro', msg);
    } finally {
      setSaving(false);
    }
  }

  function handleReject() {
    if (!candidate.id) return;

    Alert.alert(
      'Recusar cadastro',
      `Deseja recusar a solicitação de ${candidate.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Recusar',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              await adminApiService.updateUserStatusAndRole(candidate.id, {
                status: 'REJECTED',
                role: selectedRole,
              });
              navigation.navigate('AdminUsers', {
                user: adminUser,
                initialTab: 'REJECTED',
              });
            } catch {
              Alert.alert('Erro', 'Não foi possível recusar o cadastro.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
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
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Usuários</Text>
          </TouchableOpacity>

          <Text style={styles.kicker}>07 · ANALISAR CADASTRO</Text>
          <Text style={styles.title}>Revisar solicitação</Text>
          <Text style={styles.subtitle}>
            Defina o perfil de acesso e vincule as unidades permitidas.
          </Text>
        </View>

        <View style={styles.body}>
          {/* Cartão do solicitante */}
          <View style={styles.candidateCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {getInitials(candidate.name || 'U')}
              </Text>
            </View>
            <View style={styles.candidateInfo}>
              <Text style={styles.candidateName}>{candidate.name}</Text>
              <Text style={styles.candidateEmail}>{candidate.email}</Text>
              {candidate.phone ? (
                <Text style={styles.candidatePhone}>{candidate.phone}</Text>
              ) : null}
            </View>
            <View style={styles.pendingPill}>
              <Text style={styles.pendingPillText}>Pendente</Text>
            </View>
          </View>

          {/* Seletor de Perfil */}
          <Text style={styles.sectionTitle}>1. Perfil de acesso</Text>

          <View style={styles.card}>
            {ROLE_OPTIONS.map((roleOpt, idx) => {
              const isSelected = selectedRole === roleOpt.value;
              return (
                <View key={roleOpt.value}>
                  <TouchableOpacity
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setSelectedRole(roleOpt.value)}
                  >
                    <View
                      style={[
                        styles.radioOuter,
                        isSelected && styles.radioOuterActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>

                    <View style={styles.optionTextCol}>
                      <Text style={styles.optionTitle}>{roleOpt.label}</Text>
                      <Text style={styles.optionDesc}>
                        {roleOpt.description}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {idx < ROLE_OPTIONS.length - 1 && (
                    <View style={styles.divider} />
                  )}
                </View>
              );
            })}
          </View>

          {/* Vínculo com estabelecimentos */}
          <Text style={styles.sectionTitle}>2. Vincular estabelecimentos</Text>

          <View style={styles.card}>
            {loadingUnits ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color="#1E6B5C" />
                <Text style={styles.loaderText}>Carregando unidades...</Text>
              </View>
            ) : establishments.length === 0 ? (
              <Text style={styles.emptyUnitsText}>
                Nenhum estabelecimento cadastrado ainda.
              </Text>
            ) : (
              establishments.map((est, idx) => {
                const checked = selectedEstIds.includes(est.id);
                return (
                  <View key={est.id}>
                    <TouchableOpacity
                      style={styles.unitRow}
                      activeOpacity={0.75}
                      onPress={() => toggleEstablishment(est.id)}
                    >
                      <Ionicons
                        name={checked ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={checked ? '#1E6B5C' : '#8A999E'}
                      />
                      <View style={styles.unitTextCol}>
                        <Text style={styles.unitName}>{est.trade_name}</Text>
                        <Text style={styles.unitSub}>
                          {est.segment || 'Unidade'}{' '}
                          {est.city ? `· ${est.city}/${est.uf || ''}` : ''}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {idx < establishments.length - 1 && (
                      <View style={styles.divider} />
                    )}
                  </View>
                );
              })
            )}
          </View>

          {/* Botões de decisão */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.rejectBtn}
              disabled={saving}
              onPress={handleReject}
              activeOpacity={0.8}
            >
              <Ionicons name="close-circle-outline" size={18} color="#9B2C2C" />
              <Text style={styles.rejectBtnText}>Recusar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.approveBtn}
              disabled={saving}
              onPress={handleApprove}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FAF8F3" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color="#FAF8F3"
                  />
                  <Text style={styles.approveBtnText}>Aprovar e liberar</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminUsers"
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 28,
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
  body: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  candidateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  candidateInfo: {
    flex: 1,
    paddingRight: 8,
  },
  candidateName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  candidateEmail: {
    fontSize: 12,
    color: '#6C7D82',
  },
  candidatePhone: {
    fontSize: 12,
    color: '#4F6066',
    marginTop: 2,
  },
  pendingPill: {
    backgroundColor: '#FBF3DC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pendingPillText: {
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 10,
    gap: 12,
  },
  optionRowSelected: {
    backgroundColor: '#F3F8F5',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#9BA9AE',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioOuterActive: {
    borderColor: '#1E6B5C',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1E6B5C',
  },
  optionTextCol: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: 12,
    color: '#6C7D82',
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2EFE7',
  },
  loaderBox: {
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  loaderText: {
    fontSize: 12,
    color: '#6C7D82',
  },
  emptyUnitsText: {
    padding: 16,
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    gap: 12,
  },
  unitTextCol: {
    flex: 1,
  },
  unitName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
  },
  unitSub: {
    fontSize: 12,
    color: '#6C7D82',
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  rejectBtn: {
    flex: 0.42,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5C7C7',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rejectBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9B2C2C',
  },
  approveBtn: {
    flex: 0.58,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#1E6B5C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  approveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF8F3',
  },
});