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
  Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';

const ROLE_OPTIONS = [
  {
    value: 'CONSULTANT',
    label: 'Consultora',
    description: 'Realiza vistorias, sobe evidências e gera planos de ação.',
  },
  {
    value: 'CLIENT_MANAGER',
    label: 'Gestor do cliente',
    description: 'Acompanha conformidade, documentos e planos da unidade.',
  },
  {
    value: 'CLIENT_STAFF',
    label: 'Equipe do cliente',
    description: 'Executa ações corretivas atribuídas à unidade.',
  },
  {
    value: 'ADMIN',
    label: 'Administrador',
    description: 'Acesso total ao painel administrativo.',
  },
];

const STATUS_META = {
  ACTIVE: { label: 'Ativo', bg: '#E7F3EE', text: '#1E6B5C' },
  BLOCKED: { label: 'Bloqueado', bg: '#FDECEC', text: '#9B2C2C' },
  REJECTED: { label: 'Rejeitado', bg: '#F4EFE6', text: '#7A5B2E' },
  PENDING: { label: 'Pendente', bg: '#FBF3DC', text: '#8A6216' },
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function AdminManageAccessScreen({ navigation, route }) {
  const adminUser = route?.params?.user || { name: 'Administrador', role: 'ADMIN' };
  const targetUser = route?.params?.targetUser || {};

  const [role, setRole] = useState(targetUser.role || 'CLIENT_MANAGER');
  const [status, setStatus] = useState(targetUser.status || 'ACTIVE');
  const [canInspect, setCanInspect] = useState(
    targetUser.role === 'CONSULTANT' || targetUser.role === 'ADMIN'
  );
  const [canManagePlans, setCanManagePlans] = useState(true);

  const [establishments, setEstablishments] = useState([]);
  const [initialLinkedIds, setInitialLinkedIds] = useState([]);
  const [selectedEstIds, setSelectedEstIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadAccessData() {
      if (!targetUser.id) {
        setLoading(false);
        return;
      }

      try {
        const [allUnits, userLinks] = await Promise.all([
          adminApiService.listEstablishments(),
          adminApiService.getUserEstablishments(targetUser.id),
        ]);

        if (!mounted) return;

        setEstablishments(allUnits);

        const linkedIds = userLinks
          .map((item) => item.establishment_id || item.id)
          .filter(Boolean);

        setInitialLinkedIds(linkedIds);
        setSelectedEstIds(linkedIds);

        if (userLinks.length > 0) {
          setCanInspect(Boolean(userLinks[0].can_inspect));
          setCanManagePlans(Boolean(userLinks[0].can_manage_plans));
        }
      } catch {
        if (mounted) {
          setEstablishments([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadAccessData();
    return () => {
      mounted = false;
    };
  }, [targetUser.id]);

  function handleSelectRole(nextRole) {
    setRole(nextRole);
    setCanInspect(nextRole === 'CONSULTANT' || nextRole === 'ADMIN');
  }

  function toggleEstablishment(estId) {
    setSelectedEstIds((prev) =>
      prev.includes(estId)
        ? prev.filter((id) => id !== estId)
        : [...prev, estId]
    );
  }

  async function handleSaveChanges() {
    if (!targetUser.id) return;

    try {
      setSaving(true);

      await adminApiService.updateUserStatusAndRole(targetUser.id, {
        status,
        role,
      });

      const toRemove = initialLinkedIds.filter(
        (id) => !selectedEstIds.includes(id)
      );

      for (const estId of toRemove) {
        try {
          await adminApiService.unlinkUserEstablishment(targetUser.id, estId);
        } catch {
          // ignora se a rota DELETE ainda não estiver ativa
        }
      }

      for (const estId of selectedEstIds) {
        await adminApiService.linkUserEstablishment(targetUser.id, {
          establishment_id: estId,
          can_inspect: canInspect ? 1 : 0,
          can_manage_plans: canManagePlans ? 1 : 0,
        });
      }

      setInitialLinkedIds(selectedEstIds);

      Alert.alert(
        'Acesso atualizado',
        `As permissões de ${targetUser.name} foram salvas com sucesso.`
      );
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        'Não foi possível salvar as alterações de acesso.';
      Alert.alert('Erro', msg);
    } finally {
      setSaving(false);
    }
  }

  function handleToggleBlock() {
    if (!targetUser.id) return;
    const isBlocked = status === 'BLOCKED';
    const nextStatus = isBlocked ? 'ACTIVE' : 'BLOCKED';

    Alert.alert(
      isBlocked ? 'Reativar acesso' : 'Bloquear usuário',
      isBlocked
        ? `Deseja restaurar o acesso de ${targetUser.name} ao aplicativo?`
        : `Deseja bloquear imediatamente o acesso de ${targetUser.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: isBlocked ? 'Reativar' : 'Bloquear',
          style: isBlocked ? 'default' : 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              await adminApiService.updateUserStatusAndRole(targetUser.id, {
                status: nextStatus,
                role,
              });
              setStatus(nextStatus);
              Alert.alert(
                'Status atualizado',
                isBlocked
                  ? 'Acesso reativado com sucesso.'
                  : 'Usuário bloqueado com sucesso.'
              );
            } catch {
              Alert.alert('Erro', 'Não foi possível alterar o status.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  const currentStatusBadge = STATUS_META[status] || STATUS_META.ACTIVE;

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

          <Text style={styles.kicker}>08 · GERENCIAR ACESSO</Text>
          <Text style={styles.title}>Permissões e bloqueio</Text>
          <Text style={styles.subtitle}>
            Ajuste o nível de acesso, unidades vinculadas e bloqueio da conta.
          </Text>
        </View>

        <View style={styles.body}>
          {/* Cartão do usuário */}
          <View style={styles.userCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {getInitials(targetUser.name || 'U')}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{targetUser.name}</Text>
              <Text style={styles.userEmail}>{targetUser.email}</Text>
            </View>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: currentStatusBadge.bg },
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  { color: currentStatusBadge.text },
                ]}
              >
                {currentStatusBadge.label}
              </Text>
            </View>
          </View>

          {/* 1. Perfil */}
          <Text style={styles.sectionTitle}>1. Perfil do usuário</Text>
          <View style={styles.card}>
            {ROLE_OPTIONS.map((opt, idx) => {
              const selected = role === opt.value;
              return (
                <View key={opt.value}>
                  <TouchableOpacity
                    style={[
                      styles.optionRow,
                      selected && styles.optionRowSelected,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleSelectRole(opt.value)}
                  >
                    <View
                      style={[
                        styles.radioOuter,
                        selected && styles.radioOuterActive,
                      ]}
                    >
                      {selected && <View style={styles.radioInner} />}
                    </View>
                    <View style={styles.optionTextCol}>
                      <Text style={styles.optionTitle}>{opt.label}</Text>
                      <Text style={styles.optionDesc}>{opt.description}</Text>
                    </View>
                  </TouchableOpacity>
                  {idx < ROLE_OPTIONS.length - 1 && (
                    <View style={styles.divider} />
                  )}
                </View>
              );
            })}
          </View>

          {/* 2. Permissões operacionais */}
          <Text style={styles.sectionTitle}>2. Permissões individuais</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchTextCol}>
                <Text style={styles.switchTitle}>Realizar inspeções</Text>
                <Text style={styles.switchSub}>
                  Permite iniciar e enviar checklists nas unidades vinculadas
                </Text>
              </View>
              <Switch
                value={canInspect}
                onValueChange={setCanInspect}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={canInspect ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={styles.switchTextCol}>
                <Text style={styles.switchTitle}>Gerenciar planos de ação</Text>
                <Text style={styles.switchSub}>
                  Permite atualizar prazos e concluir ações corretivas
                </Text>
              </View>
              <Switch
                value={canManagePlans}
                onValueChange={setCanManagePlans}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={canManagePlans ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>
          </View>

          {/* 3. Unidades vinculadas */}
          <Text style={styles.sectionTitle}>3. Unidades vinculadas</Text>
          <View style={styles.card}>
            {loading ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color="#1E6B5C" />
                <Text style={styles.loaderText}>Carregando vínculos...</Text>
              </View>
            ) : establishments.length === 0 ? (
              <Text style={styles.emptyText}>
                Nenhuma unidade cadastrada no sistema.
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

          {/* Salvar alterações */}
          <TouchableOpacity
            style={styles.saveBtn}
            disabled={saving}
            onPress={handleSaveChanges}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FAF8F3" />
            ) : (
              <>
                <Ionicons name="save-outline" size={18} color="#FAF8F3" />
                <Text style={styles.saveBtnText}>Salvar permissões</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Bloqueio / Reativação */}
          <TouchableOpacity
            style={[
              styles.blockBtn,
              status === 'BLOCKED' && styles.reactivateBtn,
            ]}
            disabled={saving}
            onPress={handleToggleBlock}
            activeOpacity={0.8}
          >
            <Ionicons
              name={
                status === 'BLOCKED'
                  ? 'lock-open-outline'
                  : 'lock-closed-outline'
              }
              size={18}
              color={status === 'BLOCKED' ? '#1E6B5C' : '#9B2C2C'}
            />
            <Text
              style={[
                styles.blockBtnText,
                status === 'BLOCKED' && styles.reactivateBtnText,
              ]}
            >
              {status === 'BLOCKED'
                ? 'Reativar acesso do usuário'
                : 'Bloquear acesso imediatamente'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    paddingBottom: 38,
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
  userCard: {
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
    width: 44,
    height: 44,
    borderRadius: 22,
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
  userInfo: {
    flex: 1,
    paddingRight: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#6C7D82',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 6,
    gap: 12,
  },
  switchTextCol: {
    flex: 1,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  switchSub: {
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
  emptyText: {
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
  saveBtn: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#1E6B5C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF8F3',
  },
  blockBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5C7C7',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reactivateBtn: {
    borderColor: '#B8DDD0',
    backgroundColor: '#F3F8F5',
  },
  blockBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9B2C2C',
  },
  reactivateBtnText: {
    color: '#1E6B5C',
  },
});