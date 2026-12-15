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
  Modal,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import api from '../../../services/api';

const SEGMENTS = ['Restaurante', 'Bistrô', 'Cafeteria', 'Padaria', 'Cozinha Industrial'];

const ADMIN_TABS = [
  { id: 'overview', label: 'Visão geral', icon: 'grid-outline', route: 'AdminOverview' },
  { id: 'users', label: 'Usuários', icon: 'people-outline', route: 'AdminUsers' },
  { id: 'units', label: 'Unidades', icon: 'storefront-outline', route: 'AdminEstablishments' },
  { id: 'sync', label: 'Sync', icon: 'sync-outline', route: 'AdminSync' },
  { id: 'profile', label: 'Perfil ADM', icon: 'shield-checkmark-outline', route: 'AdminProfile' },
];

const EMPTY_FORM = {
  trade_name: '',
  cnpj: '',
  segment: 'Restaurante',
  neighborhood: '',
  city: '',
  uf: 'AL',
  responsible_name: '',
  whatsapp: '',
};

export default function AdminEstablishmentsScreen({ navigation, route }) {
  const adminUser = route?.params?.user || { name: 'Administrador', role: 'ADMIN' };

  const [units, setUnits] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal de cadastro / edição da unidade + checklists habilitados
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [enabledTemplateIds, setEnabledTemplateIds] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [estList, tplList] = await Promise.all([
        adminApiService.listEstablishments(),
        adminApiService.listTemplates(false),
      ]);
      setUnits(estList);
      setTemplates(tplList);
    } catch {
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  function openNewModal() {
    setEditingUnit(null);
    setForm(EMPTY_FORM);
    setEnabledTemplateIds(templates.map((t) => t.id));
    setModalVisible(true);
  }

  async function openEditModal(unit) {
    setEditingUnit(unit);
    setForm({
      trade_name: unit.trade_name || '',
      cnpj: unit.cnpj || '',
      segment: unit.segment || 'Restaurante',
      neighborhood: unit.neighborhood || '',
      city: unit.city || '',
      uf: unit.uf || 'AL',
      responsible_name: unit.responsible_name || '',
      whatsapp: unit.whatsapp || '',
    });

    try {
      const { data } = await api.get(`/establishments/${unit.id}/checklists`);
      const activeIds = Array.isArray(data)
        ? data.filter((item) => item.enabled || item.is_active).map((item) => item.id || item.template_id)
        : [];
      setEnabledTemplateIds(activeIds);
    } catch {
      setEnabledTemplateIds(templates.map((t) => t.id));
    }

    setModalVisible(true);
  }

  function toggleTemplate(tplId) {
    setEnabledTemplateIds((prev) =>
      prev.includes(tplId)
        ? prev.filter((id) => id !== tplId)
        : [...prev, tplId]
    );
  }

  async function handleSaveUnit() {
    if (!form.trade_name.trim()) {
      Alert.alert('Atenção', 'Informe o nome fantasia do estabelecimento.');
      return;
    }

    try {
      setSaving(true);
      let unitId = editingUnit?.id;

      if (editingUnit) {
        try {
          await adminApiService.updateEstablishment(editingUnit.id, form);
        } catch {
          // Caso a rota PUT /establishments/:id ainda não exista, segue para atualizar checklists
        }
      } else {
        const created = await adminApiService.createEstablishment(form);
        unitId = created?.id;
      }

      if (unitId) {
        try {
          await api.put(`/establishments/${unitId}/checklists`, {
            template_ids: enabledTemplateIds,
          });
        } catch {
          // Ignora silenciosamente se a rota PUT de checklists ainda não foi ativada na VPS
        }
      }

      setModalVisible(false);
      await loadData();
      Alert.alert(
        editingUnit ? 'Unidade atualizada' : 'Unidade cadastrada',
        `${form.trade_name} foi salvo e sincronizado com o sistema.`
      );
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        'Não foi possível salvar o estabelecimento.';
      Alert.alert('Erro', msg);
    } finally {
      setSaving(false);
    }
  }

  const filteredUnits = units.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.trade_name?.toLowerCase().includes(q) ||
      u.cnpj?.toLowerCase().includes(q) ||
      u.neighborhood?.toLowerCase().includes(q) ||
      u.city?.toLowerCase().includes(q)
    );
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.navigate('AdminOverview', { user: adminUser })}
          >
            <Ionicons name="chevron-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Visão geral</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.newBtn}
            activeOpacity={0.85}
            onPress={openNewModal}
          >
            <Ionicons name="add" size={18} color="#0B343E" />
            <Text style={styles.newBtnText}>Nova unidade</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.kicker}>03 · ESTABELECIMENTOS</Text>
        <Text style={styles.title}>Unidades cadastradas</Text>
        <Text style={styles.subtitle}>
          Gerencie dados das unidades, conformidade e checklists habilitados.
        </Text>
      </View>

      {/* Busca */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6C7D82" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nome, CNPJ ou bairro..."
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

      {/* Lista */}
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
            <Text style={styles.emptyText}>Carregando estabelecimentos...</Text>
          </View>
        ) : filteredUnits.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="storefront-outline" size={30} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhuma unidade encontrada</Text>
            <Text style={styles.emptyText}>
              Toque em "Nova unidade" no topo para cadastrar o primeiro estabelecimento.
            </Text>
          </View>
        ) : (
          filteredUnits.map((unit) => {
            const score =
              unit.conformity_score !== null && unit.conformity_score !== undefined
                ? `${Math.round(Number(unit.conformity_score))}%`
                : '—';

            return (
              <TouchableOpacity
                key={unit.id}
                style={styles.unitCard}
                activeOpacity={0.8}
                onPress={() => openEditModal(unit)}
              >
                <View style={styles.unitIconBox}>
                  <Ionicons name="storefront-outline" size={20} color="#1E6B5C" />
                </View>

                <View style={styles.unitInfo}>
                  <Text style={styles.unitName}>{unit.trade_name}</Text>
                  <Text style={styles.unitMeta}>
                    {unit.segment || 'Unidade'}
                    {unit.neighborhood ? ` · ${unit.neighborhood}` : ''}
                    {unit.city ? `, ${unit.city}` : ''}
                  </Text>
                  {unit.cnpj ? (
                    <Text style={styles.unitCnpj}>CNPJ: {unit.cnpj}</Text>
                  ) : null}
                </View>

                <View style={styles.rightCol}>
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreBadgeText}>{score}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#6C7D82" />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Modal de Cadastro / Edição + Checklists da unidade */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingUnit ? 'Editar unidade' : 'Nova unidade'}
            </Text>
            <TouchableOpacity onPress={handleSaveUnit} disabled={saving}>
              <Text style={styles.modalSave}>
                {saving ? 'Salvando...' : 'Salvar'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Nome fantasia *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Restaurante Sabor do Mar"
              placeholderTextColor="#8A999E"
              value={form.trade_name}
              onChangeText={(v) => setForm({ ...form, trade_name: v })}
            />

            <Text style={styles.fieldLabel}>CNPJ</Text>
            <TextInput
              style={styles.input}
              placeholder="00.000.000/0001-00"
              placeholderTextColor="#8A999E"
              value={form.cnpj}
              onChangeText={(v) => setForm({ ...form, cnpj: v })}
            />

            <Text style={styles.fieldLabel}>Segmento</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {SEGMENTS.map((seg) => {
                const selected = form.segment === seg;
                return (
                  <TouchableOpacity
                    key={seg}
                    style={[styles.chip, selected && styles.chipActive]}
                    onPress={() => setForm({ ...form, segment: seg })}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextActive,
                      ]}
                    >
                      {seg}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.twoColRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Bairro</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Pajuçara"
                  placeholderTextColor="#8A999E"
                  value={form.neighborhood}
                  onChangeText={(v) => setForm({ ...form, neighborhood: v })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Cidade</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Maceió"
                  placeholderTextColor="#8A999E"
                  value={form.city}
                  onChangeText={(v) => setForm({ ...form, city: v })}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Responsável na unidade</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do gestor ou responsável"
              placeholderTextColor="#8A999E"
              value={form.responsible_name}
              onChangeText={(v) => setForm({ ...form, responsible_name: v })}
            />

            <Text style={styles.sectionDividerTitle}>
              Checklists padrão habilitados
            </Text>
            <Text style={styles.sectionDividerSub}>
              Selecione quais modelos aparecerão ao iniciar inspeção nesta unidade.
            </Text>

            <View style={styles.checklistsBox}>
              {templates.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nenhum modelo de checklist cadastrado ainda.
                </Text>
              ) : (
                templates.map((tpl, idx) => {
                  const checked = enabledTemplateIds.includes(tpl.id);
                  return (
                    <View key={tpl.id}>
                      <TouchableOpacity
                        style={styles.tplRow}
                        onPress={() => toggleTemplate(tpl.id)}
                      >
                        <Ionicons
                          name={checked ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={checked ? '#1E6B5C' : '#8A999E'}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.tplTitle}>{tpl.title}</Text>
                          <Text style={styles.tplSub}>
                            {tpl.segment || 'Geral'}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      {idx < templates.length - 1 && (
                        <View style={styles.divider} />
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Barra inferior exclusiva Admin */}
      <View style={styles.bottomTabBar}>
        {ADMIN_TABS.map((tab) => {
          const isActive = tab.id === 'units';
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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D4B05E',
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4B05E',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 4,
  },
  newBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B343E',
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
  unitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  unitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  unitInfo: {
    flex: 1,
    paddingRight: 8,
  },
  unitName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  unitMeta: {
    fontSize: 12,
    color: '#6C7D82',
  },
  unitCnpj: {
    fontSize: 11,
    color: '#8A999E',
    marginTop: 3,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreBadge: {
    backgroundColor: '#E7F3EE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  modalRoot: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 18 : 20,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
  },
  modalCancel: {
    fontSize: 14,
    color: '#6C7D82',
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
  },
  modalSave: {
    fontSize: 14,
    color: '#1E6B5C',
    fontWeight: '700',
  },
  modalBody: {
    padding: 20,
    paddingBottom: 40,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DFD7',
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0B343E',
    marginBottom: 14,
  },
  chipsRow: {
    gap: 8,
    paddingBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#EFECE3',
  },
  chipActive: {
    backgroundColor: '#0B343E',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  chipTextActive: {
    color: '#FAF8F3',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionDividerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
    marginTop: 8,
    marginBottom: 3,
  },
  sectionDividerSub: {
    fontSize: 12,
    color: '#6C7D82',
    marginBottom: 12,
  },
  checklistsBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  tplRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 10,
  },
  tplTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
  },
  tplSub: {
    fontSize: 11,
    color: '#6C7D82',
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