import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';

const C = {
  header: '#0B343E',
  green: '#1E6B5C',
  greenSoft: '#E6F3EE',
  gold: '#D4B05E',
  bg: '#FAF8F3',
  text: '#0B343E',
  muted: '#5F7088',
  card: '#FFFFFF',
  border: '#ECE8DF',
};

function formatDateBR(dateStr) {
  if (!dateStr || !dateStr.includes('-')) return dateStr || '-';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export default function ConsultationConfirmedScreen({ navigation, route }) {
  const consultation = route.params?.consultation || {
    establishmentId: '1',
    establishmentName: 'Dev & Code',
    title: 'Visita técnica mensal',
    date: '2026-12-08',
    startTime: '09:00',
    endTime: '10:30',
    modality: 'PRESENCIAL',
    location: 'Rua Dr. Antônio Gouveia, 450 · Pajuçara, Maceió',
    meetingLink: '',
    consultant: 'Dra. Camila Nogueira',
    objective: 'Revisão de boas práticas na cozinha.',
    checklistName: 'Boas práticas de manipulação (RDC 216)',
    reminder: '1 hora antes',
  };

  const establishment = route?.params?.establishment || {
    id: consultation.establishmentId || '1',
    name: consultation.establishmentName || 'Dev & Code',
    conformity: 86,
  };

  const isOnline = consultation.modality === 'ONLINE';

  async function handleOpenLink() {
    if (!consultation.meetingLink) return;
    try {
      const supported = await Linking.canOpenURL(consultation.meetingLink);
      if (supported) {
        await Linking.openURL(consultation.meetingLink);
      } else {
        Alert.alert(
          'Link inválido',
          'Não foi possível abrir o link da reunião.'
        );
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o link da videoconferência.');
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor={C.header} />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() =>
            navigation.navigate('PlansSchedule', { establishment })
          }
          activeOpacity={0.75}
        >
          <Ionicons name="close" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agendamento confirmado</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de sucesso */}
        <View style={styles.successBox}>
          <View style={styles.successIconCircle}>
            <Ionicons name="checkmark" size={34} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>Consultoria agendada!</Text>
          <Text style={styles.successSub}>
            Os detalhes já foram salvos no seu plano de consultorias.
          </Text>
        </View>

        {/* Card de resumo */}
        <View style={styles.card}>
          <View style={styles.badgeRow}>
            <View style={styles.modalityBadge}>
              <Ionicons
                name={isOnline ? 'videocam-outline' : 'location-outline'}
                size={14}
                color={C.green}
              />
              <Text style={styles.modalityBadgeText}>
                {isOnline ? 'Online' : 'Presencial'}
              </Text>
            </View>
            <Text style={styles.unitTag}>{consultation.establishmentName}</Text>
          </View>

          <Text style={styles.consultTitle}>{consultation.title}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={C.green} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Data e horário</Text>
              <Text style={styles.infoValue}>
                {formatDateBR(consultation.date)} · {consultation.startTime} às{' '}
                {consultation.endTime}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={18} color={C.green} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Consultora responsável</Text>
              <Text style={styles.infoValue}>{consultation.consultant}</Text>
            </View>
          </View>

          {isOnline ? (
            <View style={styles.infoRow}>
              <Ionicons name="link-outline" size={18} color={C.green} />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Link da reunião</Text>
                <TouchableOpacity onPress={handleOpenLink}>
                  <Text style={styles.linkText}>
                    {consultation.meetingLink || 'Link não informado'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={C.green} />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Local da visita</Text>
                <Text style={styles.infoValue}>
                  {consultation.location || 'Endereço da unidade'}
                </Text>
              </View>
            </View>
          )}

          {Boolean(consultation.checklistName) && (
            <View style={styles.infoRow}>
              <Ionicons name="clipboard-outline" size={18} color={C.green} />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Checklist vinculado</Text>
                <Text style={styles.infoValue}>
                  {consultation.checklistName}
                </Text>
              </View>
            </View>
          )}

          {Boolean(consultation.objective) && (
            <View style={styles.infoRow}>
              <Ionicons
                name="document-text-outline"
                size={18}
                color={C.green}
              />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Objetivo</Text>
                <Text style={styles.infoValue}>{consultation.objective}</Text>
              </View>
            </View>
          )}

          {Boolean(consultation.reminder) && (
            <View style={[styles.infoRow, { marginBottom: 0 }]}>
              <Ionicons
                name="notifications-outline"
                size={18}
                color={C.green}
              />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Lembrete</Text>
                <Text style={styles.infoValue}>{consultation.reminder}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Botões de ação */}
        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('PlansSchedule', { establishment })
          }
        >
          <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>Ver na agenda</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('InspectionPreparation', {
              establishment,
              establishmentName: consultation.establishmentName,
              checklistName: consultation.checklistName,
            })
          }
        >
          <Ionicons name="clipboard-outline" size={20} color={C.green} />
          <Text style={styles.secondaryBtnText}>
            Abrir checklist vinculado
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.editLinkBtn}
          activeOpacity={0.75}
          onPress={() =>
            navigation.replace('ScheduleConsultation', {
              consultation,
              establishment,
            })
          }
        >
          <Ionicons name="pencil-outline" size={16} color={C.muted} />
          <Text style={styles.editLinkText}>Editar agendamento</Text>
        </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: C.header,
    paddingTop: Platform.OS === 'android' ? 46 : 56,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 28,
  },
  successBox: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 3,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.text,
  },
  successSub: {
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 18,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.greenSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  modalityBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.green,
  },
  unitTag: {
    fontSize: 13,
    fontWeight: '600',
    color: C.muted,
  },
  consultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.text,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: C.muted,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: C.text,
    marginTop: 2,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.green,
    textDecorationLine: 'underline',
    marginTop: 2,
  },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: C.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: C.greenSoft,
    borderWidth: 1,
    borderColor: '#CBE3DA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  secondaryBtnText: {
    color: C.green,
    fontSize: 15,
    fontWeight: '700',
  },
  editLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  editLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.muted,
  },
});