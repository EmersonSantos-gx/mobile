import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  ActivityIndicator,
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

const SEGMENTS = [
  'Restaurante',
  'Cafeteria',
  'Padaria e Confeitaria',
  'Lanchonete',
  'Açougue / Casa de Carnes',
  'Supermercado / Hortifruti',
  'Cozinha Industrial',
  'Hotelaria / Pousada',
  'Outro',
];

const UF_LIST = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function formatCnpj(value) {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function formatCep(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2');
}

function formatTextCase(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/(^\w|\s\w)/g, (letter) => letter.toUpperCase());
}

export default function RegisterEstablishmentStep1Screen({
  navigation,
  route,
}) {
  const [activeTab, setActiveTab] = useState('profile');

  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [tradeName, setTradeName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [segment, setSegment] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [uf, setUf] = useState('');

  const [loadingCnpj, setLoadingCnpj] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);

  const [extraCnpjData, setExtraCnpjData] = useState({
    corporateName: '',
    cnae: '',
    phone: '',
  });

  const [segmentModalVisible, setSegmentModalVisible] = useState(false);
  const [ufModalVisible, setUfModalVisible] = useState(false);

  async function handleCnpjChange(text) {
    const formatted = formatCnpj(text);
    setCnpj(formatted);

    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 14) {
      try {
        setLoadingCnpj(true);
        const response = await fetch(
          `https://brasilapi.com.br/api/cnpj/v1/${digits}`
        );

        if (!response.ok) {
          Alert.alert(
            'CNPJ não encontrado',
            'Não foi possível localizar esse CNPJ. Verifique os números ou preencha os dados manualmente.'
          );
          return;
        }

        const data = await response.json();

        const fantasia = data.nome_fantasia?.trim();
        const razao = data.razao_social?.trim();

        if (fantasia || razao) {
          setTradeName(formatTextCase(fantasia || razao));
        }

        if (data.cep) {
          setCep(formatCep(String(data.cep)));
        }

        if (data.logradouro) {
          const ruaFormatada = formatTextCase(data.logradouro);
          const numero = data.numero ? `, ${data.numero}` : '';
          setStreet(`${ruaFormatada}${numero}`);
        }

        if (data.bairro) {
          setNeighborhood(formatTextCase(data.bairro));
        }

        if (data.municipio) {
          setCity(formatTextCase(data.municipio));
        }

        if (data.uf) {
          setUf(data.uf.toUpperCase());
        }

        setExtraCnpjData({
          corporateName: razao ? formatTextCase(razao) : '',
          cnae: data.cnae_fiscal
            ? `${data.cnae_fiscal} - ${data.cnae_fiscal_descricao || ''}`.trim()
            : '',
          phone: data.ddd_telefone_1 || '',
        });
      } catch (error) {
        // Caso esteja sem internet ou a API oscilar, permite preenchimento manual
      } finally {
        setLoadingCnpj(false);
      }
    }
  }

  async function handleCepChange(text) {
    const formatted = formatCep(text);
    setCep(formatted);

    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 8) {
      try {
        setLoadingCep(true);
        const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        const data = await response.json();

        if (!data.erro) {
          if (data.logradouro) setStreet(data.logradouro);
          if (data.bairro) setNeighborhood(data.bairro);
          if (data.localidade) setCity(data.localidade);
          if (data.uf) setUf(data.uf);
        }
      } catch (error) {
        // Caso esteja sem internet, o usuário preenche manualmente
      } finally {
        setLoadingCep(false);
      }
    }
  }

  function handleContinue() {
    if (!tradeName.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome fantasia da unidade.');
      return;
    }

    if (cnpj.replace(/\D/g, '').length < 14) {
      Alert.alert('CNPJ incompleto', 'Informe um CNPJ válido com 14 dígitos.');
      return;
    }

    if (!segment) {
      Alert.alert('Campo obrigatório', 'Selecione o tipo de estabelecimento.');
      return;
    }

    if (!street.trim() || !neighborhood.trim() || !city.trim() || !uf) {
      Alert.alert(
        'Endereço incompleto',
        'Preencha rua e número, bairro, cidade e UF.'
      );
      return;
    }

    const step1Data = {
      tradeName: tradeName.trim(),
      cnpj,
      segment,
      cep,
      street: street.trim(),
      neighborhood: neighborhood.trim(),
      city: city.trim(),
      uf,
      ...extraCnpjData,
    };

    navigation.navigate('RegisterEstablishmentStep2', {
      step1Data,
      establishment: currentEstablishment,
    });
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
          {/* Cabeçalho escuro */}
          <View style={styles.headerBackground}>
            <Image
              source={require('../../../../assets/Gravura_2.png')}
              style={styles.topGraphic}
              resizeMode="contain"
            />

            {/* Logótipo */}
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            {/* Voltar para Meu perfil */}
            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={18} color="#C7D5D9" />
              <Text style={styles.backText}>Meu perfil</Text>
            </TouchableOpacity>

            {/* Título */}
            <Text style={styles.title}>Cadastrar estabelecimento</Text>

            {/* Subtítulo + Indicador de etapa */}
            <View style={styles.stepRow}>
              <Text style={styles.subtitle}>Dados da unidade</Text>
              <Text style={styles.stepIndicator}>1 de 2</Text>
            </View>

            {/* Barra de progresso (2 etapas) */}
            <View style={styles.progressBarRow}>
              <View style={[styles.progressSegment, styles.progressActive]} />
              <View style={styles.progressSegment} />
            </View>
          </View>

          {/* Formulário */}
          <View style={styles.body}>
            <Text style={styles.label}>Nome fantasia</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do estabelecimento"
              placeholderTextColor="#6C7D82"
              value={tradeName}
              onChangeText={setTradeName}
            />

            <Text style={styles.label}>CNPJ</Text>
            <View style={styles.cepInputWrapper}>
              <TextInput
                style={styles.cepInput}
                placeholder="Informe o CNPJ"
                placeholderTextColor="#6C7D82"
                keyboardType="numeric"
                value={cnpj}
                onChangeText={handleCnpjChange}
                maxLength={18}
              />
              {loadingCnpj && (
                <ActivityIndicator size="small" color="#1E6B5C" />
              )}
            </View>

            <Text style={styles.label}>Tipo de estabelecimento</Text>
            <TouchableOpacity
              style={styles.selectInput}
              activeOpacity={0.75}
              onPress={() => setSegmentModalVisible(true)}
            >
              <Text
                style={[
                  styles.selectText,
                  !segment && styles.selectPlaceholder,
                ]}
              >
                {segment || 'Selecione o segmento'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#4F6066" />
            </TouchableOpacity>

            {/* Seção Endereço */}
            <Text style={styles.sectionTitle}>Endereço</Text>

            {/* Linha CEP + Rua e número */}
            <View style={styles.row}>
              <View style={styles.cepCol}>
                <Text style={styles.label}>CEP</Text>
                <View style={styles.cepInputWrapper}>
                  <TextInput
                    style={styles.cepInput}
                    placeholder="00000-000"
                    placeholderTextColor="#6C7D82"
                    keyboardType="numeric"
                    value={cep}
                    onChangeText={handleCepChange}
                    maxLength={9}
                  />
                  {loadingCep && (
                    <ActivityIndicator size="small" color="#1E6B5C" />
                  )}
                </View>
              </View>

              <View style={styles.streetCol}>
                <Text style={styles.label}>Rua e número</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Rua das Flores, 120"
                  placeholderTextColor="#6C7D82"
                  value={street}
                  onChangeText={setStreet}
                />
              </View>
            </View>

            <Text style={styles.label}>Bairro</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do bairro"
              placeholderTextColor="#6C7D82"
              value={neighborhood}
              onChangeText={setNeighborhood}
            />

            {/* Linha Cidade + UF */}
            <View style={styles.row}>
              <View style={styles.cityCol}>
                <Text style={styles.label}>Cidade</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nome da cidade"
                  placeholderTextColor="#6C7D82"
                  value={city}
                  onChangeText={setCity}
                />
              </View>

              <View style={styles.ufCol}>
                <Text style={styles.label}>UF</Text>
                <TouchableOpacity
                  style={styles.selectInput}
                  activeOpacity={0.75}
                  onPress={() => setUfModalVisible(true)}
                >
                  <Text
                    style={[
                      styles.selectText,
                      !uf && styles.selectPlaceholder,
                    ]}
                  >
                    {uf || 'UF'}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color="#4F6066" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Botão Continuar */}
            <TouchableOpacity
              style={styles.continueButton}
              activeOpacity={0.85}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>Continuar</Text>
              <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal: Tipo de estabelecimento */}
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
            <Text style={styles.modalTitle}>Tipo de estabelecimento</Text>
            <FlatList
              data={SEGMENTS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = item === segment;
                return (
                  <TouchableOpacity
                    style={[
                      styles.modalOption,
                      isSelected && styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      setSegment(item);
                      setSegmentModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        isSelected && styles.modalOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={20} color="#1E6B5C" />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal: UF */}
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
          <View style={[styles.modalContent, styles.ufModalContent]}>
            <Text style={styles.modalTitle}>Selecione o estado (UF)</Text>
            <FlatList
              data={UF_LIST}
              keyExtractor={(item) => item}
              numColumns={4}
              columnWrapperStyle={styles.ufGridRow}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = item === uf;
                return (
                  <TouchableOpacity
                    style={[
                      styles.ufChip,
                      isSelected && styles.ufChipSelected,
                    ]}
                    onPress={() => {
                      setUf(item);
                      setUfModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.ufChipText,
                        isSelected && styles.ufChipTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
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
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 26,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 22,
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
    marginBottom: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#C7D5D9',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#C7D5D9',
  },
  stepIndicator: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#D4B05E',
  },
  progressBarRow: {
    flexDirection: 'row',
    gap: 10,
  },
  progressSegment: {
    flex: 1,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressActive: {
    backgroundColor: '#D4B05E',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9DDD8',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 16,
  },
  selectInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9DDD8',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  selectText: {
    fontSize: 15,
    color: '#0B343E',
  },
  selectPlaceholder: {
    color: '#6C7D82',
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    marginTop: 8,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cepCol: {
    flex: 0.4,
  },
  cepInputWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9DDD8',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cepInput: {
    flex: 1,
    fontSize: 15,
    color: '#0B343E',
  },
  streetCol: {
    flex: 0.6,
  },
  cityCol: {
    flex: 0.72,
  },
  ufCol: {
    flex: 0.28,
  },
  continueButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  continueButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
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
    maxHeight: '65%',
  },
  ufModalContent: {
    maxHeight: '55%',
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
  ufGridRow: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  ufChip: {
    width: '22%',
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#F6F5F0',
    borderWidth: 1,
    borderColor: '#E2E4DD',
    alignItems: 'center',
  },
  ufChipSelected: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  ufChipText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  ufChipTextSelected: {
    color: '#D4B05E',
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