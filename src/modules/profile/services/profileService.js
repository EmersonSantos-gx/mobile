import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import api from '../../../services/api';
import { compressEvidenceImage } from '../../../shared/utils/compressImage';

const PROFILE_STORAGE_KEY = '@nutrysan:user_profile';

const EMPTY_PROFILE = {
  id: null,
  fullName: '',
  email: '',
  phone: '',
  roleTitle: 'Consultor(a) sanitário(a)',
  expertiseArea: '',
  avatarUri: null,
  role: null,
  status: null,
  pendingFields: 0,
};

function mapUserFromApi(apiUser) {
  return {
    id: apiUser.id || null,
    fullName: apiUser.name || '',
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    roleTitle: apiUser.role_title || 'Consultor(a) sanitário(a)',
    expertiseArea: apiUser.expertise_area || '',
    avatarUri: apiUser.avatar_url || null,
    role: apiUser.role || null,
    status: apiUser.status || null,
    pendingFields: 0,
  };
}

export const profileService = {
  async getProfile() {
    // 1. Prioriza os dados reais do usuário autenticado na VPS
    try {
      const { data } = await api.get('/auth/me');
      const apiUser = data?.user;

      if (apiUser) {
        const mapped = mapUserFromApi(apiUser);
        await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      }
    } catch {
      // Se estiver offline ou sem sessão momentânea, usa o cache local
    }

    // 2. Fallback para o último perfil salvo no dispositivo
    try {
      const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        return { ...EMPTY_PROFILE, ...JSON.parse(saved) };
      }
    } catch {
      // ignora erro de leitura local
    }

    return EMPTY_PROFILE;
  },

  async saveProfile(updatedFields) {
    const current = await this.getProfile();
    const merged = { ...current, ...updatedFields };
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  },

  async clearProfile() {
    try {
      await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignora erro de remoção
    }
  },

  async pickFromGallery() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à galeria nas configurações para escolher uma foto.'
      );
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return null;
    return compressEvidenceImage(result.assets[0].uri, {
      maxWidth: 600,
      compress: 0.72,
    });
  },

  async takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à câmera nas configurações para tirar uma foto.'
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return null;
    return compressEvidenceImage(result.assets[0].uri, {
      maxWidth: 600,
      compress: 0.72,
    });
  },

  openPhotoOptions(onSelectUri, hasPhoto = false) {
    const options = [
      {
        text: 'Tirar foto',
        onPress: async () => {
          const uri = await this.takePhoto();
          if (uri) onSelectUri(uri);
        },
      },
      {
        text: 'Escolher da galeria',
        onPress: async () => {
          const uri = await this.pickFromGallery();
          if (uri) onSelectUri(uri);
        },
      },
    ];

    if (hasPhoto) {
      options.push({
        text: 'Remover foto',
        style: 'destructive',
        onPress: () => onSelectUri(null),
      });
    }

    options.push({ text: 'Cancelar', style: 'cancel' });

    Alert.alert('Foto de perfil', 'Escolha uma opção:', options);
  },
};