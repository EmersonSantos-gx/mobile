import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIO_ENABLED_KEY = 'nutrysan_biometric_enabled';
const BIO_TOKEN_KEY = 'nutrysan_biometric_token';
const BIO_USER_KEY = 'nutrysan_biometric_user';

export const biometricService = {
  async isAvailable() {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return isEnrolled;
  },

  async isEnabled() {
    const flag = await SecureStore.getItemAsync(BIO_ENABLED_KEY);
    return flag === 'true';
  },

  async saveSession(token, user) {
    if (!token || !user) return;
    await SecureStore.setItemAsync(BIO_TOKEN_KEY, String(token));
    await SecureStore.setItemAsync(BIO_USER_KEY, JSON.stringify(user));
    await SecureStore.setItemAsync(BIO_ENABLED_KEY, 'true');
  },

  async getSavedSession() {
    const token = await SecureStore.getItemAsync(BIO_TOKEN_KEY);
    const userRaw = await SecureStore.getItemAsync(BIO_USER_KEY);
    if (!token || !userRaw) return null;
    return { token, user: JSON.parse(userRaw) };
  },

  async clearSession() {
    await SecureStore.deleteItemAsync(BIO_TOKEN_KEY);
    await SecureStore.deleteItemAsync(BIO_USER_KEY);
    await SecureStore.deleteItemAsync(BIO_ENABLED_KEY);
  },

  async authenticate(promptMessage = 'Use sua digital para acessar o Nutrysan') {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Usar senha',
      fallbackLabel: 'Usar senha do aparelho',
      disableDeviceFallback: false,
    });
    return result.success;
  },
};