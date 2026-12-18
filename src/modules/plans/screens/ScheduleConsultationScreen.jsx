import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  FlatList,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { plansService } from '../services/plansService';
import api from '../../../services/api';
import BottomTabBar from '../../../shared/components/BottomTabBar';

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

const REMINDERS = ['30 minutos antes', '1 hora antes', '1 dia antes'];

export default function ScheduleConsultationScreen({ navigation, route }) {
  const editing = route.params?.consultation || null;
  const routeEstablishment = route?.params?.establishment || null;

  const [establishments, setEstablishments] = useState([]);
  const [loadingEstablishments, setLoadingEstablishments] = useState(true);
  const [estModalVisible, setEstModalVisible] = useState(false);

  const [selectedEstablishment, setSelectedEstablishment] = useState(() => {
    if (editing?.establishmentId || editing?.establishmentName) {
      return {
        id: String(editing.establishmentId || ''),
        name: editing.establishmentName || 'Estabelecimento',
        address: editing.location || '',
        conformity: routeEstablishment?.conformity ?? 0,
      };
    }
    if (routeEstablishment?.id || routeEstablishment?.name) {
      return {
        id: String(routeEstablishment.id || ''),
        name: routeEstablishment.name || 'Estabelecimento',
        address: routeEstablishment.address || '',
        conformity: routeEstablishment.conformity ?? 0,
      };
    }
    return null;
  });

  const initialDate =
    editing?.date ||
    route.params?.initialDate ||
    new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(editing?.title || '');
  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState(editing?.startTime || '09:00');
  const [endTime, setEndTime] = useState(editing?.endTime || '10:30');
  const [modality, setModality] = useState(editing?.modality || 'PRESENCIAL');
  const [location, setLocation] = useState(
    editing?.location || routeEstablishment?.address || ''
  );
  const [meetingLink, setMeetingLink] = useState(editing?.meetingLink || '');
  const [consultant, setConsultant] = useState(editing?.consultant || '');

  const [showMore, setShowMore] = useState(
    Boolean(editing?.objective || editing?.checklistName)
  );
  const [objective, setObjective] = useState(editing?.objective || '');
  const [checklistName, setChecklistName] = useState(
    editing?.checklistName || ''
  );
  const [reminder, setReminder] = useState(editing?.reminder || '1 hora antes');
  const [saving, setSaving] = useState(false);

  const loadEstablishments = useCallback(async () => {
    try {
      setLoadingEstablishments(true);
      const { data } = await api.get('/establishments');
      const list = Array.isArray(data)
        ? data.map((item) => ({
            id: String(item.id),
            name: item.trade_name || item.name || 'Estabelecimento',
            address: [item.address, item.neighborhood, item.city]
              .filter(Boolean)
              .join(' · '),
            conformity: item.conformity_score ?? 0,
          }))
        : [];
      setEstablishments(list);

      setSelectedEstablishment((prev) => {
        if (prev?.id) {
          const found = list.find((e) => String(e.id) === String(prev.id));
          return found || prev;
        }
        return list[0] || null;
      });
    } catch {
      setEstablishments([]);
    } finally {
      setLoadingEstablishments(false);
    }
  }, []);

  useEffect(() => {
    loadEstablishments();
  }, [loadEstablishments]);

  function handleSelectEstablishment(item) {
    setSelectedEstablishment(item);
    setEstModalVisible(false);
    if (modality === 'PRESENCIAL' && item?.address && !editing) {
      setLocation(item.address);
    }
  }

  async function handleSave() {
    if (!selectedEstablishment?.name || !title.trim() || !date.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Selecione um estabelecimento e preencha o título e a data da consultoria.'
      );
      return;
    }

    if (modality === 'ONLINE' && !meetingLink.trim()) {
      Alert.alert(
        'Link obrigatório',
        'Informe o link da videoconferência para consultorias online.'
      );
      return;
    }

    try {
      setSaving(true);
      const saved = await plansService.saveConsultation({
        id: editing?.id,
        establishmentId: selectedEstablishment.id || '',
        establishmentName: selectedEstablishment.name,
        title: title.trim(),
        date: date.trim(),
        startTime: startTime.trim() || '09:00',
        endTime: endTime.trim() || '10:00',
        modality,
        location: modality === 'PRESENCIAL' ? location.trim() : '',
        meetingLink: modality === 'ONLINE' ? meetingLink.trim() : '',
        consultant: consultant.trim() || 'Equipe Nutrysan',
        objective: objective.trim(),
        checklistName: checklistName.trim(),
        reminder,
      });

      navigation.replace('ConsultationConfirmed', {
        consultation: saved,
        establishment: selectedEstablishment,
      });
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a consultoria.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor={C.header} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {editing ? 'Editar consultoria' : 'Agendar consultoria'}
          </Text>
          <Text style={styles.headerSub}>
            Defina data, formato e detalhes da visita.
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.label}>Estabelecimento</Text>
            <TouchableOpacity
              style={styles.selectBox}
              activeOpacity={0.8}
              onPress={() => {
                if (establishments.length > 0) {
                  setEstModalVisible(true);
                } else if (!loadingEstablishments) {
                  Alert.alert(
                    'Sem unidades cadastradas',
                    'Nenhum estabelecimento foi encontrado na sua conta.'
                  );
                }
              }}
            >
              <View style={styles.selectIconWrap}>
                <Ionicons name="storefront-outline" size={18} color={C.green} />
              </View>
              <Text
                style={[
                  styles.selectText,
                  !selectedEstablishment?.name && styles.selectPlaceholder,
                ]}
                numberOfLines={1}
              >
                {loadingEstablishments
                  ? 'Carregando estabelecimentos...'
                  : selectedEstablishment?.name ||
                    'Selecione o estabelecimento'}
              </Text>
              {loadingEstablishments ? (
                <ActivityIndicator size="small" color={C.green} />
              ) : (
                <Ionicons name="chevron-down" size={20} color={C.muted} />
              )}
            </TouchableOpacity>

            <Text style={styles.label}>Título da consultoria</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Visita técnica mensal"
              placeholderTextColor="#9AA6AD"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Data (AAAA-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2026-12-08"
              placeholderTextColor="#9AA6AD"
              value={date}
              onChangeText={setDate}
            />

            <View style={styles.rowTwo}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Início</Text>
                <TextInput
                  style={styles.input}
                  placeholder="09:00"
                  placeholderTextColor="#9AA6AD"
                  value={startTime}
                  onChangeText={setStartTime}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Término</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10:30"
                  placeholderTextColor="#9AA6AD"
                  value={endTime}
                  onChangeText={setEndTime}
                />
              </View>
            </View>

            <Text style={styles.label}>Modalidade</Text>
            <View style={styles.segmentRow}>
              {['PRESENCIAL', 'ONLINE'].map((mode) => {
                const active = modality === mode;
                return (
                  <TouchableOpacity
                    key={mode}
                    style={[styles.segmentBtn, active && styles.segmentActive]}
                    onPress={() => setModality(mode)}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name={
                        mode === 'ONLINE'
                          ? 'videocam-outline'
                          : 'location-outline'
                      }
                      size={18}
                      color={active ? '#FFFFFF' : C.text}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        active && styles.segmentTextActive,
                      ]}
                    >
                      {mode === 'ONLINE' ? 'Online' : 'Presencial'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {modality === 'PRESENCIAL' ? (
              <>
                <Text style={styles.label}>Local / Endereço</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Endereço da unidade"
                  placeholderTextColor="#9AA6AD"
                  value={location}
                  onChangeText={setLocation}
                />
              </>
            ) : (
              <>
                <Text style={styles.label}>Link da videoconferência</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://meet.google.com/..."
                  placeholderTextColor="#9AA6AD"
                  autoCapitalize="none"
                  value={meetingLink}
                  onChangeText={setMeetingLink}
                />
              </>
            )}

            <Text style={styles.label}>Consultora responsável</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome da consultora"
              placeholderTextColor="#9AA6AD"
              value={consultant}
              onChangeText={setConsultant}
            />
          </View>

          {/* Mais opções */}
          <TouchableOpacity
            style={styles.moreToggle}
            onPress={() => setShowMore((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text style={styles.moreToggleText}>Mais opções</Text>
            <Ionicons
              name={showMore ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={C.green}
            />
          </TouchableOpacity>

          {showMore && (
            <View style={styles.card}>
              <Text style={styles.label}>Objetivo da visita</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Descreva os pontos principais da consultoria..."
                placeholderTextColor="#9AA6AD"
                multiline
                value={objective}
                onChangeText={setObjective}
              />

              <Text style={styles.label}>Checklist vinculado</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome do modelo de checklist"
                placeholderTextColor="#9AA6AD"
                value={checklistName}
                onChangeText={setChecklistName}
              />

              <Text style={styles.label}>Lembrete</Text>
              <View style={styles.chipsRow}>
                {REMINDERS.map((rem) => {
                  const active = reminder === rem;
                  return (
                    <TouchableOpacity
                      key={rem}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setReminder(rem)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {rem}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            disabled={saving}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.saveBtnText}>
                  {editing ? 'Salvar alterações' : 'Confirmar agendamento'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de seleção de estabelecimento */}
      <Modal
        visible={estModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEstModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setEstModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione o estabelecimento</Text>
            {establishments.length === 0 ? (
              <Text style={styles.modalEmptyText}>
                Nenhum estabelecimento cadastrado ainda.
              </Text>
            ) : (
              <FlatList
                data={establishments}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => {
                  const isSelected =
                    String(item.id) === String(selectedEstablishment?.id);
                  return (
                    <TouchableOpacity
                      style={[
                        styles.modalOption,
                        isSelected && styles.modalOptionSelected,
                      ]}
                      onPress={() => handleSelectEstablishment(item)}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text
                          style={[
                            styles.modalOptionText,
                            isSelected && styles.modalOptionTextSelected,
                          ]}
                        >
                          {item.name}
                        </Text>
                        {item.address ? (
                          <Text style={styles.modalOptionSub} numberOfLines={1}>
                            {item.address}
                          </Text>
                        ) : null}
                      </View>
                      {isSelected && (
                        <Ionicons name="checkmark" size={20} color={C.green} />
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="PlansSchedule"
        establishment={selectedEstablishment}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: C.header,
    paddingTop: Platform.OS === 'android' ? 46 : 56,
    paddingHorizontal: 20,
    paddingBottom: 22,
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
  scrollContent: {
    padding: 18,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text,
    marginBottom: 6,
    marginTop: 10,
  },
  selectBox: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE2DF',
    backgroundColor: '#FAF8F3',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: C.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: C.text,
  },
  selectPlaceholder: {
    color: '#9AA6AD',
    fontWeight: '400',
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE2DF',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    fontSize: 14,
    color: C.text,
  },
  textArea: {
    height: 88,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  rowTwo: {
    flexDirection: 'row',
    gap: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
    borderWidth: 1,
    borderColor: C.border,
  },
  chipActive: {
    backgroundColor: C.greenSoft,
    borderColor: C.green,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.muted,
  },
  chipTextActive: {
    color: C.green,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segmentBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE2DF',
    backgroundColor: '#FAF8F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  segmentActive: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  moreToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.greenSoft,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  moreToggleText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.green,
  },
  saveBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: C.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    maxHeight: '55%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: C.text,
    marginBottom: 14,
  },
  modalEmptyText: {
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    paddingVertical: 12,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  modalOptionSelected: {
    backgroundColor: C.greenSoft,
  },
  modalOptionText: {
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
  },
  modalOptionTextSelected: {
    fontWeight: 'bold',
    color: C.green,
  },
  modalOptionSub: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
});