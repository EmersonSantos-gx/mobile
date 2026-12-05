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

export default function RegisterStep3Screen({ navigation, route }) {
  // Dados acumulados das Etapas 1 e 2
  const previousData = route.params || {};

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validações em tempo real dos requisitos da senha
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);

  async function handleCreateAccount() {
    if (!hasLetters || !hasNumbers || !hasSpecialChar) {
      Alert.alert(
        'Atenção',
        'A senha deve incluir letras, números e pelo menos um caractere especial (como !, @ ou #).'
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Atenção', 'As senhas não coincidem. Verifique e tente novamente.');
      return;
    }

    const finalPayload = {
      ...previousData,
      password,
    };

   try {
      setLoading(true);
      // Quando ligarmos à API, vamos enviar finalPayload para o authService.register(...)
      console.log('Dados completos para registo:', finalPayload);

      navigation.navigate('ConfirmEmail', {
        email: previousData.email || previousData.companyEmail || '',
      });
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível criar a conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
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

        {/* Indicador de progresso (Etapa 3 de 3) */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Criar conta</Text>
            <Text style={styles.progressStep}>Etapa 3 de 3</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
            <View style={[styles.progressSegment, styles.progressSegmentActive]} />
          </View>
        </View>

        {/* Título */}
        <Text style={styles.title}>Segurança</Text>

        {/* Campo Senha */}
        <Text style={styles.label}>Senha</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Crie sua senha"
            placeholderTextColor="#8FA7AF"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#D4B05E"
            />
          </TouchableOpacity>
        </View>

        {/* Requisitos da senha */}
        <View style={styles.rulesContainer}>
          <Text style={styles.rulesTitle}>Inclua na sua senha</Text>

          <View style={styles.ruleItem}>
            <View style={[styles.ruleDot, hasLetters && styles.ruleDotValid]} />
            <Text style={[styles.ruleText, hasLetters && styles.ruleTextValid]}>
              Letras
            </Text>
          </View>

          <View style={styles.ruleItem}>
            <View style={[styles.ruleDot, hasNumbers && styles.ruleDotValid]} />
            <Text style={[styles.ruleText, hasNumbers && styles.ruleTextValid]}>
              Números
            </Text>
          </View>

          <View style={styles.ruleItem}>
            <View style={[styles.ruleDot, hasSpecialChar && styles.ruleDotValid]} />
            <Text style={[styles.ruleText, hasSpecialChar && styles.ruleTextValid]}>
              Um caractere especial, como !, @ ou #
            </Text>
          </View>
        </View>

        {/* Campo Confirme a senha */}
        <Text style={styles.label}>Confirme a senha</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Repita sua senha"
            placeholderTextColor="#8FA7AF"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#D4B05E"
            />
          </TouchableOpacity>
        </View>

        {/* Botão Criar conta */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateAccount}
            disabled={loading}
            activeOpacity={0.85}
          >
            <View style={styles.buttonSpacer} />
            <Text style={styles.createButtonText}>
              {loading ? 'A criar conta...' : 'Criar conta'}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={22}
              color="#0B343E"
              style={styles.createButtonArrow}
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 10,
    height: 54,
    paddingHorizontal: 16,
    marginBottom: 22,
  },
  input: {
    flex: 1,
    color: '#FAF8F3',
    fontSize: 15,
  },
  eyeButton: {
    padding: 4,
  },
  rulesContainer: {
    marginBottom: 26,
  },
  rulesTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 12,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ruleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D4B05E',
    marginRight: 10,
  },
  ruleDotValid: {
    backgroundColor: '#4ADE80',
  },
  ruleText: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  ruleTextValid: {
    color: '#FAF8F3',
    fontWeight: '500',
  },
  buttonWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    marginTop: 24,
  },
  createButton: {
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
  createButtonText: {
    color: '#0B343E',
    fontSize: 17,
    fontWeight: 'bold',
  },
  createButtonArrow: {
    width: 22,
  },
});