import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function RegisterStep2Screen({ navigation, route }) {
  // Dados recebidos da Etapa 1
  const step1Data = route.params || {};

  const [tradeName, setTradeName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [phone, setPhone] = useState('');

  // Máscara automática para CNPJ (00.000.000/0000-00)
  function formatCnpj(text) {
    const cleaned = text.replace(/\D/g, '').slice(0, 14);
    let formatted = cleaned;
    if (cleaned.length > 12) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8, 12)}-${cleaned.slice(12)}`;
    } else if (cleaned.length > 8) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8)}`;
    } else if (cleaned.length > 5) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5)}`;
    } else if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
    }
    setCnpj(formatted);
  }

  // Máscara automática para WhatsApp ((00) 00000-0000)
  function formatWhatsapp(text) {
    const cleaned = text.replace(/\D/g, '').slice(0, 11);
    let formatted = cleaned;
    if (cleaned.length > 7) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    } else if (cleaned.length > 2) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    } else if (cleaned.length > 0) {
      formatted = `(${cleaned}`;
    }
    setWhatsapp(formatted);
  }

  // Máscara automática para Telefone fixo ((00) 0000-0000)
  function formatPhone(text) {
    const cleaned = text.replace(/\D/g, '').slice(0, 10);
    let formatted = cleaned;
    if (cleaned.length > 6) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    } else if (cleaned.length > 2) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    } else if (cleaned.length > 0) {
      formatted = `(${cleaned}`;
    }
    setPhone(formatted);
  }

  function handleContinue() {
    if (
      !tradeName.trim() ||
      cnpj.length < 18 ||
      !responsibleName.trim() ||
      !companyEmail.trim() ||
      whatsapp.length < 15
    ) {
      Alert.alert(
        'Atenção',
        'Preencha todos os campos obrigatórios corretamente para continuar.'
      );
      return;
    }

    const combinedData = {
      ...step1Data,
      tradeName,
      cnpj,
      responsibleName,
      companyEmail,
      whatsapp,
      phone,
    };

    navigation.navigate('RegisterStep3', combinedData);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" backgroundColor="#0B343E" />

      {/* Gravura decorativa no canto superior direito */}
      <Image
        source={require('../../../../assets/Gravura_2.png')}
        style={styles.topGraphic}
        resizeMode="contain"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabeçalho com botão de voltar e logótipo */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#FAF8F3" />
          </TouchableOpacity>

          <Image
            source={require('../../../../assets/AssinaturaNutrysanB.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.headerSpacer} />
        </View>

        {/* Indicador de progresso (Etapa 2 de 3) */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Criar conta</Text>
            <Text style={styles.progressStep}>Etapa 2 de 3</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
            <View style={styles.progressSegment} />
          </View>
        </View>

        {/* Título */}
        <Text style={styles.title}>Informações sobre{'\n'}sua empresa</Text>

        {/* Nome fantasia */}
        <Text style={styles.label}>Nome fantasia</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome comercial da empresa"
          placeholderTextColor="#8FA7AF"
          autoCapitalize="words"
          value={tradeName}
          onChangeText={setTradeName}
        />

        {/* CNPJ */}
        <Text style={styles.label}>CNPJ</Text>
        <TextInput
          style={styles.input}
          placeholder="Informe o CNPJ"
          placeholderTextColor="#8FA7AF"
          keyboardType="numeric"
          maxLength={18}
          value={cnpj}
          onChangeText={formatCnpj}
        />

        {/* Nome do responsável principal */}
        <Text style={styles.label}>Nome do responsável principal</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome completo do responsável"
          placeholderTextColor="#8FA7AF"
          autoCapitalize="words"
          value={responsibleName}
          onChangeText={setResponsibleName}
        />

        {/* E-mail da empresa */}
        <Text style={styles.label}>E-mail da empresa</Text>
        <TextInput
          style={styles.input}
          placeholder="contato@empresa.com.br"
          placeholderTextColor="#8FA7AF"
          keyboardType="email-address"
          autoCapitalize="none"
          value={companyEmail}
          onChangeText={setCompanyEmail}
        />

        {/* WhatsApp de contato */}
        <Text style={styles.label}>WhatsApp de contato</Text>
        <TextInput
          style={styles.input}
          placeholder="(00) 00000-0000"
          placeholderTextColor="#8FA7AF"
          keyboardType="phone-pad"
          maxLength={15}
          value={whatsapp}
          onChangeText={formatWhatsapp}
        />

        {/* Telefone (opcional) */}
        <Text style={styles.label}>Telefone (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="(00) 0000-0000"
          placeholderTextColor="#8FA7AF"
          keyboardType="phone-pad"
          maxLength={14}
          value={phone}
          onChangeText={formatPhone}
        />

        {/* Botão Continuar */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <View style={styles.buttonSpacer} />
            <Text style={styles.continueButtonText}>Continuar</Text>
            <Ionicons
              name="arrow-forward"
              size={22}
              color="#0B343E"
              style={styles.continueButtonArrow}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B343E',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -15,
    width: width * 0.45,
    height: height * 0.25,
    opacity: 0.2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.34,
    height: 82,
  },
  headerSpacer: {
    width: 44,
  },
  progressSection: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  progressStep: {
    fontSize: 14,
    fontWeight: '500',
    color: '#D4B05E',
  },
  progressBarContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  progressSegmentActive: {
    backgroundColor: '#D4B05E',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 22,
    lineHeight: 34,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FAF8F3',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 10,
    height: 52,
    paddingHorizontal: 16,
    color: '#FAF8F3',
    fontSize: 15,
    marginBottom: 16,
  },
  buttonWrapper: {
    marginTop: 18,
  },
  continueButton: {
    backgroundColor: '#FAF8F3',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  buttonSpacer: {
    width: 22,
  },
  continueButtonText: {
    color: '#0B343E',
    fontSize: 17,
    fontWeight: 'bold',
  },
  continueButtonArrow: {
    width: 22,
  },
});