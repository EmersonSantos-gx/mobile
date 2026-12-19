import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

export const TOKEN_KEY = '@nutrysan:token';
export const USER_KEY = '@nutrysan:user';
export const NAV_STATE_KEY = '@nutrysan:nav_state';

const AUTH_ROUTES = new Set([
  'Splash',
  'Login',
  'Register',
  'RegisterStep2',
  'RegisterStep3',
  'ConfirmEmail',
]);

function getActiveRouteName(state) {
  if (!state || !Array.isArray(state.routes) || !state.routes.length) {
    return null;
  }
  const route = state.routes[state.index ?? state.routes.length - 1];
  if (route?.state) {
    return getActiveRouteName(route.state);
  }
  return route?.name || null;
}

export const sessionService = {
  async restoreSession() {
    try {
      const [[, token], [, userRaw], [, navStateRaw]] =
        await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY, NAV_STATE_KEY]);

      if (!token || !userRaw) {
        return { isAuthenticated: false, user: null, navState: null };
      }

      const user = JSON.parse(userRaw);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;

      let navState = null;
      if (navStateRaw) {
        try {
          const parsed = JSON.parse(navStateRaw);
          const lastRoute = getActiveRouteName(parsed);
          if (lastRoute && !AUTH_ROUTES.has(lastRoute)) {
            navState = parsed;
          }
        } catch {
          navState = null;
        }
      }

      return { isAuthenticated: true, token, user, navState };
    } catch {
      return { isAuthenticated: false, user: null, navState: null };
    }
  },

  async saveNavigationState(state) {
    try {
      const currentRoute = getActiveRouteName(state);
      if (!currentRoute || AUTH_ROUTES.has(currentRoute)) return;
      await AsyncStorage.setItem(NAV_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignora erro de persistência local
    }
  },

  async clearNavigationState() {
    try {
      await AsyncStorage.removeItem(NAV_STATE_KEY);
    } catch {
      // ignora erro
    }
  },

  async clearSession() {
    try {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY, NAV_STATE_KEY]);
      delete api.defaults.headers.common.Authorization;
    } catch {
      // ignora erro
    }
  },
};