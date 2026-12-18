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

function resolveAvatarUrl(rawUrl) {
  if (!rawUrl) return null;
  if (/^(https?:\/\/|file:\/\/|content:\/\/)/i.test(rawUrl)) return rawUrl;
  const base = String(api.defaults.baseURL || '').replace(/\/+$/, '');
  const path = String(rawUrl).startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

function mapUserFromApi(apiUser) {
  return {
    id: apiUser.id || null,
    fullName: apiUser.name || '',
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    roleTitle: apiUser.role_title || 'Consultor(a) sanitário(a)',
    expertiseArea: apiUser.expertise_area || '',
    avatarUri: resolveAvatarUrl(apiUser.avatar_url || null),
    role: apiUser.role || null,
    status: apiUser.status || null,
    pendingFields: 0,
  };
}

export const profileService = {
  async getProfile() {
    let localCache = null;
    try {
      const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) localCache = JSON.parse(saved);
    } catch {
      // ignora erro de leitura local
    }

    // 1. Prioriza os dados reais do usuário autenticado na VPS
    try {
      const { data } = await api.get('/auth/me');
      const apiUser = data?.user;

      if (apiUser) {
        const mapped = mapUserFromApi(apiUser);
        // Se a API ainda não retornou avatar_url mas havia foto local válida do mesmo usuário, preserva como fallback
        if (
          !mapped.avatarUri &&
          localCache?.id === mapped.id &&
          localCache?.avatarUri
        ) {
          mapped.avatarUri = localCache.avatarUri;
        }
        await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      }
    } catch {
      // Se estiver offline ou sem sessão momentânea, usa o cache local
    }

    // 2. Fallback para o último perfil salvo no dispositivo
    if (localCache) {
      return { ...EMPTY_PROFILE, ...localCache };
    }

    return EMPTY_PROFILE;
  },

  async uploadAvatar(localUri) {
    const extMatch = String(localUri).match(/\.(png|jpe?g|webp)(\?.*)?$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

    const formData = new FormData();
    formData.append('avatar', {
      uri: localUri,
      name: `avatar-${Date.now()}.${ext}`,
      type: mimeType,
    });

    const { data } = await api.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return resolveAvatarUrl(data?.avatar_url || data?.user?.avatar_url || null);
  },

  async saveProfile(updatedFields) {
    const current = await this.getProfile();
    const nextFields = { ...updatedFields };

    // 1. Se houve alteração na foto de perfil, sincroniza com a VPS
    if (Object.prototype.hasOwnProperty.call(updatedFields, 'avatarUri')) {
      const incomingUri = updatedFields.avatarUri;

      if (incomingUri && /^(file:\/\/|content:\/\/)/i.test(incomingUri)) {
        try {
          const remoteUrl = await this.uploadAvatar(incomingUri);
          if (remoteUrl) {
            nextFields.avatarUri = remoteUrl;
          }
        } catch (err) {
          console.warn('[profileService.uploadAvatar]', err?.message);
        }
      } else if (incomingUri === null) {
        try {
          await api.delete('/auth/avatar');
        } catch {
          // ignora se a rota ainda não estiver ativa
        }
      }
    }

    // 2. Se houver dados de texto (nome, cargo, área, telefone), envia para a VPS
    const textPayload = {};
    if (updatedFields.fullName !== undefined) textPayload.name = updatedFields.fullName;
    if (updatedFields.roleTitle !== undefined) textPayload.role_title = updatedFields.roleTitle;
    if (updatedFields.expertiseArea !== undefined) textPayload.expertise_area = updatedFields.expertiseArea;
    if (updatedFields.phone !== undefined) textPayload.phone = updatedFields.phone;

    if (Object.keys(textPayload).length > 0) {
      try {
        await api.put('/auth/me', textPayload);
      } catch {
        // mantém atualização local se offline
      }
    }

    const merged = { ...current, ...nextFields };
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