import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { plansService } from '../../plans/services/plansService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

function getTodayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDueShort(dueDate) {
  if (!dueDate) return 'Sem prazo';
  const raw = String(dueDate).slice(0, 10);
  const parts = raw.split('-');
  if (parts.length !== 3) return raw;
  const meses = [
    'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
    'jul', 'ago', 'set', 'out', 'nov', 'dez',
  ];
  const mesIdx = Number(parts[1]) - 1;
  return `${parts[2]} ${meses[mesIdx] || parts[1]}`;
}

export default function PendingActionsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('plans');
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  const establishment = route?.params?.establishment || null;

  const loadPendingActions = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (establishment?.id) {
        params.establishment_id = establishment.id;
      }
      const list = await plansService.listPendingActions(params);
      const openOnly = (Array.isArray(list) ? list : []).filter(
        (item) => item.status !== 'RESOLVED'
      );
      setActions(openOnly);
    } catch {
      setActions([]);
    } finally {
      setLoading(false);
    }
  }, [establishment?.id]);

  useFocusEffect(
    useCallback(() => {
      loadPendingActions();
    }, [loadPendingActions])
  );

  const todayYMD = useMemo(() => getTodayYMD(), []);

  const { todayActions, upcomingActions } = useMemo(() => {
    const hojeLista = [];
    const proximasLista = [];

    actions.forEach((item) => {
      const due = String(item.due_date || item.dueDate || '').slice(0, 10);
      if (due && due <= todayYMD) {
        hojeLista.push(item);
      } else {
        proximasLista.push(item);
      }
    });

    return { todayActions: hojeLista, upcomingActions: proximasLista };
  }, [actions, todayYMD]);

  async function handleMarkResolved(action) {
    try {
      if (plansService.updatePlanStatus) {
        await plansService.updatePlanStatus(action.id, 'RESOLVED');
      }
      setActions((prev) => prev.filter((item) => item.id !== action.id));
    } catch {
      Alert.alert(
        'Atenção',
        'Não foi possível atualizar o status no momento. Tente novamente quando a conexão estiver ativa.'
      );
    }
  }

  function handleOpenAction(action) {
    const setor = action.sector ? `Setor: ${action.sector}` : '';
    const resp = action.responsible ? `Responsável: ${action.responsible}` : '';
    const prazo = action.due_date || action.dueDate
      ? `Prazo: ${formatDueShort(action.due_date || action.dueDate)}`
      : '';
    const detalhes = [setor, resp, prazo].filter(Boolean).join('\n');

    Alert.alert(
      action.title || 'Pendência',
      detalhes || action.description || 'Sem detalhes adicionais.',
      [
        { text: 'Fechar', style: 'cancel' },
        {
          text: 'Marcar como resolvida',
          onPress: () => handleMarkResolved(action),
        },
      ]
    );
  }

  function handleTabPress(tabId) {
    setActiveTab(tabId);
    if (tabId === 'home') {
      navigation.navigate('Home', { selectedEstablishment: establishment });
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

  const totalPending = actions.length;
  const headerSubtitle = establishment?.name
    ? `Plano de ação · ${establishment.name}`
    : 'Plano de ação · Pendências abertas';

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

          {/* Logótipo horizontal */}
          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          {/* Botão Voltar */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>
              {establishment?.name ? `Painel · ${establishment.name}` : 'Voltar'}
            </Text>
          </TouchableOpacity>

          {/* Título e subtítulo */}
          <Text style={styles.title}>Ações pendentes</Text>
          <Text style={styles.subtitle}>{headerSubtitle}</Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão resumo (sobreposto ao cabeçalho) */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCount}>
              {totalPending} {totalPending === 1 ? 'pendência' : 'pendências'}
            </Text>

            <View style={styles.dueTodayBadge}>
              <Text style={styles.dueTodayText}>
                {todayActions.length}{' '}
                {todayActions.length === 1 ? 'vence hoje' : 'vencem hoje'}
              </Text>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 24 }}
            />
          ) : totalPending === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={28}
                color="#1E6B5C"
              />
              <Text style={styles.emptyTitle}>Nenhuma ação pendente</Text>
              <Text style={styles.emptyDesc}>
                As pendências geradas nas inspeções ou cadastradas no sistema
                aparecerão aqui.
              </Text>
            </View>
          ) : (
            <>
              {/* Seção: Vencem hoje / em aberto */}
              {todayActions.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Vencem hoje</Text>
                  {todayActions.map((item) => {
                    const meta = [
                      item.sector,
                      item.responsible ? `Resp. ${item.responsible}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.actionCard}
                        activeOpacity={0.8}
                        onPress={() => handleOpenAction(item)}
                      >
                        <View style={[styles.accentBar, styles.accentBarUrgent]} />
                        <View style={styles.actionContent}>
                          <Text style={styles.actionTitle}>{item.title}</Text>
                          <Text style={styles.actionSubtitle}>
                            {meta || 'Ação corretiva'}
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#4F6066"
                        />
                      </TouchableOpacity>
                    );
                  })}
                </>
              )}

              {/* Seção: Próximos prazos */}
              {upcomingActions.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>
                    Próximos prazos
                  </Text>
                  {upcomingActions.map((item) => {
                    const dueLabel = formatDueShort(
                      item.due_date || item.dueDate
                    );
                    const meta = [dueLabel, item.sector]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.actionCard}
                        activeOpacity={0.8}
                        onPress={() => handleOpenAction(item)}
                      >
                        <View
                          style={[styles.accentBar, styles.accentBarUpcoming]}
                        />
                        <View style={styles.actionContent}>
                          <Text style={styles.actionTitle}>{item.title}</Text>
                          <Text style={styles.actionSubtitle}>{meta}</Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#4F6066"
                        />
                      </TouchableOpacity>
                    );
                  })}
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Barra de navegação inferior */}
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
    paddingBottom: 28,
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
  headerLogo: {
    width: 155,
    height: 44,
    marginBottom: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#FAF8F3',
    fontWeight: '500',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 26,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  dueTodayBadge: {
    backgroundColor: '#F3E9D2',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  dueTodayText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#7A561E',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  emptyDesc: {
    fontSize: 13,
    color: '#5E6E73',
    textAlign: 'center',
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  sectionTitleSpaced: {
    marginTop: 14,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  accentBar: {
    width: 3,
    height: 36,
    borderRadius: 2,
    marginRight: 14,
  },
  accentBarUrgent: {
    backgroundColor: '#B58938',
  },
  accentBarUpcoming: {
    backgroundColor: '#5B8C82',
  },
  actionContent: {
    flex: 1,
    paddingRight: 10,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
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