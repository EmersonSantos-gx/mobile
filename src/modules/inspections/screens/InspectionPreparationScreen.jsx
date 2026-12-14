import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { inspectionApiService } from '../services/inspectionApiService';
import api from '../../../services/api';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';

export default function InspectionPreparationScreen({ navigation, route }) {
  const establishment = route?.params?.establishment || null;

  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    route?.params?.template?.id || route?.params?.templateId || null
  );
  const [template, setTemplate] = useState(route?.params?.template || null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingFull, setLoadingFull] = useState(false);
  const [starting, setStarting] = useState(false);

  // 1. Carrega os checklists habilitados para o estabelecimento (ou ativos gerais)
  useEffect(() => {
    let active = true;

    async function loadUnitTemplates() {
      if (route?.params?.template?.sections?.length) {
        setAvailableTemplates([route.params.template]);
        setSelectedTemplateId(route.params.template.id);
        return;
      }

      try {
        setLoadingList(true);
        let list = [];

        if (establishment?.id) {
          try {
            const { data } = await api.get(
              `/establishments/${establishment.id}/checklists`
            );
            const assigned = Array.isArray(data)
              ? data.filter((item) => Number(item.assigned) === 1)
              : [];
            list = assigned;
          } catch {
            list = [];
          }
        }

        if (!list.length) {
          const allActive = await inspectionApiService.getActiveTemplates();
          list = Array.isArray(allActive) ? allActive : [];
        }

        if (!active) return;

        setAvailableTemplates(list);

        if (list.length > 0) {
          const preferred =
            list.find(
              (t) => String(t.id) === String(route?.params?.templateId)
            ) || list[0];
          setSelectedTemplateId(preferred.id);
        } else {
          setSelectedTemplateId(null);
          setTemplate(null);
        }
      } catch {
        if (active) {
          setAvailableTemplates([]);
          setTemplate(null);
        }
      } finally {
        if (active) setLoadingList(false);
      }
    }

    loadUnitTemplates();
    return () => {
      active = false;
    };
  }, [establishment?.id, route?.params?.template, route?.params?.templateId]);

  // 2. Carrega blocos e perguntas do checklist selecionado
  useEffect(() => {
    let active = true;

    async function loadSelectedTemplateFull() {
      if (!selectedTemplateId) return;
      if (
        route?.params?.template?.sections?.length &&
        String(route.params.template.id) === String(selectedTemplateId)
      ) {
        return;
      }

      try {
        setLoadingFull(true);
        const full = await inspectionApiService.getTemplateFull(
          selectedTemplateId
        );
        if (active) {
          setTemplate(full || null);
        }
      } catch {
        if (active) setTemplate(null);
      } finally {
        if (active) setLoadingFull(false);
      }
    }

    loadSelectedTemplateFull();
    return () => {
      active = false;
    };
  }, [selectedTemplateId, route?.params?.template]);

  const sections = template?.sections || [];
  const totalQuestions = sections.reduce(
    (sum, sec) => sum + (sec.questions?.length || 0),
    0
  );

  async function handleStartInspection() {
    if (!template || !sections.length) return;

    try {
      setStarting(true);
      let inspectionId = null;

      if (establishment?.id && template?.id) {
        const created = await inspectionApiService.startInspection({
          establishment_id: establishment.id,
          template_id: template.id,
          sector: 'Geral',
        });
        inspectionId = created?.id || null;
      }

      navigation.navigate('InspectionExecution', {
        establishment,
        template,
        inspectionId,
      });
    } catch {
      navigation.navigate('InspectionExecution', {
        establishment,
        template,
        inspectionId: null,
      });
    } finally {
      setStarting(false);
    }
  }

  const isLoading = loadingList || loadingFull;

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          navigation={navigation}
          kicker="NOVA INSPEÇÃO"
          title={establishment?.name || 'Estabelecimento'}
          subtitle="Preparação da visita"
        />

        <View style={styles.body}>
          {/* Seletor quando o estabelecimento possui checklists vinculados */}
          {availableTemplates.length > 1 && (
            <View style={styles.selectorSection}>
              <Text style={styles.selectorLabel}>
                SELECIONE O CHECKLIST DA VISITA
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.selectorChipsRow}
              >
                {availableTemplates.map((item) => {
                  const isSelected =
                    String(item.id) === String(selectedTemplateId);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.templateChip,
                        isSelected && styles.templateChipActive,
                      ]}
                      activeOpacity={0.8}
                      onPress={() => setSelectedTemplateId(item.id)}
                    >
                      <Ionicons
                        name={
                          isSelected
                            ? 'checkmark-circle'
                            : 'clipboard-outline'
                        }
                        size={16}
                        color={isSelected ? '#FAF8F3' : '#1E6B5C'}
                      />
                      <Text
                        style={[
                          styles.templateChipText,
                          isSelected && styles.templateChipTextActive,
                        ]}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Card Checklist da unidade */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryKicker}>CHECKLIST DA UNIDADE</Text>
            <Text style={styles.checklistTitle}>
              {template?.title || 'Nenhum modelo carregado'}
            </Text>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryStatsRow}>
              <Text style={styles.statText}>{totalQuestions} perguntas</Text>
              <View style={styles.verticalSep} />
              <Text style={styles.statText}>{sections.length} blocos</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Blocos da inspeção</Text>

          {isLoading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 20 }}
            />
          ) : sections.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Nenhum modelo de checklist ativo disponível para esta unidade.
              </Text>
            </View>
          ) : (
            <View style={styles.blocksCard}>
              {sections.map((sec, idx) => {
                const count = sec.questions?.length || 0;
                const isLast = idx === sections.length - 1;
                return (
                  <View
                    key={sec.id || idx}
                    style={[styles.blockRow, isLast && styles.blockRowLast]}
                  >
                    <View style={styles.blockNumberBadge}>
                      <Text style={styles.blockNumberText}>
                        {String(idx + 1).padStart(2, '0')}
                      </Text>
                    </View>
                    <Text style={styles.blockName}>{sec.title}</Text>
                    <Text style={styles.blockCount}>
                      {count} {count === 1 ? 'pergunta' : 'perguntas'}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* Banner Registro de evidências */}
          <View style={styles.evidenceBanner}>
            <Ionicons name="camera-outline" size={22} color="#1E6B5C" />
            <View style={styles.evidenceTextCol}>
              <Text style={styles.evidenceTitle}>Registro de evidências</Text>
              <Text style={styles.evidenceDesc}>
                Algumas perguntas exigem foto quando a resposta é "Não
                conforme".
              </Text>
            </View>
          </View>

          {/* Botão Iniciar inspeção */}
          <TouchableOpacity
            style={[
              styles.startButton,
              (!template || sections.length === 0) && styles.startButtonDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleStartInspection}
            disabled={starting || !template || sections.length === 0}
          >
            <Text style={styles.startButtonText}>
              {starting ? 'Iniciando...' : 'Iniciar inspeção'}
            </Text>
            <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="InspectionPreparation"
        establishment={establishment}
      />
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
    paddingBottom: 26,
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
  },
  selectorSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 14,
  },
  selectorLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#6C7D82',
    marginBottom: 10,
  },
  selectorChipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F3F7F5',
    borderWidth: 1,
    borderColor: '#D6E4DE',
  },
  templateChipActive: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  templateChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B343E',
  },
  templateChipTextActive: {
    color: '#FAF8F3',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  summaryKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#6C7D82',
    marginBottom: 6,
  },
  checklistTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#F0EEE6',
    marginVertical: 14,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  statText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  verticalSep: {
    width: 1,
    height: 16,
    backgroundColor: '#DCDAD0',
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6C7D82',
    textAlign: 'center',
  },
  blocksCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2EFE7',
  },
  blockRowLast: {
    borderBottomWidth: 0,
  },
  blockNumberBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  blockNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  blockName: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  blockCount: {
    fontSize: 13,
    color: '#6C7D82',
  },
  evidenceBanner: {
    backgroundColor: '#EFECE1',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  evidenceTextCol: {
    flex: 1,
  },
  evidenceTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 3,
  },
  evidenceDesc: {
    fontSize: 13,
    color: '#4F6066',
    lineHeight: 19,
  },
  startButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
});