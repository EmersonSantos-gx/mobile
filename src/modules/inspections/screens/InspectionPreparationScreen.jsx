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

const FALLBACK_TEMPLATE = {
  id: 'tpl-1',
  title: 'Boas práticas de cozinha',
  sections: [
    {
      id: 'sec-1',
      title: 'Recebimento',
      questions: [
        {
          id: 'q-1',
          question_text: 'As entregas são conferidas antes de serem aceitas?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-2',
          question_text:
            'A temperatura dos alimentos refrigerados é verificada no recebimento?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-3',
          question_text:
            'As embalagens estão íntegras, limpas e dentro do prazo de validade?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-4',
          question_text:
            'Os fornecedores possuem registro e cadastro sanitário atualizado?',
          requires_media_on_nc: 0,
        },
      ],
    },
    {
      id: 'sec-2',
      title: 'Armazenamento',
      questions: [
        {
          id: 'q-5',
          question_text:
            'Alimentos fracionados possuem etiqueta com data de abertura e validade?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-6',
          question_text:
            'Produtos ficam afastados do piso e das paredes sobre estrados ou prateleiras?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-7',
          question_text:
            'As câmaras frias e geladeiras operam na faixa segura de temperatura?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-8',
          question_text:
            'Produtos de limpeza são armazenados separados dos gêneros alimentícios?',
          requires_media_on_nc: 1,
        },
      ],
    },
    {
      id: 'sec-3',
      title: 'Manipulação e preparo',
      questions: [
        {
          id: 'q-9',
          question_text:
            'Há separação física ou temporal entre alimentos crus e prontos para consumo?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-10',
          question_text:
            'O descongelamento ocorre sob refrigeração controlada ou micro-ondas?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-11',
          question_text:
            'A cocção atinge temperatura mínima segura no centro geométrico?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-12',
          question_text:
            'Utensílios e tábuas são higienizados entre diferentes grupos de alimentos?',
          requires_media_on_nc: 0,
        },
      ],
    },
    {
      id: 'sec-4',
      title: 'Higienização e água',
      questions: [
        {
          id: 'q-13',
          question_text:
            'Os lavatórios de mãos possuem sabonete líquido antisséptico e papel toalha?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-14',
          question_text:
            'Os produtos saneantes possuem registro na ANVISA e diluição correta?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-15',
          question_text:
            'O reservatório de água encontra-se tampado, íntegro e limpo semestralmente?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-16',
          question_text:
            'Pisos, paredes, ralos e coifas apresentam bom estado de conservação e limpeza?',
          requires_media_on_nc: 1,
        },
      ],
    },
    {
      id: 'sec-5',
      title: 'Resíduos e pragas',
      questions: [
        {
          id: 'q-17',
          question_text:
            'As lixeiras possuem tampa acionada sem contato manual e saco plástico?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-18',
          question_text:
            'O lixo é retirado frequentemente para área externa isolada?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-19',
          question_text:
            'Portas e janelas possuem telas milimetradas ou barreiras contra vetores?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-20',
          question_text:
            'Existe comprovante vigente de controle integrado de pragas?',
          requires_media_on_nc: 0,
        },
      ],
    },
    {
      id: 'sec-6',
      title: 'Equipe e registros',
      questions: [
        {
          id: 'q-21',
          question_text:
            'Manipuladores utilizam uniformes limpos, touca e calçados fechados?',
          requires_media_on_nc: 1,
        },
        {
          id: 'q-22',
          question_text:
            'Manipuladores mantêm unhas curtas, sem adornos e sem ferimentos expostos?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-23',
          question_text:
            'Atestados de Saúde Ocupacional (ASO) da equipe estão atualizados?',
          requires_media_on_nc: 0,
        },
        {
          id: 'q-24',
          question_text:
            'Planilhas de controle de temperatura e higienização são preenchidas diariamente?',
          requires_media_on_nc: 1,
        },
      ],
    },
  ],
};

export default function InspectionPreparationScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('inspections');
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [template, setTemplate] = useState(
    route?.params?.template || FALLBACK_TEMPLATE
  );
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTemplate() {
      if (route?.params?.template?.sections?.length) return;
      try {
        setLoading(true);
        const templates = await inspectionApiService.getActiveTemplates();
        if (!active || !Array.isArray(templates) || !templates.length) return;

        const chosen =
          templates.find(
            (t) => String(t.id) === String(route?.params?.templateId)
          ) || templates[0];

        const full = await inspectionApiService.getTemplateFull(chosen.id);
        if (active && full?.sections?.length) {
          setTemplate(full);
        }
      } catch {
        // Mantém FALLBACK_TEMPLATE caso a API esteja offline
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
    try {
      setStarting(true);
      let inspectionId = null;

      if (establishment?.id && typeof template.id === 'number') {
        try {
          const created = await inspectionApiService.startInspection({
            establishment_id: establishment.id,
            template_id: template.id,
            sector: 'Geral',
          });
          inspectionId = created?.id || null;
        } catch {
          // Segue em modo local se a API não responder
        }
      }

      navigation.navigate('InspectionExecution', {
        establishment,
        template,
        inspectionId,
      });
    } finally {
      setStarting(false);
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
          <Text style={styles.title}>{establishment.name}</Text>
          <Text style={styles.subtitle}>Preparação da visita</Text>
        </View>

        <View style={styles.body}>
          {/* Card Checklist da unidade */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryKicker}>CHECKLIST DA UNIDADE</Text>
            <Text style={styles.checklistTitle}>{template.title}</Text>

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
            style={styles.startButton}
            activeOpacity={0.85}
            onPress={handleStartInspection}
            disabled={starting}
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
              onPress={() => {
                setActiveTab(tab.id);
                if (tab.id === 'home') {
                  navigation.navigate('Home', {
                    selectedEstablishment: establishment,
                  });
                } else if (tab.id === 'inspections') {
                  navigation.navigate('InspectionReport', { establishment });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', { establishment });
                } else if (tab.id === 'documents') {
                  navigation.navigate('Documents', { establishment });
                } else if (tab.id === 'profile') {
                  navigation.navigate('Profile', { establishment });
                }
              }}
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