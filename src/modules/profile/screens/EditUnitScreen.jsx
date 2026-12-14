import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  Modal,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';

const SEGMENTS = [
  'Restaurante',
  'Bistrô',
  'Cafeteria',
  'Padaria',
  'Lanchonete',
  'Cozinha Industrial',
];

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function splitStreetAndNumber(rawStreet) {
  if (!rawStreet) return { streetName: '', number: '' };
  const parts = String(rawStreet).split(',');
  if (parts.length > 1) {
    return {
      streetName: parts[0].trim(),
      number: parts.slice(1).join(',').trim(),
    };
  }
  return { streetName: rawStreet.trim(), number: '' };
}

export default function EditUnitScreen({ navigation, route }) {
  const unit = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    corporateName: 'Dev & Code Alimentos Ltda.',
    cnpj: '00.000.000/0001-00',
    cnae: '5611-2/01',
    type: 'Restaurante',
    street: 'Rua das Palmeiras, 120',
    neighborhood: 'Pajuçara',
    city: 'Maceió',
    uf: 'AL',
    cep: '57030-000',
    responsibleName: 'Mariana Costa',
    whatsapp: '(82) 9 0000-0000',
    phone: '',
    email: 'contato@devcode.example',
    conformity: 86,
  };

  const parsedAddress = splitStreetAndNumber(unit.street);

  const [tradeName, setTradeName] = useState(unit.name || unit.trade_name || '');
  const [segment, setSegment] = useState(unit.type || unit.segment || 'Restaurante');
  const [corporateName, setCorporateName] = useState(
    unit.corporateName || unit.corporate_name || ''
  );
  const [cnpj, setCnpj] = useState(unit.cnpj || '');
  const [cnae, setCnae] = useState(unit.cnae || '');

  const [cep, setCep] = useState(unit.cep || '');
  const [neighborhood, setNeighborhood] = useState(unit.neighborhood || '');
  const [street, setStreet] = useState(parsedAddress.streetName);
  const [streetNumber, setStreetNumber] = useState(
    unit.streetNumber || parsedAddress.number
  );
  const [city, setCity] = useState(unit.city || '');
  const [uf, setUf] = useState(unit.uf || 'AL');

  const [responsibleName, setResponsibleName] = useState(
    unit.responsibleName || unit.responsible_name || ''
  );
  const [whatsapp, setWhatsapp] = useState(unit.whatsapp || '');
  const [phone, setPhone] = useState(unit.phone || '');
  const [email, setEmail] = useState(unit.email || '');

  const [segmentModalVisible, setSegmentModalVisible] = useState(false);
  const [ufModalVisible, setUfModalVisible] = useState(false);

  const subtitleText = [
    segment,
    [neighborhood, city ? `${city}${uf ? ` — ${uf}` : ''}` : null]
      .filter(Boolean)
      .join(', '),
  ]
    .filter(Boolean)
    .join(' · ');

  function handleSaveChanges() {
    if (!tradeName.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome fantasia da unidade.');
      return;
    }

    const fullStreet = streetNumber.trim()
      ? `${street.trim()}, ${streetNumber.trim()}`
      : street.trim();

    const updatedUnit = {
      ...unit,
      name: tradeName.trim(),
      trade_name: tradeName.trim(),
      type: segment,
      segment,
      corporateName: corporateName.trim(),
      corporate_name: corporateName.trim(),
      cnpj: cnpj.trim(),
      cnae: cnae.trim(),
      cep: cep.trim(),
      neighborhood: neighborhood.trim(),
      street: fullStreet,
      streetNumber: streetNumber.trim(),
      city: city.trim(),
      uf,
      responsibleName: responsibleName.trim(),
      responsible_name: responsibleName.trim(),
      whatsapp: whatsapp.trim(),
      phone: phone.trim(),
      email: email.trim(),
    };

    Alert.alert(
      'Alterações salvas',
      'Os dados da unidade foram atualizados com sucesso.',
      [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('UnitDetails', { establishment: updatedUnit }),
        },
      ]
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabeçalho padronizado com botão quadrado arredondado */}
          <ScreenHeader
            navigation={navigation}
            kicker={(tradeName || 'UNIDADE').toUpperCase()}
            title="Editar dados da unidade"
            subtitle={subtitleText}
          />

          <View style={styles.body}>
            {/* Cartão 1: Dados da empresa */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardIconBox}>
                  <Ionicons
                    name="storefront-outline"
                    size={20}
                    color="#1E6B5C"
                  />
                </View>
                <Text style={styles.cardTitle}>Dados da empresa</Text>
              </View>

              <View style={styles.twoColRow}>
                <View style={styles.colHalf}>
                  <Text style={styles.inputLabel}>Nome fantasia</Text>
                  <TextInput
                    style={styles.input}
                    value={tradeName}
                    onChangeText={setTradeName}
                    placeholder="Nome fantasia"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.inputLabel}>Segmento</Text>
                  <TouchableOpacity
                    style={styles.selectBox}
                    activeOpacity={0.75}
                    onPress={() => setSegmentModalVisible(true)}
                  >
                    <Text style={styles.selectText} numberOfLines={1}>
                      {segment}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#4F6066" />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.inputLabel}>Razão social</Text>
              <TextInput
                style={styles.input}
                value={corporateName}
                onChangeText={setCorporateName}
                placeholder="Razão social da empresa"
                placeholderTextColor="#7A8A8F"
              />

              <View style={[styles.twoColRow, { marginBottom: 0 }]}>
                <View style={{ flex: 1.25 }}>
                  <Text style={styles.inputLabel}>CNPJ</Text>
                  <TextInput
                    style={[styles.input, styles.lastInput]}
                    value={cnpj}
                    onChangeText={setCnpj}
                    placeholder="00.000.000/0001-00"
                    placeholderTextColor="#7A8A8F"
                    keyboardType="numeric"
                  />
                </View>

                <View style={{ flex: 0.95 }}>
                  <Text style={styles.inputLabel}>CNAE principal</Text>
                  <TextInput
                    style={[styles.input, styles.lastInput]}
                    value={cnae}
                    onChangeText={setCnae}
                    placeholder="5611-2/01"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>
              </View>
            </View>

            {/* Cartão 2: Endereço */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardIconBox}>
                  <Ionicons
                    name="location-outline"
                    size={20}
                    color="#1E6B5C"
                  />
                </View>
                <Text style={styles.cardTitle}>Endereço</Text>
              </View>

              <View style={styles.twoColRow}>
                <View style={{ flex: 0.9 }}>
                  <Text style={styles.inputLabel}>CEP</Text>
                  <TextInput
                    style={styles.input}
                    value={cep}
                    onChangeText={setCep}
                    placeholder="00000-000"
                    placeholderTextColor="#7A8A8F"
                    keyboardType="numeric"
                  />
                </View>

                <View style={{ flex: 1.3 }}>
                  <Text style={styles.inputLabel}>Bairro</Text>
                  <TextInput
                    style={styles.input}
                    value={neighborhood}
                    onChangeText={setNeighborhood}
                    placeholder="Bairro"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>
              </View>

              <View style={styles.twoColRow}>
                <View style={{ flex: 1.55 }}>
                  <Text style={styles.inputLabel}>Logradouro</Text>
                  <TextInput
                    style={styles.input}
                    value={street}
                    onChangeText={setStreet}
                    placeholder="Rua / Avenida"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>

                <View style={{ flex: 0.65 }}>
                  <Text style={styles.inputLabel}>Número</Text>
                  <TextInput
                    style={styles.input}
                    value={streetNumber}
                    onChangeText={setStreetNumber}
                    placeholder="Nº"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>
              </View>

              <View style={[styles.twoColRow, { marginBottom: 0 }]}>
                <View style={{ flex: 1.55 }}>
                  <Text style={styles.inputLabel}>Cidade</Text>
                  <TextInput
                    style={[styles.input, styles.lastInput]}
                    value={city}
                    onChangeText={setCity}
                    placeholder="Cidade"
                    placeholderTextColor="#7A8A8F"
                  />
                </View>

                <View style={{ flex: 0.65 }}>
                  <Text style={styles.inputLabel}>UF</Text>
                  <TouchableOpacity
                    style={styles.selectBox}
                    activeOpacity={0.75}
                    onPress={() => setUfModalVisible(true)}
                  >
                    <Text style={styles.selectText}>{uf}</Text>
                    <Ionicons name="chevron-down" size={16} color="#4F6066" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Cartão 3: Responsável e contato */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardIconBox}>
                  <Ionicons name="person-outline" size={20} color="#1E6B5C" />
                </View>
                <Text style={styles.cardTitle}>Responsável e contato</Text>
              </View>

              <Text style={styles.inputLabel}>Nome do responsável</Text>
              <TextInput
                style={styles.input}
                value={responsibleName}
                onChangeText={setResponsibleName}
                placeholder="Nome completo do responsável"
                placeholderTextColor="#7A8A8F"
              />

              <View style={styles.twoColRow}>
                <View style={styles.colHalf}>
                  <Text style={styles.inputLabel}>WhatsApp</Text>
                  <TextInput
                    style={styles.input}
                    value={whatsapp}
                    onChangeText={setWhatsapp}
                    placeholder="(00) 0 0000-0000"
                    placeholderTextColor="#7A8A8F"
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.inputLabel}>Telefone (opcional)</Text>
                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="(00) 0000-0000"
                    placeholderTextColor="#7A8A8F"
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>E-mail do estabelecimento</Text>
              <TextInput
                style={[styles.input, styles.lastInput]}
                value={email}
                onChangeText={setEmail}
                placeholder="contato@unidade.com.br"
                placeholderTextColor="#7A8A8F"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Botões de rodapé: Cancelar e Salvar alterações */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                activeOpacity={0.8}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                activeOpacity={0.85}
                onPress={handleSaveChanges}
              >
                <Ionicons name="checkmark" size={20} color="#D4B05E" />
                <Text style={styles.saveButtonText}>Salvar alterações</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de Segmento */}
      <Modal
        visible={segmentModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSegmentModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSegmentModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione o segmento</Text>
            {SEGMENTS.map((item) => {
              const selected = item === segment;
              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.modalOption,
                    selected && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setSegment(item);
                    setSegmentModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      selected && styles.modalOptionTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                  {selected && (
                    <Ionicons name="checkmark" size={19} color="#1E6B5C" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal de UF */}
      <Modal
        visible={ufModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUfModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setUfModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione a UF</Text>
            <ScrollView style={{ maxHeight: 280 }}>
              {UFS.map((stateUf) => {
                const selected = stateUf === uf;
                return (
                  <TouchableOpacity
                    key={stateUf}
                    style={[
                      styles.modalOption,
                      selected && styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      setUf(stateUf);
                      setUfModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        selected && styles.modalOptionTextSelected,
                      ]}
                    >
                      {stateUf}
                    </Text>
                    {selected && (
                      <Ionicons name="checkmark" size={19} color="#1E6B5C" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={unit}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -30,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colHalf: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F6066',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF8F3',
    borderWidth: 1,
    borderColor: '#DCD9CE',
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0B343E',
    marginBottom: 14,
  },
  lastInput: {
    marginBottom: 0,
  },
  selectBox: {
    backgroundColor: '#FAF8F3',
    borderWidth: 1,
    borderColor: '#DCD9CE',
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  selectText: {
    fontSize: 14,
    color: '#0B343E',
    flex: 1,
    marginRight: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  cancelButton: {
    flex: 0.85,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCD9CE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  saveButton: {
    flex: 1.45,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
    marginBottom: 12,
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