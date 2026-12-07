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

export default function SecurityAccountScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('profile');

  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const userEmail = route?.params?.email || 'rafael.duarte@example.com';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function validatePassword(password) {
    const hasMinLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    return hasMinLength && hasLetter && hasNumber && hasSpecial;
  }

  function handleUpdatePassword() {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha todos os campos de senha.');
      return;
    }

    if (!validatePassword(newPassword)) {
      Alert.alert(
        'Senha fraca',
        'Use pelo menos 8 caracteres, com letras, números e um caractere especial.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Senhas diferentes', 'A confirmação não coincide com a nova senha.');
      return;
    }

    // Futuro: chamada à API Node.js (ex.: PUT /auth/password)
    Alert.alert('Senha atualizada', 'Sua senha foi alterada com sucesso.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  function handleLogout() {
    Alert.alert('Sair da conta', 'Deseja encerrar o acesso neste dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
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
            <Text style={styles.title}>Segurança e conta</Text>
            <Text style={styles.subtitle}>
              Credenciais e acesso ao aplicativo
            </Text>
          </View>

          {/* Corpo principal */}
          <View style={styles.body}>
            {/* Cartão: Conta conectada (sobreposto ao cabeçalho) */}
            <View style={styles.connectedCard}>
              <View style={styles.connectedHeader}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#1E6B5C"
                  style={styles.lockIcon}
                />
                <Text style={styles.connectedLabel}>CONTA CONECTADA</Text>
              </View>
              <Text style={styles.connectedEmail}>{userEmail}</Text>
            </View>

            {/* Secção: Alterar senha */}
            <Text style={styles.sectionTitle}>Alterar senha</Text>

            <View style={styles.formCard}>
              {/* Senha atual */}
              <Text style={styles.inputLabel}>Senha atual</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Digite a senha atual"
                  placeholderTextColor="#6C7D82"
                  secureTextEntry={!showCurrent}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowCurrent((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showCurrent ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#6C7D82"
                  />
                </TouchableOpacity>
              </View>

              {/* Nova senha */}
              <Text style={styles.inputLabel}>Nova senha</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Digite a nova senha"
                  placeholderTextColor="#6C7D82"
                  secureTextEntry={!showNew}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowNew((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showNew ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#6C7D82"
                  />
                </TouchableOpacity>
              </View>

              {/* Confirmar nova senha */}
              <Text style={styles.inputLabel}>Confirmar nova senha</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Repita a nova senha"
                  placeholderTextColor="#6C7D82"
                  secureTextEntry={!showConfirm}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowConfirm((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#6C7D82"
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.helperText}>
                Use pelo menos 8 caracteres, com letras, números e um caractere
                especial.
              </Text>
            </View>

            {/* Botão: Atualizar senha */}
            <TouchableOpacity
              style={styles.updateButton}
              activeOpacity={0.85}
              onPress={handleUpdatePassword}
            >
              <Text style={styles.updateButtonText}>Atualizar senha</Text>
            </TouchableOpacity>

            {/* Secção: Sessão */}
            <Text style={styles.sectionTitle}>Sessão</Text>

            <TouchableOpacity
              style={styles.sessionCard}
              activeOpacity={0.75}
              onPress={handleLogout}
            >
              <View style={styles.sessionIconBox}>
                <Ionicons name="log-out-outline" size={20} color="#1E6B5C" />
              </View>

              <View style={styles.sessionTextContent}>
                <Text style={styles.sessionTitle}>Sair da conta</Text>
                <Text style={styles.sessionSubtitle}>
                  Encerrar o acesso neste dispositivo
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={19} color="#4F6066" />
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
  connectedCard: {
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
  connectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  lockIcon: {
    marginRight: 8,
  },
  connectedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5E6E73',
    letterSpacing: 0.6,
  },
  connectedEmail: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4F6066',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F5F0',
    borderWidth: 1,
    borderColor: '#E2E4DD',
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#0B343E',
  },
  eyeButton: {
    paddingLeft: 8,
  },
  helperText: {
    fontSize: 13,
    color: '#5E6E73',
    lineHeight: 19,
    marginTop: 2,
  },
  updateButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  sessionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  sessionTextContent: {
    flex: 1,
    paddingRight: 8,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  sessionSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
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