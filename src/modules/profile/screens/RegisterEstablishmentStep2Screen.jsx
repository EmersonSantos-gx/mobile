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
  KeyboardAvoidingView,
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

function formatMobile(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatLandline(value) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
}

export default function RegisterEstablishmentStep2Screen({
  navigation,
  route,
}) {
  const [activeTab, setActiveTab] = useState('profile');

  const step1Data = route?.params?.step1Data || {};
  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [responsibleName, setResponsibleName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(
    step1Data.phone ? formatLandline(String(step1Data.phone)) : ''
  );

  function handleRegister() {
    if (!responsibleName.trim()) {
      Alert.alert(
        'Campo obrigatório',
        'Informe o nome do responsável principal.'
      );
      return;
    }

    if (whatsapp.replace(/\D/g, '').length < 10) {
      Alert.alert(
        'WhatsApp inválido',
        'Informe um número de WhatsApp válido com DDD.'
      );
      return;
    }

    const emailTrimmed = email.trim();
    if (!emailTrimmed || !emailTrimmed.includes('@')) {
      Alert.alert(
        'E-mail inválido',
        'Informe um endereço de e-mail válido para o estabelecimento.'
      );
      return;
    }

    const newEstablishment = {
      id: String(Date.now()),
      ...step1Data,
      name: step1Data.tradeName || 'Novo Estabelecimento',
      type: step1Data.segment || 'Restaurante',
      city: step1Data.city
        ? `${step1Data.city}, ${step1Data.uf || ''}`
        : 'Maceió, AL',
      responsibleName: responsibleName.trim(),
      whatsapp,
      email: emailTrimmed,
      phone: phone.trim(),
      conformity: 100,
      pendingCount: 0,
    };

    // Futuro: chamada à API Node.js (POST /establishments)
    Alert.alert(
      'Estabelecimento cadastrado',
      `${newEstablishment.name} foi registado com sucesso.`,
      [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('ProfileEstablishments', {
              establishment: newEstablishment,
            }),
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

            {/* Voltar para Dados da unidade */}
            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={18} color="#C7D5D9" />
              <Text style={styles.backText}>Dados da unidade</Text>
            </TouchableOpacity>

            {/* Título */}
            <Text style={styles.title}>Cadastrar estabelecimento</Text>

            {/* Subtítulo + Indicador de etapa */}
            <View style={styles.stepRow}>
              <Text style={styles.subtitle}>Contato do responsável</Text>
              <Text style={styles.stepIndicator}>2 de 2</Text>
            </View>

            {/* Barra de progresso (2 de 2 completas) */}
            <View style={styles.progressBarRow}>
              <View style={[styles.progressSegment, styles.progressActive]} />
              <View style={[styles.progressSegment, styles.progressActive]} />
            </View>
          </View>

          {/* Formulário */}
          <View style={styles.body}>
            <Text style={styles.label}>Nome do responsável principal</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome completo"
              placeholderTextColor="#6C7D82"
              value={responsibleName}
              onChangeText={setResponsibleName}
            />

            <Text style={styles.label}>WhatsApp de contato</Text>
            <TextInput
              style={styles.input}
              placeholder="(00) 00000-0000"
              placeholderTextColor="#6C7D82"
              keyboardType="phone-pad"
              value={whatsapp}
              onChangeText={(text) => setWhatsapp(formatMobile(text))}
              maxLength={15}
            />

            <Text style={styles.label}>E-mail do estabelecimento</Text>
            <TextInput
              style={styles.input}
              placeholder="contato@empresa.com.br"
              placeholderTextColor="#6C7D82"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Telefone (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="(00) 0000-0000"
              placeholderTextColor="#6C7D82"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(text) => setPhone(formatLandline(text))}
              maxLength={14}
            />

            {/* Botão Cadastrar estabelecimento */}
            <TouchableOpacity
              style={styles.submitButton}
              activeOpacity={0.85}
              onPress={handleRegister}
            >
              <Text style={styles.submitButtonText}>
                Cadastrar estabelecimento
              </Text>
              <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
    flexGrow: 1,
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
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 28,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9DDD8',
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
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