import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { inspectionApiService } from '../services/inspectionApiService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function InspectionPreparationScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('inspections');
  const establishment = route?.params?.establishment || null;

  const [template, setTemplate] = useState(route?.params?.template || null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTemplate() {
      if (route?.params?.template?.sections?.length) return;
      try {
        setLoading(true);
        const templates = await inspectionApiService.getActiveTemplates();
        if (!active || !Array.isArray(templates) || !templates.length) {
          if (active) setTemplate(null);
          return;
        }

        const chosen =
          templates.find(
            (t) => String(t.id) === String(route?.params?.templateId)
          ) || templates[0];

        const full = await inspectionApiService.getTemplateFull(chosen.id);
        if (active) {
          setTemplate(full || null);
        }
      } catch {
        if (active) setTemplate(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTemplate();
    return () => {
      active = false;
    };
  }, [route?.params?.template, route?.params?.templateId]);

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

  function handleTabPress(tabId) {
    setActiveTab(tabId);
    if (tabId === 'home') {
      navigation.navigate('Home', {
        selectedEstablishment: establishment,
      });
    } else if (tabId === 'inspections') {
      navigation.navigate('InspectionReport', { establishment });
    } else if (tabId === 'plans') {
      navigation.navigate('PlansSchedule', { establishment });
    } else if (tabId === 'documents') {
      navigation.navigate('Documents', { establishment });
    } else if (tabId === 'profile') {
      navigation.navigate('Profile', { establishment });
    }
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

          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={16} color="#D4B05E" />
              <Text style={styles.backText}>Inspeções</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.kicker}>NOVA INSPEÇÃO</Text>
          <Text style={styles.title}>
            {establishment?.name || 'Estabelecimento'}
          </Text>
          <Text style={styles.subtitle}>Preparação da visita</Text>
        </View>

        <View style={styles.body}>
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

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 20 }}
            />
          ) : sections.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Nenhum modelo de checklist ativo disponível no momento.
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

      {/* Barra inferior */}
      <View style={styles.bottomTabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => handleTabPress(tab.id)}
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
    paddingBottom: 26,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 56,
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: '600',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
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