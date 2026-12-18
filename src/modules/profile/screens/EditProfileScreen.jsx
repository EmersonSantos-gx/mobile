import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { profileService } from '../services/profileService';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import { useAppAlert } from '../../../shared/context/AlertContext';

async function persistAvatarLocally(uri) {
  if (!uri) return null;
  if (/^https?:\/\//i.test(uri)) return uri;
  if (!FileSystem.documentDirectory) return uri;

  try {
    const extMatch = String(uri).match(/\.(png|jpe?g|webp)(\?.*)?$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const dest = `${FileSystem.documentDirectory}profile_avatar_${Date.now()}.${ext}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch {
    return uri;
  }
}

export default function EditProfileScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();

  const currentEstablishment = route?.params?.establishment || {
    id: null,
    name: 'Nenhuma unidade selecionada',
    conformity: 0,
  };

  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [expertiseArea, setExpertiseArea] = useState('');
  const [avatarUri, setAvatarUri] = useState(null);

  useEffect(() => {
    let active = true;

    profileService
      .getProfile()
      .then((data) => {
        if (!active || !data) return;
        setFullName(data.fullName || '');
        setRoleTitle(data.roleTitle || '');
        setExpertiseArea(data.expertiseArea || '');
        setAvatarUri(data.avatarUri || data.avatar_url || null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  function handleChangePhoto() {
    profileService.openPhotoOptions(async (uri) => {
      const finalUri = uri ? await persistAvatarLocally(uri) : null;
      setAvatarUri(finalUri);
    }, Boolean(avatarUri));
  }

  async function handleSave() {
    if (!fullName.trim()) {
      showAlert({
        type: 'warning',
        title: 'Campo obrigatório',
        message: 'Informe seu **nome completo** antes de salvar.',
        primaryText: 'Entendi',
      });
      return;
    }

    try {
      const finalAvatar = avatarUri
        ? await persistAvatarLocally(avatarUri)
        : null;

      await profileService.saveProfile({
        fullName: fullName.trim(),
        roleTitle: roleTitle.trim(),
        expertiseArea: expertiseArea.trim(),
        avatarUri: finalAvatar,
      });

      setAvatarUri(finalAvatar);

      showAlert({
        type: 'success',
        title: 'Perfil salvo',
        message: `As informações de **${fullName.trim()}** foram atualizadas com sucesso.`,
        primaryText: 'Voltar ao perfil',
        onPrimary: () => navigation.goBack(),
        secondaryText: 'Continuar editando',
      });
    } catch {
      showAlert({
        type: 'error',
        title: 'Erro ao salvar',
        message: 'Não foi possível atualizar seu perfil agora.',
        primaryText: 'OK',
      });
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
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader
            navigation={navigation}
            title="Editar perfil"
            subtitle="Atualize sua foto e informações de exibição"
            bottomPadding={30}
          />

          <View style={styles.card}>
            <TouchableOpacity
              style={styles.avatarWrap}
              activeOpacity={0.8}
              onPress={handleChangePhoto}
            >
              {avatarUri ? (
                <Image
                  key={avatarUri}
                  source={{ uri: avatarUri }}
                  style={styles.avatar}
                  onError={() => setAvatarUri(null)}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Ionicons name="camera-outline" size={28} color="#D4B05E" />
                </View>
              )}
              <Text style={styles.photoHint}>Alterar foto</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Seu nome completo"
              placeholderTextColor="#6C7D82"
            />

            <Text style={styles.label}>Cargo / função</Text>
            <TextInput
              style={styles.input}
              value={roleTitle}
              onChangeText={setRoleTitle}
              placeholder="Ex.: Consultor sanitário"
              placeholderTextColor="#6C7D82"
            />

            <Text style={styles.label}>Área de atuação</Text>
            <TextInput
              style={styles.input}
              value={expertiseArea}
              onChangeText={setExpertiseArea}
              placeholder="Ex.: Segurança dos alimentos"
              placeholderTextColor="#6C7D82"
            />

            <TouchableOpacity
              style={styles.btn}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Text style={styles.btnText}>Salvar alterações</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={currentEstablishment}
        userAvatarUri={avatarUri}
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
  content: {
    paddingBottom: 28,
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 22,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  avatarWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: {
    color: '#1E6B5C',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF8F3',
    borderWidth: 1,
    borderColor: '#DCE2DF',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 14,
  },
  btn: {
    backgroundColor: '#0B343E',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnText: {
    color: '#FAF8F3',
    fontSize: 15,
    fontWeight: 'bold',
  },
});