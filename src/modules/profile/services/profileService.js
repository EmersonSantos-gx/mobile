import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

const PROFILE_STORAGE_KEY = '@nutrysan:user_profile';

const DEFAULT_PROFILE = {
  fullName: 'Rafael Duarte',
  email: 'rafael.duarte@example.com',
  phone: '(82) 9 0000-0000',
  roleTitle: 'Consultor sanitário',
  expertiseArea: 'Segurança dos alimentos',
  avatarUri: null,
};

export const profileService = {
  async getProfile() {
    try {
      const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (!saved) return DEFAULT_PROFILE;
      return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch (error) {
      return DEFAULT_PROFILE;
    }
  },

  async saveProfile(updatedFields) {
    const current = await this.getProfile();
    const merged = { ...current, ...updatedFields };
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));

    // Futuro: enviar foto para a API Node.js via FormData (PUT /users/me/avatar)
    return merged;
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
    return result.assets[0].uri;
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
    return result.assets[0].uri;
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