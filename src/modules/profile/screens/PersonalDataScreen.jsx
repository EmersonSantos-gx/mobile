import React, { useState, useEffect } from 'react';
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
import { profileService } from '../services/profileService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function PersonalDataScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('profile');

  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [avatarUri, setAvatarUri] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [expertiseArea, setExpertiseArea] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const data = await profileService.getProfile();
      setAvatarUri(data.avatarUri);
      setFullName(data.fullName);
      setEmail(data.email);
      setPhone(data.phone);
      setRoleTitle(data.roleTitle);
      setExpertiseArea(data.expertiseArea);
    }
    loadProfile();
  }, []);

  function handleChangePhoto() {
    profileService.openPhotoOptions((uri) => {
      setAvatarUri(uri);
    }, Boolean(avatarUri));
  }

  async function handleSaveChanges() {
    if (!fullName.trim() || !email.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha pelo menos o nome completo e o e-mail.'
      );
      return;
    }

    try {
      await profileService.saveProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        roleTitle: roleTitle.trim(),
        expertiseArea: expertiseArea.trim(),
        avatarUri,
      });

      Alert.alert(
        'Alterações salvas',
        'Seus dados e sua foto de perfil foram atualizados com sucesso.'
      );
    } catch (error) {
      Alert.alert(
        'Erro ao salvar',
        'Não foi possível salvar as alterações agora. Tente novamente.'
      );
    }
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
            <Text style={styles.title}>Dados pessoais e profissionais</Text>
            <Text style={styles.subtitle}>
              Identificação, contato e atuação profissional
            </Text>
          </View>

          {/* Corpo principal */}
          <View style={styles.body}>
            {/* Cartão da fotografia de perfil */}
            <View style={styles.photoCard}>
              <View style={styles.avatarContainer}>
                <TouchableOpacity
                  style={styles.avatarCircle}
                  activeOpacity={0.8}
                  onPress={handleChangePhoto}
                >
                  {avatarUri ? (
                    <Image
                      source={{ uri: avatarUri }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Ionicons
                      name="person-outline"
                      size={34}
                      color="#8FA7AF"
                    />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cameraButton}
                  activeOpacity={0.8}
                  onPress={handleChangePhoto}
                >
                  <Ionicons name="camera-outline" size={15} color="#FAF8F3" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleChangePhoto}
              >
                <Text style={styles.changePhotoText}>Alterar foto</Text>
              </TouchableOpacity>
            </View>

            {/* Secção: Dados pessoais */}
            <Text style={styles.sectionTitle}>Dados pessoais</Text>

            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Nome completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o nome completo"
                placeholderTextColor="#6C7D82"
                value={fullName}
                onChangeText={setFullName}
              />

              <Text style={styles.inputLabel}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o seu e-mail"
                placeholderTextColor="#6C7D82"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Text style={styles.inputLabel}>Telefone</Text>
              <TextInput
                style={[styles.input, styles.lastInput]}
                placeholder="(00) 0 0000-0000"
                placeholderTextColor="#6C7D82"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            {/* Secção: Atuação profissional */}
            <Text style={styles.sectionTitle}>Atuação profissional</Text>

            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Função</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Consultor sanitário"
                placeholderTextColor="#6C7D82"
                value={roleTitle}
                onChangeText={setRoleTitle}
              />

              <Text style={styles.inputLabel}>Área de atuação</Text>
              <TextInput
                style={[styles.input, styles.lastInput]}
                placeholder="Ex: Segurança dos alimentos"
                placeholderTextColor="#6C7D82"
                value={expertiseArea}
                onChangeText={setExpertiseArea}
              />
            </View>

            {/* Botão: Salvar alterações */}
            <TouchableOpacity
              style={styles.saveButton}
              activeOpacity={0.85}
              onPress={handleSaveChanges}
            >
              <Text style={styles.saveButtonText}>Salvar alterações</Text>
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
    fontSize: 28,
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
  photoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FAF8F3',
    borderWidth: 1.5,
    borderColor: '#D8CFAF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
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
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4F6066',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F6F5F0',
    borderWidth: 1,
    borderColor: '#E2E4DD',
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 16,
  },
  lastInput: {
    marginBottom: 2,
  },
  saveButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveButtonText: {
    fontSize: 16,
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