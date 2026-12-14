import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import { useAppAlert } from '../../../shared/context/AlertContext';

const LEAD_TIME_OPTIONS = [
  '15 minutos antes',
  '30 minutos antes',
  '1 hora antes',
  '2 horas antes',
  '1 dia antes',
];

function CustomToggle({ value, onToggle, disabled = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => !disabled && onToggle(!value)}
      style={[
        styles.toggleTrack,
        value ? styles.toggleTrackOn : styles.toggleTrackOff,
        disabled && styles.toggleDisabled,
      ]}
    >
      <View
        style={[
          styles.toggleThumb,
          value ? styles.toggleThumbOn : styles.toggleThumbOff,
        ]}
      />
    </TouchableOpacity>
  );
}

export default function NotificationPreferencesScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();

  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [pushEnabled, setPushEnabled] = useState(true);
  const [scheduledVisits, setScheduledVisits] = useState(true);
  const [actionDeadlines, setActionDeadlines] = useState(true);
  const [ongoingInspections, setOngoingInspections] = useState(false);
  const [documentsAlerts, setDocumentsAlerts] = useState(true);

  const [leadTime, setLeadTime] = useState('30 minutos antes');
  const [modalVisible, setModalVisible] = useState(false);

  const ALERT_TYPES = [
    {
      id: 'visits',
      title: 'Visitas agendadas',
      subtitle: 'Lembretes antes de cada consultoria',
      value: scheduledVisits,
      onChange: setScheduledVisits,
    },
    {
      id: 'deadlines',
      title: 'Prazos de ações',
      subtitle: 'Ações próximas ao vencimento',
      value: actionDeadlines,
      onChange: setActionDeadlines,
    },
    {
      id: 'inspections',
      title: 'Inspeções em andamento',
      subtitle: 'Lembretes para continuar checklists',
      value: ongoingInspections,
      onChange: setOngoingInspections,
    },
    {
      id: 'documents',
      title: 'Documentos',
      subtitle: 'Novos arquivos e atualizações',
      value: documentsAlerts,
      onChange: setDocumentsAlerts,
    },
  ];

  function handleSavePreferences() {
    showAlert({
      type: 'success',
      title: 'Preferências salvas',
      message: `Suas configurações de avisos e lembrete (**${leadTime}**) foram atualizadas com sucesso.`,
      primaryText: 'Voltar ao perfil',
      onPrimary: () => navigation.goBack(),
      secondaryText: 'Continuar ajustando',
    });
  }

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
          title="Notificações"
          subtitle="Preferências de avisos e lembretes"
        />

        <View style={styles.body}>
          <View style={styles.channelCard}>
            <Text style={styles.channelLabel}>CANAL DE RECEBIMENTO</Text>

            <View style={styles.switchRow}>
              <View style={styles.switchTextContent}>
                <Text style={styles.itemTitle}>Notificações no celular</Text>
                <Text style={styles.itemSubtitle}>
                  Receber avisos neste dispositivo
                </Text>
              </View>

              <CustomToggle value={pushEnabled} onToggle={setPushEnabled} />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Tipos de aviso</Text>

          <View
            style={[styles.groupCard, !pushEnabled && styles.groupCardDisabled]}
          >
            {ALERT_TYPES.map((item, index) => (
              <View key={item.id}>
                <View style={styles.switchRow}>
                  <View style={styles.switchTextContent}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                  </View>

                  <CustomToggle
                    value={pushEnabled ? item.value : false}
                    onToggle={item.onChange}
                    disabled={!pushEnabled}
                  />
                </View>

                {index < ALERT_TYPES.length - 1 && (
                  <View style={styles.itemDivider} />
                )}
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Lembrete de visita</Text>

          <TouchableOpacity
            style={styles.leadTimeCard}
            activeOpacity={0.75}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.leadTimeLabel}>Antecedência</Text>
            <Text style={styles.leadTimeValue}>{leadTime}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            activeOpacity={0.85}
            onPress={handleSavePreferences}
          >
            <Text style={styles.saveButtonText}>Salvar preferências</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Antecedência do lembrete</Text>

            {LEAD_TIME_OPTIONS.map((option) => {
              const isSelected = option === leadTime;
              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setLeadTime(option);
                    setModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionTextSelected,
                    ]}
                  >
                    {option}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={currentEstablishment}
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
    paddingBottom: 24,
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -30,
  },
  channelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  channelLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5E6E73',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 6,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  groupCardDisabled: {
    opacity: 0.55,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  switchTextContent: {
    flex: 1,
    paddingRight: 14,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 3,
  },
  itemSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#F0F1EC',
  },
  toggleTrack: {
    width: 50,
    height: 28,
    borderRadius: 14,
    padding: 3,
    justifyContent: 'center',
  },
  toggleTrackOn: {
    backgroundColor: '#1E6B5C',
    alignItems: 'flex-end',
  },
  toggleTrackOff: {
    backgroundColor: '#D6DDD9',
    alignItems: 'flex-start',
  },
  toggleDisabled: {
    opacity: 0.6,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbOn: {},
  toggleThumbOff: {},
  leadTimeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  leadTimeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  leadTimeValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  saveButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  modalOptionSelected: {
    backgroundColor: '#E6F4EE',
  },
  modalOptionText: {
    fontSize: 15,
    color: '#0B343E',
  },
  modalOptionTextSelected: {
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
});