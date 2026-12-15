import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Modal,
  Switch,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { adminApiService } from '../services/adminApiService';
import api from '../../../services/api';

const WEIGHT_OPTIONS = [1, 2, 3];

export default function AdminEditChecklistScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };
  const templateId = route?.params?.templateId;
  const initialTitle = route?.params?.templateTitle || 'Modelo de checklist';

  const [template, setTemplate] = useState(null);
  const [sections, setSections] = useState([]);
  const [activeSectionId, setActiveSectionId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal de nova pergunta / edição de pergunta
  const [qModalVisible, setQModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionText, setQuestionText] = useState('');
  const [guidanceText, setGuidanceText] = useState('');
  const [weight, setWeight] = useState(1);
  const [requiresMedia, setRequiresMedia] = useState(true);
  const [savingQuestion, setSavingQuestion] = useState(false);

  // Modal de novo bloco/setor
  const [secModalVisible, setSecModalVisible] = useState(false);
  const [newSecTitle, setNewSecTitle] = useState('');
  const [newSecSector, setNewSecSector] = useState('');
  const [savingSection, setSavingSection] = useState(false);

  const loadTemplate = useCallback(async () => {
    if (!templateId) {
      setLoading(false);
      return;
    }

    try {
      const fullData = await adminApiService.getTemplateFull(templateId);
      setTemplate(fullData);
      const secList = Array.isArray(fullData?.sections) ? fullData.sections : [];
      setSections(secList);

      if (secList.length > 0) {
        setActiveSectionId((prev) =>
          secList.some((s) => String(s.id) === String(prev))
            ? prev
            : secList[0].id
        );
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os detalhes deste checklist.');
    } finally {
      setLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    loadTemplate();
  }, [loadTemplate]);

  const activeSection =
    sections.find((s) => String(s.id) === String(activeSectionId)) ||
    sections[0] ||
    null;

  const activeQuestions = activeSection?.questions || [];

  function openNewQuestionModal() {
    if (!activeSection) {
      Alert.alert(
        'Crie um bloco primeiro',
        'Adicione um bloco/setor antes de cadastrar perguntas.'
      );
      return;
    }
    setEditingQuestion(null);
    setQuestionText('');
    setGuidanceText('');
    setWeight(1);
    setRequiresMedia(true);
    setQModalVisible(true);
  }

  function openEditQuestionModal(q) {
    setEditingQuestion(q);
    setQuestionText(q.question_text || '');
    setGuidanceText(q.guidance_text || '');
    setWeight(Number(q.weight) || 1);
    setRequiresMedia(Boolean(Number(q.requires_media_on_nc ?? 1)));
    setQModalVisible(true);
  }

  async function handleSaveQuestion() {
    if (!questionText.trim()) {
      Alert.alert('Atenção', 'Digite o enunciado da pergunta.');
      return;
    }

    try {
      setSavingQuestion(true);
      const payload = {
        question_text: questionText.trim(),
        guidance_text: guidanceText.trim() || null,
        weight: Number(weight),
        requires_media_on_nc: requiresMedia ? 1 : 0,
      };

      if (editingQuestion?.id) {
        await adminApiService.updateQuestion(editingQuestion.id, payload);
      } else if (activeSection?.id) {
        await adminApiService.createQuestion(activeSection.id, {
          ...payload,
          display_order: activeQuestions.length + 1,
        });
      }

      setQModalVisible(false);
      await loadTemplate();
    } catch (error) {
      const msg =
        error?.response?.data?.message || 'Não foi possível salvar a pergunta.';
      Alert.alert('Erro', msg);
    } finally {
      setSavingQuestion(false);
    }
  }

  async function handleToggleQuestion(q) {
    try {
      await adminApiService.toggleQuestionActive(q.id);
      await loadTemplate();
    } catch {
      Alert.alert('Erro', 'Não foi possível alterar o status da pergunta.');
    }
  }

  async function handleCreateSection() {
    if (!newSecTitle.trim() || !templateId) {
      Alert.alert('Atenção', 'Informe o nome do bloco/setor.');
      return;
    }

    try {
      setSavingSection(true);
      const { data } = await api.post(
        `/checklists/templates/${templateId}/sections`,
        {
          title: newSecTitle.trim(),
          sector: newSecSector.trim() || null,
          display_order: sections.length + 1,
        }
      );

      setNewSecTitle('');
      setNewSecSector('');
      setSecModalVisible(false);
      await loadTemplate();
      if (data?.id) setActiveSectionId(data.id);
    } catch (error) {
      const msg =
        error?.response?.data?.message || 'Não foi possível criar o bloco.';
      Alert.alert('Erro', msg);
    } finally {
      setSavingSection(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Checklists</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.newBtn}
            activeOpacity={0.85}
            onPress={openNewQuestionModal}
          >
            <Ionicons name="add" size={18} color="#0B343E" />
            <Text style={styles.newBtnText}>Nova pergunta</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.kicker}>09 · EDITAR CHECKLIST</Text>
        <Text style={styles.title} numberOfLines={2}>
          {template?.title || initialTitle}
        </Text>
        <Text style={styles.subtitle}>
          Configure blocos, pesos e obrigatoriedade de foto em não conformidade.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="small" color="#1E6B5C" />
          <Text style={styles.loaderText}>Carregando estrutura...</Text>
        </View>
      ) : (
        <>
          {/* Seletor horizontal de blocos/setores */}
          <View style={styles.sectionsBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sectionsScroll}
            >
              {sections.map((sec, idx) => {
                const selected = String(sec.id) === String(activeSection?.id);
                return (
                  <TouchableOpacity
                    key={sec.id}
                    style={[styles.secPill, selected && styles.secPillActive]}
                    onPress={() => setActiveSectionId(sec.id)}
                  >
                    <Text
                      style={[
                        styles.secPillText,
                        selected && styles.secPillTextActive,
                      ]}
                    >
                      {String(idx + 1).padStart(2, '0')} · {sec.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={styles.addSecPill}
                onPress={() => setSecModalVisible(true)}
              >
                <Ionicons name="add" size={15} color="#1E6B5C" />
                <Text style={styles.addSecText}>Bloco</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Lista de perguntas do bloco */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {activeSection ? (
              <View style={styles.sectionInfoRow}>
                <Text style={styles.sectionHeaderTitle}>
                  {activeSection.title}
                </Text>
                <Text style={styles.sectionHeaderCount}>
                  {activeQuestions.length} pergunta(s)
                </Text>
              </View>
            ) : null}

            {activeQuestions.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="help-circle-outline" size={30} color="#8A999E" />
                <Text style={styles.emptyTitle}>Nenhuma pergunta neste bloco</Text>
                <Text style={styles.emptyText}>
                  Toque em "Nova pergunta" no topo para adicionar itens de avaliação.
                </Text>
              </View>
            ) : (
              activeQuestions.map((q, index) => {
                const isActive = Number(q.is_active ?? 1) === 1;
                const needsPhoto = Number(q.requires_media_on_nc ?? 1) === 1;

                return (
                  <View
                    key={q.id}
                    style={[
                      styles.questionCard,
                      !isActive && styles.questionCardInactive,
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={() => openEditQuestionModal(q)}
                    >
                      <View style={styles.qTopRow}>
                        <Text style={styles.qIndex}>
                          ITEM {String(index + 1).padStart(2, '0')}
                        </Text>

                        <View style={styles.badgesRow}>
                          <View style={styles.weightPill}>
                            <Text style={styles.weightPillText}>
                              Peso {Number(q.weight || 1)}
                            </Text>
                          </View>

                          {needsPhoto && (
                            <View style={styles.photoPill}>
                              <Ionicons
                                name="camera-outline"
                                size={12}
                                color="#8A6216"
                              />
                              <Text style={styles.photoPillText}>
                                Foto se NC
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>

                      <Text style={styles.qText}>{q.question_text}</Text>
                      {q.guidance_text ? (
                        <Text style={styles.qGuidance}>{q.guidance_text}</Text>
                      ) : null}
                    </TouchableOpacity>

                    <View style={styles.qFooter}>
                      <TouchableOpacity
                        style={styles.editLinkBtn}
                        onPress={() => openEditQuestionModal(q)}
                      >
                        <Ionicons
                          name="create-outline"
                          size={15}
                          color="#1E6B5C"
                        />
                        <Text style={styles.editLinkText}>Editar</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.toggleBtn}
                        onPress={() => handleToggleQuestion(q)}
                      >
                        <Text
                          style={[
                            styles.toggleBtnText,
                            !isActive && styles.toggleBtnTextEnable,
                          ]}
                        >
                          {isActive ? 'Desativar' : 'Reativar'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </>
      )}

      {/* Modal Adicionar / Editar Pergunta */}
      <Modal
        visible={qModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setQModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setQModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingQuestion ? 'Editar pergunta' : 'Nova pergunta'}
            </Text>
            <TouchableOpacity
              onPress={handleSaveQuestion}
              disabled={savingQuestion}
            >
              <Text style={styles.modalSave}>
                {savingQuestion ? 'Salvando...' : 'Salvar'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Enunciado da pergunta *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ex.: Os insumos abertos possuem etiqueta com validade?"
              placeholderTextColor="#8A999E"
              multiline
              value={questionText}
              onChangeText={setQuestionText}
            />

            <Text style={styles.fieldLabel}>Orientação técnica (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: RDC 216 item 4.8.6"
              placeholderTextColor="#8A999E"
              value={guidanceText}
              onChangeText={setGuidanceText}
            />

            <Text style={styles.fieldLabel}>Peso na pontuação</Text>
            <View style={styles.weightRow}>
              {WEIGHT_OPTIONS.map((w) => {
                const selected = Number(weight) === w;
                return (
                  <TouchableOpacity
                    key={w}
                    style={[
                      styles.weightOption,
                      selected && styles.weightOptionActive,
                    ]}
                    onPress={() => setWeight(w)}
                  >
                    <Text
                      style={[
                        styles.weightOptionText,
                        selected && styles.weightOptionTextActive,
                      ]}
                    >
                      Peso {w}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.switchCard}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.switchTitle}>
                  Exigir foto em "Não conforme"
                </Text>
                <Text style={styles.switchSub}>
                  Obriga a consultora a anexar evidência fotográfica quando o item falhar.
                </Text>
              </View>
              <Switch
                value={requiresMedia}
                onValueChange={setRequiresMedia}
                trackColor={{ false: '#D6D9D8', true: '#94C9B8' }}
                thumbColor={requiresMedia ? '#1E6B5C' : '#F4F3F4'}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Modal Novo Bloco / Setor */}
      <Modal
        visible={secModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSecModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setSecModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Novo bloco</Text>
            <TouchableOpacity
              onPress={handleCreateSection}
              disabled={savingSection}
            >
              <Text style={styles.modalSave}>
                {savingSection ? 'Criando...' : 'Criar'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Título do bloco *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Controle de Temperatura"
              placeholderTextColor="#8A999E"
              value={newSecTitle}
              onChangeText={setNewSecTitle}
            />

            <Text style={styles.fieldLabel}>Setor (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Cozinha / Estoque"
              placeholderTextColor="#8A999E"
              value={newSecSector}
              onChangeText={setNewSecSector}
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
    fontSize: 24,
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
  loaderBox: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  loaderText: {
    fontSize: 13,
    color: '#6C7D82',
  },
  sectionsBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingVertical: 10,
  },
  sectionsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  secPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  secPillActive: {
    backgroundColor: '#0B343E',
  },
  secPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  secPillTextActive: {
    color: '#FAF8F3',
  },
  addSecPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#B8DDD0',
    backgroundColor: '#F3F8F5',
    gap: 4,
  },
  addSecText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  scroll: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 34,
  },
  sectionInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeaderTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  sectionHeaderCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6C7D82',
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
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 10,
  },
  questionCardInactive: {
    opacity: 0.6,
  },
  qTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  qIndex: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#1E6B5C',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weightPill: {
    backgroundColor: '#F3F1EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  weightPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F6066',
  },
  photoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBF3DC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4,
  },
  photoPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8A6216',
  },
  qText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B343E',
    lineHeight: 20,
    marginBottom: 4,
  },
  qGuidance: {
    fontSize: 12,
    color: '#6C7D82',
    lineHeight: 17,
  },
  qFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
    marginTop: 12,
    paddingTop: 10,
  },
  editLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  editLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F9F3F3',
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9B2C2C',
  },
  toggleBtnTextEnable: {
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
    marginBottom: 16,
  },
  textArea: {
    height: 96,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  weightRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  weightOption: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFECE3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightOptionActive: {
    backgroundColor: '#0B343E',
  },
  weightOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5E6E73',
  },
  weightOptionTextActive: {
    color: '#FAF8F3',
  },
  switchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ECECE6',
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
});