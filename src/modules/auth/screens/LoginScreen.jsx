import React, { useState, useEffect } from 'react';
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
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { biometricService } from '../services/biometricService';
import api from '../../../services/api';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [biometricReady, setBiometricReady] = useState(false);

  useEffect(() => {
    async function checkBiometric() {
      const available = await biometricService.isAvailable();
      const enabled = await biometricService.isEnabled();
      setBiometricReady(available && enabled);
    }
    checkBiometric();
  }, []);

  async function persistAndNavigate(token, user) {
    if (token) {
      await AsyncStorage.setItem('@nutrysan:token', token);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    }

    if (user) {
      await AsyncStorage.setItem('@nutrysan:user', JSON.stringify(user));
      await AsyncStorage.setItem(
        '@nutrysan:user_profile',
        JSON.stringify({
          id: user.id || null,
          fullName: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          roleTitle: user.role_title || 'Consultor(a) sanitário(a)',
          expertiseArea: user.expertise_area || '',
          avatarUri: user.avatar_url || null,
          role: user.role || null,
          status: user.status || null,
          pendingFields: 0,
        })
      );
    }

    if (user?.role === 'ADMIN') {
      navigation.reset({
        index: 0,
        routes: [{ name: 'AdminOverview', params: { user } }],
      });
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home', params: { user } }],
      });
    }
  }

  async function handleLogin() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }

    try {
      setLoading(true);
      const data = await authService.login(cleanEmail, password);

      if (data?.token && data?.user) {
        const available = await biometricService.isAvailable();
        if (available) {
          await biometricService.saveSession(data.token, data.user);
        }
      }

      await persistAndNavigate(data?.token, data?.user);
    } catch (error) {
      const apiMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        'Não foi possível entrar. Verifique seus dados ou a conexão com o servidor.';
      Alert.alert('Erro no acesso', apiMessage);
    } finally {
      setLoading(false);
    }
  }

  async function handleBiometricLogin() {
    try {
      const ok = await biometricService.authenticate();
      if (!ok) return;

      const saved = await biometricService.getSavedSession();
      if (!saved?.token || !saved?.user) {
        Alert.alert(
          'Acesso por digital',
          'Entre com seu e-mail e senha uma vez para ativar a digital.'
        );
        setBiometricReady(false);
        return;
      }

      await persistAndNavigate(saved.token, saved.user);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível validar sua digital.');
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
        source={require('../../../../assets/Gravura.png')}
        style={styles.topGraphic}
        resizeMode="contain"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../../assets/AssinaturaNutrysanB.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Linha divisória com losango dourado */}
        <View style={styles.topDividerContainer}>
          <View style={styles.dividerLine} />
          <View style={styles.diamond} />
          <View style={styles.dividerLine} />
        </View>

        {/* Título */}
        <Text style={styles.title}>Acesse sua conta</Text>

        {/* Campo E-mail */}
        <Text style={styles.label}>E-mail</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={20}
            color="#C9A85C"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="seu@email.com.br"
            placeholderTextColor="#8FA7AF"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Campo Senha */}
        <Text style={styles.label}>Senha</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color="#8FA7AF"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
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
              color="#C9A85C"
            />
          </TouchableOpacity>
        </View>

        {/* Esqueci minha senha */}
        <TouchableOpacity
          style={styles.forgotButton}
          onPress={() =>
            Alert.alert('Recuperar senha', 'Tela de recuperação em breve.')
          }
        >
          <Text style={styles.forgotText}>Esqueci minha senha</Text>
        </TouchableOpacity>

        {/* Botão Entrar */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          <View style={styles.buttonSpacer} />
          <Text style={styles.loginButtonText}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Text>
          <Ionicons
            name="arrow-forward"
            size={22}
            color="#0B343E"
            style={styles.loginButtonArrow}
          />
        </TouchableOpacity>

        {/* Botão Entrar com digital (aparece após o primeiro login) */}
        {biometricReady && (
          <TouchableOpacity
            style={styles.biometricButton}
            onPress={handleBiometricLogin}
            activeOpacity={0.8}
          >
            <Ionicons name="finger-print-outline" size={22} color="#D4B05E" />
            <Text style={styles.biometricButtonText}>Entrar com digital</Text>
          </TouchableOpacity>
        )}

        {/* Divisor "ou" */}
        <View style={styles.orContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.orText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Botão Google */}
        <TouchableOpacity
          style={styles.socialButton}
          onPress={() => Alert.alert('Google', 'Login com Google em breve.')}
          activeOpacity={0.8}
        >
          <View style={styles.socialIconWrapper}>
            <FontAwesome name="google" size={20} color="#FAF8F3" />
          </View>
          <Text style={styles.socialButtonText}>Entrar com Google</Text>
        </TouchableOpacity>

        {/* Botão Apple */}
        <TouchableOpacity
          style={styles.socialButton}
          onPress={() => Alert.alert('Apple', 'Login com Apple em breve.')}
          activeOpacity={0.8}
        >
          <View style={styles.socialIconWrapper}>
            <FontAwesome name="apple" size={22} color="#FAF8F3" />
          </View>
          <Text style={styles.socialButtonText}>Entrar com Apple</Text>
        </TouchableOpacity>

        {/* Rodapé Criar Conta */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Ainda não tem conta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>Criar conta</Text>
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
    width: width * 0.48,
    height: height * 0.28,
    opacity: 0.2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 32,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: width * 0.42,
    height: 110,
  },
  topDividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  diamond: {
    width: 7,
    height: 7,
    backgroundColor: '#D4B05E',
    transform: [{ rotate: '45deg' }],
    marginHorizontal: 14,
  },
  title: {
    fontSize: 30,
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
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#FAF8F3',
    fontSize: 15,
  },
  eyeButton: {
    padding: 4,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 26,
  },
  forgotText: {
    color: '#D4B05E',
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#FAF8F3',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  buttonSpacer: {
    width: 22,
  },
  loginButtonText: {
    color: '#0B343E',
    fontSize: 17,
    fontWeight: 'bold',
  },
  loginButtonArrow: {
    width: 22,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 176, 94, 0.55)',
    backgroundColor: 'rgba(212, 176, 94, 0.1)',
    marginBottom: 20,
  },
  biometricButtonText: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: 'bold',
  },
  orContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  orText: {
    color: '#A5B8BE',
    marginHorizontal: 14,
    fontSize: 14,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    marginBottom: 14,
    position: 'relative',
  },
  socialIconWrapper: {
    position: 'absolute',
    left: 20,
  },
  socialButtonText: {
    color: '#FAF8F3',
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  footerText: {
    color: '#C7D5D9',
    fontSize: 15,
  },
  footerLink: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: 'bold',
  },
});