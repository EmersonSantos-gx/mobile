import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import { useAppAlert } from '../../../shared/context/AlertContext';
import api from '../../../services/api';

const SEGMENT_OPTIONS = [
  'Restaurante',
  'Padaria / Confeitaria',
  'Cafeteria',
  'Lanchonete / Fast-food',
  'Açougue / Peixaria',
  'Supermercado / Mercearia',
  'Cozinha Industrial / Catering',
  'Indústria de Alimentos',
  'Outro',
];

const UF_OPTIONS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function formatCnpj(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function formatCep(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2');
}

function formatPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export default function EditUnitScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const { showAlert } = useAppAlert();
  const unit = route?.params?.establishment || {};

  const [tradeName, setTradeName] = useState(
    unit.trade_name || unit.name || ''
  );
  const [corporateName, setCorporateName] = useState(
    unit.corporate_name || unit.corporateName || ''
  );
  const [cnpj, setCnpj] = useState(formatCnpj(unit.cnpj || ''));
  const [cnae, setCnae] = useState(unit.cnae || '');
  const [segment, setSegment] = useState(
    unit.segment || unit.type || 'Restaurante'
  );

  const [cep, setCep] = useState(formatCep(unit.cep || ''));
  const [street, setStreet] = useState(unit.street || '');
  const [neighborhood, setNeighborhood] = useState(unit.neighborhood || '');
  const [city, setCity] = useState(unit.city || '');
  const [uf, setUf] = useState((unit.uf || 'AL').toUpperCase());

  const [responsibleName, setResponsibleName] = useState(
    unit.responsible_name || unit.responsibleName || ''
  );
  const [whatsapp, setWhatsapp] = useState(
    formatPhone(unit.whatsapp || unit.phone || '')
  );

  const [loadingCep, setLoadingCep] = useState(false);
  const [saving, setSaving] = useState(false);
  const [segmentModalOpen, setSegmentModalOpen] = useState(false);
  const [ufModalOpen, setUfModalOpen] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  function scrollToBottomField() {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }

  async function lookupCep(cepDigits) {
    if (cepDigits.length !== 8) return;
    try {
      setLoadingCep(true);
      const response = await fetch(
        `https://viacep.com.br/ws/${cepDigits}/json/`
      );
      const data = await response.json();

      if (data?.erro) {
        showAlert({
          type: 'warning',
          title: 'CEP não encontrado',
          message:
            'Não localizamos esse CEP na base dos Correios. Confira os dígitos ou preencha o endereço manualmente.',
          primaryText: 'Entendi',
        });
        return;
      }

      if (data.logradouro) setStreet(data.logradouro);
      if (data.bairro) setNeighborhood(data.bairro);
      if (data.localidade) setCity(data.localidade);
      if (data.uf) setUf(String(data.uf).toUpperCase());
    } catch {
      showAlert({
        type: 'error',
        title: 'Falha ao consultar CEP',
        message:
          'Sem resposta do serviço de CEP no momento. Preencha o endereço manualmente.',
        primaryText: 'OK',
      });
    } finally {
      setLoadingCep(false);
    }
  }

  function handleCepChange(text) {
    const formatted = formatCep(text);
    setCep(formatted);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 8) {
      lookupCep(digits);
    }
  }

  async function handleSave() {
    if (!tradeName.trim()) {
      showAlert({
        type: 'warning',
        title: 'Nome obrigatório',
        message: 'Informe o nome fantasia da unidade antes de salvar.',
        primaryText: 'Corrigir',
      });
      return;
    }

    if (!unit?.id) {
      showAlert({
        type: 'error',
        title: 'Unidade inválida',
        message: 'Não foi possível identificar o registro da unidade.',
        primaryText: 'Voltar',
        onPrimary: () => navigation.goBack(),
      });
      return;
    }

    try {
      setSaving(true);
      const payload = {
        trade_name: tradeName.trim(),
        corporate_name: corporateName.trim() || null,
        cnpj: cnpj.trim() || null,
        cnae: cnae.trim() || null,
        segment: segment || 'Restaurante',
        cep: cep.trim() || null,
        street: street.trim() || null,
        neighborhood: neighborhood.trim() || null,
        city: city.trim() || null,
        uf: uf ? uf.trim().toUpperCase() : null,
        responsible_name: responsibleName.trim() || null,
        whatsapp: whatsapp.trim() || null,
        phone: whatsapp.trim() || null,
      };

      const { data } = await api.put(`/establishments/${unit.id}`, payload);

      const updatedEstablishment = {
        ...unit,
        ...data,
        id: String(data?.id || unit.id),
        name: data?.trade_name || payload.trade_name,
        trade_name: data?.trade_name || payload.trade_name,
        type: data?.segment || payload.segment,
        segment: data?.segment || payload.segment,
        corporateName: data?.corporate_name || payload.corporate_name || '',
        responsibleName:
          data?.responsible_name || payload.responsible_name || '',
      };

      showAlert({
        type: 'success',
        title: 'Unidade atualizada',
        message: `As alterações de **${updatedEstablishment.name}** foram salvas com sucesso.`,
        primaryText: 'Concluir',
        onPrimary: () =>
          navigation.navigate('ProfileEstablishments', {
            establishment: updatedEstablishment,
          }),
      });
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Erro ao salvar alterações',
        message:
          error.response?.data?.message ||
          'Não foi possível atualizar os dados da unidade. Tente novamente.',
        primaryText: 'Entendi',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                Math.max(insets.bottom, 28) +
                (keyboardHeight > 0 ? keyboardHeight * 0.55 : 24),
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader
            navigation={navigation}
            kicker="CADASTRO DA UNIDADE"
            title="Editar unidade"
            subtitle="Atualize os dados cadastrais, endereço via CEP e responsável"
          />

          <View style={styles.body}>
            {/* Bloco 1: Identificação */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Identificação do estabelecimento</Text>

              <Text style={styles.label}>Nome fantasia *</Text>
              <TextInput
                style={styles.input}
                value={tradeName}
                onChangeText={setTradeName}
                placeholder="Ex.: Restaurante Sabor do Mar"
                placeholderTextColor="#8B999E"
              />

              <Text style={styles.label}>Razão social</Text>
              <TextInput
                style={styles.input}
                value={corporateName}
                onChangeText={setCorporateName}
                placeholder="Ex.: Sabor do Mar Alimentos Ltda."
                placeholderTextColor="#8B999E"
              />

              <Text style={styles.label}>CNPJ</Text>
              <TextInput
                style={styles.input}
                value={cnpj}
                onChangeText={(t) => setCnpj(formatCnpj(t))}
                keyboardType="numeric"
                placeholder="00.000.000/0001-00"
                placeholderTextColor="#8B999E"
              />

              <Text style={styles.label}>Segmento / Categoria</Text>
              <TouchableOpacity
                style={styles.selectInput}
                activeOpacity={0.75}
                onPress={() => setSegmentModalOpen(true)}
              >
                <Text style={styles.selectText}>{segment}</Text>
                <Ionicons name="chevron-down" size={18} color="#5B6E74" />
              </TouchableOpacity>

              <Text style={styles.label}>CNAE principal</Text>
              <TextInput
                style={styles.input}
                value={cnae}
                onChangeText={setCnae}
                placeholder="Ex.: 5611-2/01"
                placeholderTextColor="#8B999E"
              />
            </View>

            {/* Bloco 2: Endereço com ApiCEP (ViaCEP) */}
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Endereço</Text>
                {loadingCep && (
                  <View style={styles.cepLoadingBadge}>
                    <ActivityIndicator size="small" color="#1E6B5C" />
                    <Text style={styles.cepLoadingText}>Buscando CEP...</Text>
                  </View>
                )}
              </View>

              <Text style={styles.label}>CEP (preenchimento automático)</Text>
              <View style={styles.cepRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={cep}
                  onChangeText={handleCepChange}
                  keyboardType="numeric"
                  maxLength={9}
                  placeholder="57000-000"
                  placeholderTextColor="#8B999E"
                />
                <TouchableOpacity
                  style={styles.cepSearchBtn}
                  activeOpacity={0.8}
                  disabled={loadingCep}
                  onPress={() => lookupCep(cep.replace(/\D/g, ''))}
                >
                  <Ionicons name="search" size={18} color="#D4B05E" />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Logradouro e número</Text>
              <TextInput
                style={styles.input}
                value={street}
                onChangeText={setStreet}
                placeholder="Rua, avenida, número"
                placeholderTextColor="#8B999E"
              />

              <Text style={styles.label}>Bairro</Text>
              <TextInput
                style={styles.input}
                value={neighborhood}
                onChangeText={setNeighborhood}
                placeholder="Bairro"
                placeholderTextColor="#8B999E"
              />

              <View style={styles.rowTwoCols}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Cidade</Text>
                  <TextInput
                    style={styles.input}
                    value={city}
                    onChangeText={setCity}
                    placeholder="Maceió"
                    placeholderTextColor="#8B999E"
                  />
                </View>

                <View style={{ width: 88 }}>
                  <Text style={styles.label}>UF</Text>
                  <TouchableOpacity
                    style={styles.selectInput}
                    activeOpacity={0.75}
                    onPress={() => setUfModalOpen(true)}
                  >
                    <Text style={styles.selectText}>{uf || 'AL'}</Text>
                    <Ionicons name="chevron-down" size={16} color="#5B6E74" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Bloco 3: Responsável */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Responsável na unidade</Text>

              <Text style={styles.label}>Nome do responsável</Text>
              <TextInput
                style={styles.input}
                value={responsibleName}
                onChangeText={setResponsibleName}
                placeholder="Nome completo"
                placeholderTextColor="#8B999E"
                onFocus={scrollToBottomField}
              />

              <Text style={styles.label}>WhatsApp / Telefone</Text>
              <TextInput
                style={[styles.input, { marginBottom: 0 }]}
                value={whatsapp}
                onChangeText={(t) => setWhatsapp(formatPhone(t))}
                keyboardType="phone-pad"
                placeholder="(82) 9 0000-0000"
                placeholderTextColor="#8B999E"
                onFocus={scrollToBottomField}
              />
            </View>

            {/* Botões de Ação */}
            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.7 }]}
              activeOpacity={0.85}
              disabled={saving}
              onPress={handleSave}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color="#D4B05E"
                  />
                  <Text style={styles.saveBtnText}>Salvar alterações</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              activeOpacity={0.75}
              disabled={saving}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal Seletor de Segmento */}
      <Modal
        visible={segmentModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSegmentModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSegmentModalOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Selecione o segmento</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {SEGMENT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={styles.modalOption}
                  onPress={() => {
                    setSegment(opt);
                    setSegmentModalOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      segment === opt && styles.modalOptionActive,
                    ]}
                  >
                    {opt}
                  </Text>
                  {segment === opt && (
                    <Ionicons name="checkmark" size={18} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal Seletor de UF */}
      <Modal
        visible={ufModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setUfModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setUfModalOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Estado (UF)</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {UF_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.modalOption}
                  onPress={() => {
                    setUf(item);
                    setUfModalOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      uf === item && styles.modalOptionActive,
                    ]}
                  >
                    {item}
                  </Text>
                  {uf === item && (
                    <Ionicons name="checkmark" size={18} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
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
    flexGrow: 1,
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 12,
  },
  cepLoadingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  cepLoadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E6B5C',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#384C52',
    marginBottom: 6,
  },
  input: {
    height: 46,
    backgroundColor: '#FAF8F3',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6C7',
    paddingHorizontal: 14,
    fontSize: 14.5,
    color: '#0B343E',
    marginBottom: 12,
  },
  selectInput: {
    height: 46,
    backgroundColor: '#FAF8F3',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6C7',
    paddingHorizontal: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 14.5,
    color: '#0B343E',
    fontWeight: '500',
  },
  cepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cepSearchBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTwoCols: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  saveBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '700',
  },
  cancelBtn: {
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  cancelBtnText: {
    color: '#5B6E74',
    fontSize: 14,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5DFD2',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 12,
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECE1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionText: {
    fontSize: 14.5,
    color: '#25393F',
  },
  modalOptionActive: {
    fontWeight: '700',
    color: '#1E6B5C',
  },
});