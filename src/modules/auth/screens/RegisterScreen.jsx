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

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');

  // Máscara automática para CPF (000.000.000-00)
  function formatCpf(text) {
    const cleaned = text.replace(/\D/g, '').slice(0, 11);
    let formatted = cleaned;
    if (cleaned.length > 9) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9)}`;
    } else if (cleaned.length > 6) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
    } else if (cleaned.length > 3) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
    }
    setCpf(formatted);
  }

  // Máscara automática para Data de Nascimento (DD/MM/AAAA)
  function formatBirthDate(text) {
    const cleaned = text.replace(/\D/g, '').slice(0, 8);
    let formatted = cleaned;
    if (cleaned.length > 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
    } else if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    }
    setBirthDate(formatted);
  }

  function handleContinue() {
    if (!name.trim() || !email.trim() || cpf.length < 14 || birthDate.length < 10) {
      Alert.alert('Atenção', 'Preencha todos os campos corretamente para continuar.');
      return;
    }

    navigation.navigate('RegisterStep2', { name, email, cpf, birthDate });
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

          {/* Espaçador invisível para manter o logótipo perfeitamente centrado */}
          <View style={styles.headerSpacer} />
        </View>

        {/* Indicador de progresso (Etapa 1 de 3) */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Criar conta</Text>
            <Text style={styles.progressStep}>Etapa 1 de 3</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
            <View style={styles.progressSegment} />
            <View style={styles.progressSegment} />
          </View>
        </View>

        {/* Título */}
        <Text style={styles.title}>Informações pessoais</Text>

        {/* Campo Nome completo */}
        <Text style={styles.label}>Nome completo</Text>
        <TextInput
          style={styles.input}
          placeholder="Seu nome completo"
          placeholderTextColor="#8FA7AF"
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
        />

        {/* Campo E-mail */}
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          placeholder="voce@exemplo.com.br"
          placeholderTextColor="#8FA7AF"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        {/* Campo CPF */}
        <Text style={styles.label}>CPF</Text>
        <TextInput
          style={styles.input}
          placeholder="000.000.000-00"
          placeholderTextColor="#8FA7AF"
          keyboardType="numeric"
          maxLength={14}
          value={cpf}
          onChangeText={formatCpf}
        />

        {/* Campo Data de nascimento */}
        <Text style={styles.label}>Data de nascimento</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/AAAA"
          placeholderTextColor="#8FA7AF"
          keyboardType="numeric"
          maxLength={10}
          value={birthDate}
          onChangeText={formatBirthDate}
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
    marginBottom: 28,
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
    marginBottom: 28,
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
    marginBottom: 24,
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
    height: 54,
    paddingHorizontal: 16,
    color: '#FAF8F3',
    fontSize: 15,
    marginBottom: 20,
  },
  buttonWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    marginTop: 24,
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