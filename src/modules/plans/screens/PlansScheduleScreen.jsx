import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Animated,
  PanResponder,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { plansService } from '../services/plansService';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import { useAppAlert } from '../../../shared/context/AlertContext';

const C = {
  header: '#0B343E',
  green: '#1E6B5C',
  greenSoft: '#E6F3EE',
  bg: '#FAF8F3',
  text: '#0B343E',
  muted: '#5F7088',
  card: '#FFFFFF',
  border: '#ECE8DF',
  danger: '#C84B4B',
};

const DELETE_WIDTH = 88;

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const MESES_CURTOS = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];
const DIAS_SEMANA = [
  'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado',
];
const INICIAIS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const chaveData = (ano, mes, dia) =>
  `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

const mesmoDia = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const SwipeToDeleteRow = forwardRef(function SwipeToDeleteRow(
  { children, onDelete, onSwipeStart, onSwipeEnd, onWillOpen },
  ref
) {
  const translateX = useRef(new Animated.Value(0)).current;
  const isOpen = useRef(false);
  const callbacksRef = useRef({
    onDelete,
    onSwipeStart,
    onSwipeEnd,
    onWillOpen,
  });

  callbacksRef.current = { onDelete, onSwipeStart, onSwipeEnd, onWillOpen };

  const animateTo = useCallback(
    (toValue) => {
      isOpen.current = toValue < 0;
      Animated.spring(translateX, {
        toValue,
        useNativeDriver: true,
        bounciness: 0,
      }).start();
    },
    [translateX]
  );

  useImperativeHandle(
    ref,
    () => ({
      close: () => animateTo(0),
    }),
    [animateTo]
  );

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => {
        const isHorizontal =
          Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5;
        if (!isHorizontal) return false;
        return isOpen.current ? g.dx > 0 : g.dx < 0;
      },
      onPanResponderGrant: () => {
        callbacksRef.current.onSwipeStart?.();
        if (!isOpen.current) {
          callbacksRef.current.onWillOpen?.();
        }
      },
      onPanResponderMove: (_, g) => {
        const base = isOpen.current ? -DELETE_WIDTH : 0;
        const nextX = Math.min(0, Math.max(-DELETE_WIDTH, base + g.dx));
        translateX.setValue(nextX);
      },
      onPanResponderRelease: (_, g) => {
        const base = isOpen.current ? -DELETE_WIDTH : 0;
        const finalX = base + g.dx;
        const shouldOpen =
          g.vx > 0.5 ? false : g.vx < -0.5 ? true : finalX < -DELETE_WIDTH / 2;
        animateTo(shouldOpen ? -DELETE_WIDTH : 0);
        callbacksRef.current.onSwipeEnd?.();
      },
      onPanResponderTerminate: () => {
        animateTo(isOpen.current ? -DELETE_WIDTH : 0);
        callbacksRef.current.onSwipeEnd?.();
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  const actionOpacity = translateX.interpolate({
    inputRange: [-24, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.swipeContainer}>
      <Animated.View
        style={[styles.deleteSwipeWrap, { opacity: actionOpacity }]}
      >
        <TouchableOpacity
          style={styles.deleteSwipeBtn}
          activeOpacity={0.85}
          onPress={() => callbacksRef.current.onDelete?.()}
        >
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          <Text style={styles.deleteSwipeText}>Excluir</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
});

export default function PlansScheduleScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();
  const establishment = route?.params?.establishment || null;

  const hoje = useMemo(() => new Date(), []);
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [selecionado, setSelecionado] = useState(hoje);
  const [consultorias, setConsultorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const swipeRefs = useRef({});
  const monthPrefix = `${ano}-${String(mes + 1).padStart(2, '0')}`;

  const carregarConsultorias = useCallback(async () => {
    try {
      setLoading(true);
      const lista = await plansService.listConsultations(monthPrefix);
      setConsultorias(Array.isArray(lista) ? lista : []);
    } catch {
      setConsultorias([]);
    } finally {
      setLoading(false);
    }
  }, [monthPrefix]);

  useFocusEffect(
    useCallback(() => {
      carregarConsultorias();
      return () => {
        setScrollEnabled(true);
      };
    }, [carregarConsultorias])
  );

  function closeSwipe(id) {
    const ref = swipeRefs.current[id];
    if (ref && typeof ref.close === 'function') {
      ref.close();
    }
  }

  function closeOtherSwipes(activeId) {
    Object.keys(swipeRefs.current).forEach((key) => {
      if (String(key) !== String(activeId)) {
        swipeRefs.current[key]?.close?.();
      }
    });
  }

  function confirmDelete(item) {
    const title = item?.title || 'esta consultoria';
    closeSwipe(item.id);

    showAlert({
      type: 'warning',
      title: 'Excluir consultoria',
      message: `Tem certeza que deseja excluir **${title}**? Essa ação não poderá ser desfeita.`,
      primaryText: 'Excluir',
      onPrimary: async () => {
        try {
          if (typeof plansService.deleteConsultation === 'function') {
            await plansService.deleteConsultation(item.id);
          }
          setConsultorias((prev) =>
            prev.filter((c) => String(c.id) !== String(item.id))
          );
        } catch {
          showAlert({
            type: 'error',
            title: 'Erro ao excluir',
            message:
              'Não foi possível excluir a consultoria agora. Tente novamente.',
            primaryText: 'Entendi',
          });
        }
      },
      secondaryText: 'Cancelar',
    });
  }

  const porData = useMemo(() => {
    const mapa = {};
    consultorias.forEach((c) => {
      const key = String(c?.date || c?.data || '').slice(0, 10);
      if (!key) return;
      if (!mapa[key]) mapa[key] = [];
      mapa[key].push(c);
    });
    return mapa;
  }, [consultorias]);

  const celulas = useMemo(() => {
    const primeiro = new Date(ano, mes, 1).getDay();
    const total = new Date(ano, mes + 1, 0).getDate();
    return [
      ...Array(primeiro).fill(null),
      ...Array.from({ length: total }, (_, i) => i + 1),
    ];
  }, [ano, mes]);

  function mudarMes(delta) {
    const d = new Date(ano, mes + delta, 1);
    setAno(d.getFullYear());
    setMes(d.getMonth());
  }

  const chaveSel = chaveData(
    selecionado.getFullYear(),
    selecionado.getMonth(),
    selecionado.getDate()
  );

  const doDia = (porData[chaveSel] || [])
    .slice()
    .sort((a, b) =>
      String(a?.startTime || '').localeCompare(String(b?.startTime || ''))
    );

  const tituloDia = `${DIAS_SEMANA[selecionado.getDay()]}, ${String(
    selecionado.getDate()
  ).padStart(2, '0')} de ${MESES[selecionado.getMonth()].toLowerCase()}`;

  const textoHoje = `Hoje: ${String(hoje.getDate()).padStart(2, '0')} ${
    MESES_CURTOS[hoje.getMonth()]
  }`;

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor={C.header} />

      <ScrollView
        scrollEnabled={scrollEnabled}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Plano de consultorias</Text>
              <Text style={styles.headerSub}>
                Organize visitas e acompanhe sua agenda.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.actionsShortcut}
              onPress={() =>
                navigation.navigate('PendingActions', { establishment })
              }
            >
              <Ionicons name="checkbox-outline" size={20} color="#D4B05E" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.body}>
          {/* Calendário */}
          <View style={styles.calendarCard}>
            <View style={styles.calHeader}>
              <Text style={styles.calMonth}>
                {MESES[mes]} {ano}
              </Text>
              <View style={styles.calNavRow}>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => mudarMes(-1)}
                >
                  <Ionicons name="chevron-back" size={20} color={C.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.navBtn}
                  onPress={() => mudarMes(1)}
                >
                  <Ionicons name="chevron-forward" size={20} color={C.text} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.weekRow}>
              {INICIAIS.map((d, i) => (
                <Text key={i} style={styles.weekLabel}>
                  {d}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {celulas.map((dia, i) => {
                if (!dia) {
                  return <View key={`v-${i}`} style={styles.dayCell} />;
                }
                const data = new Date(ano, mes, dia);
                const ehHoje = mesmoDia(data, hoje);
                const ehSel = mesmoDia(data, selecionado);
                const temConsulta = Boolean(porData[chaveData(ano, mes, dia)]);

                return (
                  <TouchableOpacity
                    key={dia}
                    style={[
                      styles.dayCell,
                      ehHoje && !ehSel && styles.dayToday,
                      ehSel && styles.daySelected,
                    ]}
                    onPress={() => setSelecionado(data)}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        ehHoje && !ehSel && styles.dayTodayText,
                        ehSel && styles.daySelectedText,
                      ]}
                    >
                      {dia}
                    </Text>
                    <View
                      style={[
                        styles.dayDot,
                        temConsulta && {
                          backgroundColor: ehSel ? '#FFFFFF' : C.green,
                        },
                      ]}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.calFooter}>
              <Text style={styles.legendText}>• Consultoria marcada</Text>
              <Text style={styles.todayFooterText}>{textoHoje}</Text>
            </View>
          </View>

          {/* Lista do dia */}
          <View style={styles.listSection}>
            <Text style={styles.dayTitle}>{tituloDia}</Text>
            <Text style={styles.dayCount}>
              {doDia.length === 0
                ? 'Nenhuma consultoria agendada'
                : `${doDia.length} ${
                    doDia.length === 1
                      ? 'consultoria agendada'
                      : 'consultorias agendadas'
                  } · Arraste para excluir`}
            </Text>

            {loading ? (
              <ActivityIndicator
                size="small"
                color={C.green}
                style={{ marginVertical: 20 }}
              />
            ) : (
              doDia.map((c) => (
                <SwipeToDeleteRow
                  key={c.id}
                  ref={(ref) => {
                    if (ref) {
                      swipeRefs.current[c.id] = ref;
                    } else {
                      delete swipeRefs.current[c.id];
                    }
                  }}
                  onSwipeStart={() => setScrollEnabled(false)}
                  onSwipeEnd={() => setScrollEnabled(true)}
                  onWillOpen={() => closeOtherSwipes(c.id)}
                  onDelete={() => confirmDelete(c)}
                >
                  <View style={styles.consultCard}>
                    <View style={styles.timeCol}>
                      <Text style={styles.startTime}>{c.startTime}</Text>
                      <Text style={styles.endTime}>{c.endTime}</Text>
                    </View>

                    <View style={styles.infoCol}>
                      <Text style={styles.consultTitle}>{c.title}</Text>
                      <Text style={styles.consultMeta}>
                        {c.establishmentName} ·{' '}
                        {c.modality === 'ONLINE' ? 'Online' : 'Presencial'}
                      </Text>
                      <Text style={styles.consultSub}>
                        Consultora: {c.consultant}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.editBtn}
                      onPress={() =>
                        navigation.navigate('ScheduleConsultation', {
                          consultation: c,
                        })
                      }
                    >
                      <Ionicons
                        name="pencil-outline"
                        size={20}
                        color={C.green}
                      />
                    </TouchableOpacity>
                  </View>
                </SwipeToDeleteRow>
              ))
            )}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() =>
                navigation.navigate('ScheduleConsultation', {
                  initialDate: chaveSel,
                })
              }
            >
              <Ionicons name="add" size={22} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Adicionar consultoria</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="PlansSchedule"
        establishment={establishment}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    backgroundColor: C.header,
    paddingTop: Platform.OS === 'android' ? 46 : 56,
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsShortcut: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(212,176,94,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  body: {
    paddingHorizontal: 18,
    marginTop: -18,
  },
  calendarCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    elevation: 2,
  },
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  calMonth: {
    fontSize: 18,
    fontWeight: '700',
    color: C.text,
  },
  calNavRow: {
    flexDirection: 'row',
    gap: 4,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekLabel: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: C.muted,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: C.green,
  },
  daySelected: {
    backgroundColor: C.green,
  },
  dayText: {
    fontSize: 15,
    color: C.text,
  },
  dayTodayText: {
    fontWeight: '700',
    color: C.green,
  },
  daySelectedText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 3,
    backgroundColor: 'transparent',
  },
  calFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  legendText: {
    fontSize: 12,
    color: C.green,
    fontWeight: '600',
  },
  todayFooterText: {
    fontSize: 12,
    color: C.muted,
  },
  listSection: {
    marginTop: 22,
  },
  dayTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: C.text,
  },
  dayCount: {
    fontSize: 13,
    color: C.muted,
    marginTop: 4,
    marginBottom: 14,
  },
  swipeContainer: {
    position: 'relative',
    marginBottom: 12,
    borderRadius: 18,
    overflow: 'hidden',
  },
  deleteSwipeWrap: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: DELETE_WIDTH,
  },
  deleteSwipeBtn: {
    flex: 1,
    backgroundColor: C.danger,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    gap: 4,
  },
  deleteSwipeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  consultCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeCol: {
    width: 64,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: C.border,
    alignItems: 'center',
  },
  startTime: {
    fontSize: 18,
    fontWeight: '700',
    color: C.green,
  },
  endTime: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  infoCol: {
    flex: 1,
  },
  consultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text,
  },
  consultMeta: {
    fontSize: 13,
    color: C.muted,
    marginTop: 4,
  },
  consultSub: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  editBtn: {
    width: 42,
    height: 46,
    borderRadius: 12,
    backgroundColor: C.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    marginTop: 10,
    height: 54,
    borderRadius: 16,
    backgroundColor: C.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});