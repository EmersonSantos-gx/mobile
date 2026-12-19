import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../../services/api';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ConformityEvolutionCard from '../../inspections/components/ConformityEvolutionCard';
import { useEstablishment } from '../../../shared/context/EstablishmentContext';

export default function EstablishmentPanelScreen({ navigation, route }) {
  const { selectedEstablishment, selectEstablishment, syncEstablishments } =
    useEstablishment();

  const selectedEstRef = useRef(selectedEstablishment);
  selectedEstRef.current = selectedEstablishment;
  const lastRouteEstIdRef = useRef(null);

  const initialEst =
    route?.params?.establishment || selectedEstablishment || null;
  const [establishment, setEstablishment] = useState(initialEst);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadPanelData = useCallback(async () => {
    try {
      setLoading(true);
      const routeEst = route?.params?.establishment || null;
      const routeEstId = routeEst?.id ? String(routeEst.id) : null;
      let activeEst = null;

      if (routeEstId && routeEstId !== lastRouteEstIdRef.current) {
        lastRouteEstIdRef.current = routeEstId;
        activeEst = selectEstablishment(routeEst);
      } else if (selectedEstRef.current?.id) {
        activeEst = selectedEstRef.current;
      } else if (routeEstId) {
        activeEst = selectEstablishment(routeEst);
      }

      if (!activeEst?.id) {
        const estRes = await api.get('/establishments');
        if (Array.isArray(estRes.data) && estRes.data.length > 0) {
          activeEst = await syncEstablishments(estRes.data);
        }
      }

      setEstablishment(activeEst);

      if (activeEst?.id) {
        const inspRes = await api.get('/inspections', {
          params: { establishmentId: activeEst.id },
        });
        const list = Array.isArray(inspRes.data)
          ? inspRes.data.filter(
              (item) =>
                !item.establishment_id ||
                String(item.establishment_id) === String(activeEst.id)
            )
          : [];
        setInspections(list);
      } else {
        setInspections([]);
      }
    } catch {
      setInspections([]);
    } finally {
      setLoading(false);
    }
  }, [route?.params?.establishment, selectEstablishment, syncEstablishments]);

  useFocusEffect(
    useCallback(() => {
      loadPanelData();
    }, [loadPanelData])
  );

  function handleBackToHome() {
    const active = selectedEstRef.current || establishment;
    navigation.navigate(
      'Home',
      active ? { selectedEstablishment: active } : undefined
    );
  }

  const latestInspection = inspections[0] || null;
  const currentConformity =
    latestInspection?.conformity_score ??
    latestInspection?.conformity ??
    establishment?.conformity_score ??
    establishment?.conformity ??
    null;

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
          onBack={handleBackToHome}
          title={establishment?.name || 'Painel da Unidade'}
          subtitle={
            establishment
              ? [establishment.type, establishment.location]
                  .filter(Boolean)
                  .join(' · ') || 'Acompanhamento sanitário'
              : 'Selecione uma unidade para acompanhar'
          }
          bottomPadding={36}
        />

        <View style={styles.body}>
          {loading ? (
            <View style={styles.card}>
              <ActivityIndicator
                size="small"
                color="#1E6B5C"
                style={{ marginVertical: 20 }}
              />
            </View>
          ) : !establishment ? (
            <View style={styles.card}>
              <Ionicons
                name="storefront-outline"
                size={34}
                color="#8FA7AF"
                style={{ alignSelf: 'center', marginBottom: 8 }}
              />
              <Text style={styles.emptyTitle}>Nenhuma unidade selecionada</Text>
              <Text style={styles.emptyText}>
                Selecione um estabelecimento para visualizar a conformidade e o
                histórico de inspeções.
              </Text>
              <TouchableOpacity
                style={styles.primaryBtn}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Establishments')}
              >
                <Text style={styles.primaryBtnText}>Escolher unidade</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Card de resumo da unidade */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kicker}>CONFORMIDADE ATUAL</Text>
                    <Text style={styles.scoreText}>
                      {currentConformity !== null
                        ? `${Math.round(Number(currentConformity))}%`
                        : '—'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.switchBtn}
                    activeOpacity={0.8}
                    onPress={() =>
                      navigation.navigate('Establishments', {
                        currentId: establishment.id,
                      })
                    }
                  >
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={16}
                      color="#1E6B5C"
                    />
                    <Text style={styles.switchBtnText}>Trocar</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.summaryMeta}>
                  {inspections.length === 0
                    ? 'Nenhuma inspeção registrada ainda.'
                    : `${inspections.length} ${
                        inspections.length === 1
                          ? 'inspeção registrada'
                          : 'inspeções registradas'
                      }.`}
                </Text>
              </View>

              {/* Gráfico de evolução da conformidade */}
              <ConformityEvolutionCard
                inspections={inspections}
                establishmentName={establishment.name}
              />

              {/* Ações rápidas */}
              <Text style={styles.sectionTitle}>Ações rápidas</Text>

              <View style={styles.actionsGrid}>
                <TouchableOpacity
                  style={styles.actionCard}
                  activeOpacity={0.82}
                  onPress={() =>
                    navigation.navigate('InspectionPreparation', {
                      establishment,
                    })
                  }
                >
                  <View style={styles.actionIconBox}>
                    <Ionicons
                      name="clipboard-outline"
                      size={22}
                      color="#1E6B5C"
                    />
                  </View>
                  <Text style={styles.actionTitle}>Nova inspeção</Text>
                  <Text style={styles.actionSub}>Iniciar checklist</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionCard}
                  activeOpacity={0.82}
                  onPress={() =>
                    navigation.navigate('Documents', { establishment })
                  }
                >
                  <View style={styles.actionIconBox}>
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color="#1E6B5C"
                    />
                  </View>
                  <Text style={styles.actionTitle}>Documentos</Text>
                  <Text style={styles.actionSub}>Manuais e POPs</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.scheduleBanner}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('ScheduleConsultation', {
                    establishment,
                  })
                }
              >
                <View style={styles.scheduleIconBox}>
                  <Ionicons
                    name="calendar-outline"
                    size={22}
                    color="#D4B05E"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.scheduleTitle}>Agendar consultoria</Text>
                  <Text style={styles.scheduleSub}>
                    Marque a próxima visita técnica para esta unidade
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FAF8F3" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Home"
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
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: '#ECECE6',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13.5,
    color: '#6C7D82',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: '#0B343E',
    borderRadius: 12,
    paddingHorizontal: 22,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FAF8F3',
    fontSize: 14.5,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 16,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#6C7D82',
    marginBottom: 4,
  },
  scoreText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  switchBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  summaryMeta: {
    fontSize: 13,
    color: '#6C7D82',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0B343E',
    marginTop: 4,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  actionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  actionSub: {
    fontSize: 12.5,
    color: '#6C7D82',
  },
  scheduleBanner: {
    backgroundColor: '#0B343E',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scheduleIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 176, 94, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FAF8F3',
    marginBottom: 2,
  },
  scheduleSub: {
    fontSize: 12.5,
    color: '#C7D5D9',
  },
});