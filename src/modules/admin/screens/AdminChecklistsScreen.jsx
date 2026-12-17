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
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

const SEGMENTS = [
  'Restaurantes',
  'Bistrô',
  'Cafeteria',
  'Padaria',
  'Cozinha Industrial',
];

export default function AdminChecklistsScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [templates, setTemplates] = useState([]);
  const [establishments, setEstablishments] = useState([]);
  const [selectedEstId, setSelectedEstId] = useState('ALL');
  const [assignedTemplateIds, setAssignedTemplateIds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal de novo modelo padrão
  const [newModalVisible, setNewModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSegment, setNewSegment] = useState('Restaurantes');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [tplList, estList] = await Promise.all([
        adminApiService.listTemplates(true),
        adminApiService.listEstablishments(),
      ]);
      setTemplates(tplList);
      setEstablishments(estList);
    } catch {
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    let mounted = true;

    async function loadAssignedForUnit() {
      if (selectedEstId === 'ALL') {
        setAssignedTemplateIds([]);
        return;
      }

      try {
        const { data } = await api.get(
          `/establishments/${selectedEstId}/checklists`
        );
        if (!mounted) return;
        const ids = Array.isArray(data)
          ? data
              .filter((item) => item.assigned || item.enabled || item.is_active)
              .map((item) => item.id || item.template_id)
          : [];
        setAssignedTemplateIds(ids);
      } catch {
        if (mounted) setAssignedTemplateIds([]);
      }
    }

    loadAssignedForUnit();
    return () => {
      mounted = false;
    };
  }, [selectedEstId]);

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  async function handleCreateTemplate() {
    if (!newTitle.trim()) {
      Alert.alert('Atenção', 'Informe o título do modelo de checklist.');
      return;
    }

    try {
      setCreating(true);
      const { data } = await api.post('/checklists/templates', {
        title: newTitle.trim(),
        description: newDescription.trim(),
        segment: newSegment,
      });

      setNewTitle('');
      setNewDescription('');
      setNewModalVisible(false);
      await loadData();

      if (data?.id) {
        navigation.navigate('AdminEditChecklist', {
          user: adminUser,
          templateId: data.id,
          templateTitle: data.title || newTitle.trim(),
        });
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        'Não foi possível criar o modelo de checklist.';
      Alert.alert('Erro', msg);
    } finally {
      setCreating(false);
    }
  }

  const filteredTemplates = templates.filter((tpl) => {
    const matchesSearch =
      !search.trim() ||
      tpl.title?.toLowerCase().includes(search.trim().toLowerCase()) ||
      tpl.segment?.toLowerCase().includes(search.trim().toLowerCase());

    if (!matchesSearch) return false;
    if (selectedEstId === 'ALL') return true;
    return assignedTemplateIds.includes(tpl.id);
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() =>
              navigation.navigate('AdminOverview', { user: adminUser })
            }
          >
            <Ionicons name="chevron-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Visão geral</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.newBtn}
            activeOpacity={0.85}
            onPress={() => setNewModalVisible(true)}
          >
            <Ionicons name="add" size={18} color="#0B343E" />
            <Text style={styles.newBtnText}>Novo modelo</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.kicker}>04 · CHECKLISTS E PADRÕES</Text>
        <Text style={styles.title}>Modelos de checklist</Text>
        <Text style={styles.subtitle}>
          Gerencie modelos por segmento, perguntas e checklists por unidade.
        </Text>
      </View>

      {/* Filtro por estabelecimento */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterPill,
              selectedEstId === 'ALL' && styles.filterPillActive,
            ]}
            onPress={() => setSelectedEstId('ALL')}
          >
            <Text
              style={[
                styles.filterPillText,
                selectedEstId === 'ALL' && styles.filterPillTextActive,
              ]}
            >
              Todos os modelos
            </Text>
          </TouchableOpacity>

          {establishments.map((est) => {
            const selected = String(selectedEstId) === String(est.id);
            return (
              <TouchableOpacity
                key={est.id}
                style={[styles.filterPill, selected && styles.filterPillActive]}
                onPress={() => setSelectedEstId(est.id)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    selected && styles.filterPillTextActive,
                  ]}
                >
                  {est.trade_name}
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
            placeholder="Buscar checklist por título ou segmento..."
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

      {/* Lista de modelos */}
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
            <Text style={styles.emptyText}>Carregando modelos...</Text>
          </View>
        ) : filteredTemplates.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="clipboard-outline" size={30} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhum checklist encontrado</Text>
            <Text style={styles.emptyText}>
              {selectedEstId === 'ALL'
                ? 'Toque em "Novo modelo" para cadastrar um checklist.'
                : 'Esta unidade ainda não possui checklists vinculados.'}
            </Text>
          </View>
        ) : (
          filteredTemplates.map((tpl) => {
            const isActive = Number(tpl.is_active ?? 1) === 1;
            return (
              <TouchableOpacity
                key={tpl.id}
                style={styles.tplCard}
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('AdminEditChecklist', {
                    user: adminUser,
                    templateId: tpl.id,
                    templateTitle: tpl.title,
                  })
                }
              >
                <View style={styles.tplIconBox}>
                  <Ionicons
                    name="clipboard-outline"
                    size={20}
                    color="#1E6B5C"
                  />
                </View>

                <View style={styles.tplInfo}>
                  <Text style={styles.tplTitle}>{tpl.title}</Text>
                  <Text style={styles.tplMeta}>
                    {tpl.segment || 'Geral'}
                    {tpl.sections_count !== undefined
                      ? ` · ${tpl.sections_count} blocos`
                      : ''}
                    {tpl.questions_count !== undefined
                      ? ` · ${tpl.questions_count} perguntas`
                      : ''}
                  </Text>
                </View>

                <View style={styles.rightCol}>
                  <View
                    style={[
                      styles.statusBadge,
                      isActive ? styles.statusActive : styles.statusInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        isActive
                          ? styles.statusTextActive
                          : styles.statusTextInactive,
                      ]}
                    >
                      {isActive ? 'Ativo' : 'Inativo'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#6C7D82" />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminOverview"
        user={adminUser}
      />

      {/* Modal Criar Novo Modelo */}
      <Modal
        visible={newModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setNewModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setNewModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Novo modelo</Text>
            <TouchableOpacity
              onPress={handleCreateTemplate}
              disabled={creating}
            >
              <Text style={styles.modalSave}>
                {creating ? 'Criando...' : 'Criar'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Título do checklist *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Boas práticas de manipulação - RDC 216"
              placeholderTextColor="#8A999E"
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={styles.fieldLabel}>Segmento</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {SEGMENTS.map((seg) => {
                const selected = newSegment === seg;
                return (
                  <TouchableOpacity
                    key={seg}
                    style={[styles.chip, selected && styles.chipActive]}
                    onPress={() => setNewSegment(seg)}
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

            <Text style={styles.fieldLabel}>Descrição (opcional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Objetivo sanitário ou norma de referência..."
              placeholderTextColor="#8A999E"
              multiline
              value={newDescription}
              onChangeText={setNewDescription}
            />
          </ScrollView>
        </View>
      </Modal>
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
  filterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingVertical: 10,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  filterPillActive: {
    backgroundColor: '#0B343E',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  filterPillTextActive: {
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
    paddingBottom: 32,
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
  tplCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  tplIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tplInfo: {
    flex: 1,
    paddingRight: 8,
  },
  tplTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 3,
  },
  tplMeta: {
    fontSize: 12,
    color: '#6C7D82',
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusActive: {
    backgroundColor: '#E7F3EE',
  },
  statusInactive: {
    backgroundColor: '#F3EFE6',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextActive: {
    color: '#1E6B5C',
  },
  statusTextInactive: {
    color: '#7A6848',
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
  textArea: {
    height: 92,
    paddingTop: 12,
    textAlignVertical: 'top',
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
});