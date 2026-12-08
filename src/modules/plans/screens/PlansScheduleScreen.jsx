import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { plansService } from '../services/plansService';

const C = {
  header: '#0B343E',
  green: '#1E6B5C',
  greenSoft: '#E6F3EE',
  bg: '#FAF8F3',
  text: '#0B343E',
  muted: '#5F7088',
  card: '#FFFFFF',
  border: '#ECE8DF',
};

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

const TABS = [
  { id: 'Home', label: 'Início', icon: 'home-outline' },
  { id: 'InspectionPreparation', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'PlansSchedule', label: 'Planos', icon: 'calendar-outline' },
  { id: 'Documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'Profile', label: 'Perfil', icon: 'person-outline' },
];

const chaveData = (ano, mes, dia) =>
  `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

const mesmoDia = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function PlansScheduleScreen({ navigation }) {
  const hoje = useMemo(() => new Date(), []);
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [selecionado, setSelecionado] = useState(hoje);
  const [consultorias, setConsultorias] = useState([]);
  const [loading, setLoading] = useState(true);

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
    }, [carregarConsultorias])
  );

  const porData = useMemo(() => {
    const mapa = {};
    consultorias.forEach((c) => {
      const key = c.date || c.data;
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
    .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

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
              onPress={() => navigation.navigate('PendingActions')}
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
                  }`}
            </Text>

            {loading ? (
              <ActivityIndicator
                size="small"
                color={C.green}
                style={{ marginVertical: 20 }}
              />
            ) : (
              doDia.map((c) => (
                <View key={c.id} style={styles.consultCard}>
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
                    <Ionicons name="pencil-outline" size={20} color={C.green} />
                  </TouchableOpacity>
                </View>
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

      {/* Navegação inferior */}
      <View style={styles.bottomNav}>
        {TABS.map((tab) => {
          const ativo = tab.id === 'PlansSchedule';
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => {
                if (!ativo) navigation.navigate(tab.id);
              }}
            >
              <View style={[styles.tabIconBox, ativo && styles.tabIconActive]}>
                <Ionicons
                  name={tab.icon}
                  size={21}
                  color={ativo ? C.green : C.muted}
                />
              </View>
              <Text style={[styles.tabLabel, ativo && styles.tabLabelActive]}>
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
    backgroundColor: C.bg,
  },
  scrollContent: {
    paddingBottom: 110,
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
  consultCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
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
  bottomNav: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 6,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: C.border,
    elevation: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  tabIconBox: {
    width: 46,
    height: 32,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: C.greenSoft,
  },
  tabLabel: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  tabLabelActive: {
    color: C.green,
    fontWeight: '700',
  },
});