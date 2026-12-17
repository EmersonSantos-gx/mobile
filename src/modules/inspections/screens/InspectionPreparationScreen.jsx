import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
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

  const loadUnitTemplates = useCallback(async () => {
    if (route?.params?.template?.sections?.length) {
      setAvailableTemplates([route.params.template]);
      setSelectedTemplateId(route.params.template.id);
      return;
    }

    if (!establishment?.id) {
      setAvailableTemplates([]);
      setSelectedTemplateId(null);
      setTemplate(null);
      return;
    }

    try {
      setLoadingList(true);
      const { data } = await api.get(
        `/establishments/${establishment.id}/checklists`
      );
      const assigned = Array.isArray(data)
        ? data.filter(
            (item) => Number(item.assigned) === 1 || Number(item.enabled) === 1
          )
        : [];

      setAvailableTemplates(assigned);

      if (assigned.length > 0) {
        setSelectedTemplateId((prev) => {
          if (prev && assigned.some((t) => String(t.id) === String(prev))) {
            return prev;
          }
          const preferred =
            assigned.find(
              (t) => String(t.id) === String(route?.params?.templateId)
            ) || assigned[0];
          return preferred.id;
        });
      } else {
        setSelectedTemplateId(null);
        setTemplate(null);
      }
    } catch {
      setAvailableTemplates([]);
      setSelectedTemplateId(null);
      setTemplate(null);
    } finally {
      setLoadingList(false);
    }
  }, [establishment?.id, route?.params?.template, route?.params?.templateId]);

  useFocusEffect(
    useCallback(() => {
      loadUnitTemplates();
    }, [loadUnitTemplates])
  );

  useEffect(() => {
    let active = true;

    async function loadSelectedTemplateFull() {
      if (!selectedTemplateId) {
        if (active) setTemplate(null);
        return;
      }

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
    if (!establishment?.id) {
      Alert.alert(
        'Sem unidade selecionada',
        'Selecione uma unidade vinculada antes de iniciar a inspeção.'
      );
      return;
    }

    if (!template || !sections.length) return;

    try {
      setStarting(true);
      const created = await inspectionApiService.startInspection({
        establishment_id: establishment.id,
        template_id: template.id,
        sector: 'Geral',
      });

      navigation.navigate('InspectionExecution', {
        establishment,
        template,
        inspectionId: created?.id || null,
      });
    } catch (error) {
      const apiMsg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        'Não foi possível iniciar a inspeção na VPS. Verifique sua conexão.';
      Alert.alert('Erro ao iniciar', apiMsg);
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
          title={establishment?.name || 'Nenhuma unidade selecionada'}
          subtitle="Preparação da visita"
        />

        <View style={styles.body}>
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

          <View style={styles.summaryCard}>
            <Text style={styles.summaryKicker}>CHECKLIST DA UNIDADE</Text>
            <Text style={styles.checklistTitle}>
              {template?.title || 'Nenhum checklist vinculado'}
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
          ) : !establishment?.id ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Selecione uma unidade vinculada pelo administrador para carregar
                os checklists.
              </Text>
            </View>
          ) : sections.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Nenhum checklist foi vinculado a esta unidade no Painel Admin.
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

          <TouchableOpacity
            style={[
              styles.startButton,
              (!establishment?.id || !template || sections.length === 0) &&
                styles.startButtonDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleStartInspection}
            disabled={
              starting || !establishment?.id || !template || sections.length === 0
            }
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
    paddingBottom: 110,
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  selectorSection: {
    marginBottom: 14,
  },
  selectorLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5B6E74',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  selectorChipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D2C3',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  templateChipActive: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  templateChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
  },
  templateChipTextActive: {
    color: '#FAF8F3',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    marginBottom: 18,
  },
  summaryKicker: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E6B5C',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  checklistTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0B343E',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#EFECE3',
    marginVertical: 12,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5B6E74',
  },
  verticalSep: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6C7',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 13,
    color: '#5B6E74',
    textAlign: 'center',
  },
  blocksCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    marginBottom: 16,
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F2EFE6',
    gap: 10,
  },
  blockRowLast: {
    borderBottomWidth: 0,
  },
  blockNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#E7F3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockNumberText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  blockName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0B343E',
  },
  blockCount: {
    fontSize: 12,
    color: '#5B6E74',
    fontWeight: '500',
  },
  evidenceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F3F0',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginBottom: 18,
  },
  evidenceTextCol: {
    flex: 1,
  },
  evidenceTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  evidenceDesc: {
    fontSize: 12.5,
    color: '#3B565D',
    lineHeight: 17,
  },
  startButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FAF8F3',
  },
});