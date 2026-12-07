import React, { useState } from 'react';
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
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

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
  const [activeTab, setActiveTab] = useState('profile');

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
    Alert.alert(
      'Preferências salvas',
      'Suas configurações de notificações foram atualizadas com sucesso.'
    );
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

          {/* Topo: Logótipo + Voltar para Meu perfil */}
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
              <Ionicons name="arrow-back" size={17} color="#D4B05E" />
              <Text style={styles.backText}>Meu perfil</Text>
            </TouchableOpacity>
          </View>

          {/* Título e subtítulo */}
          <Text style={styles.title}>Notificações</Text>
          <Text style={styles.subtitle}>
            Preferências de avisos e lembretes
          </Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão: Canal de recebimento (sobreposto ao cabeçalho) */}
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

          {/* Seção: Tipos de aviso */}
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

          {/* Seção: Lembrete de visita */}
          <Text style={styles.sectionTitle}>Lembrete de visita</Text>

          <TouchableOpacity
            style={styles.leadTimeCard}
            activeOpacity={0.75}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.leadTimeLabel}>Antecedência</Text>
            <Text style={styles.leadTimeValue}>{leadTime}</Text>
          </TouchableOpacity>

          {/* Botão: Salvar preferências */}
          <TouchableOpacity
            style={styles.saveButton}
            activeOpacity={0.85}
            onPress={handleSavePreferences}
          >
            <Text style={styles.saveButtonText}>Salvar preferências</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal para escolher a antecedência */}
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

      {/* Barra de navegação inferior */}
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
                    selectedEstablishment: currentEstablishment,
                  });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', {
                    establishment: currentEstablishment,
                  });
                } else if (tab.id === 'profile') {
                  navigation.navigate('Profile', {
                    establishment: currentEstablishment,
                  });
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
    paddingBottom: 24,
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
    marginBottom: 18,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#D4B05E',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#C7D5D9',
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