import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import api from './api';

const QUEUE_KEY = '@nutrysan:offline_queue';
const CACHE_PREFIX = '@nutrysan:cache:';

let isSyncing = false;
let isOnline = true;
let listeners = [];
let unsubscribeNetInfo = null;

function notifyListeners(extra = {}) {
  getQueue().then((queue) => {
    const state = {
      isOnline,
      isSyncing,
      pendingCount: queue.length,
      ...extra,
    };
    listeners.forEach((cb) => {
      try {
        cb(state);
      } catch {
        // ignora erro de listener isolado
      }
    });
  });
}

export function isNetworkError(error) {
  if (!error) return false;
  if (!error.response) return true; // timeout, sem internet, DNS, servidor inacessível
  return error.code === 'ERR_NETWORK' || error.message === 'Network Error';
}

// ==========================================
// 1. CACHE DE LEITURA (GET)
// ==========================================
export async function saveCache(cacheKey, data) {
  try {
    await AsyncStorage.setItem(
      `${CACHE_PREFIX}${cacheKey}`,
      JSON.stringify({ updatedAt: Date.now(), data })
    );
  } catch {
    // ignora erro de escrita local
  }
}

export async function getCache(cacheKey) {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchWithCache(url, config = {}, cacheKey = url) {
  try {
    const response = await api.get(url, config);
    await saveCache(cacheKey, response.data);
    return { data: response.data, fromCache: false };
  } catch (error) {
    if (isNetworkError(error)) {
      const cached = await getCache(cacheKey);
      if (cached !== null) {
        return { data: cached, fromCache: true };
      }
    }
    throw error;
  }
}

// ==========================================
// 2. FILA DE ENVIO OFFLINE (POST / PUT / UPLOAD)
// ==========================================
export async function getQueue() {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function saveQueue(queue) {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  notifyListeners();
}

/**
 * Adiciona uma requisição à fila offline.
 * Para uploads com foto, passe `file: { uri, name, type, fieldName }`.
 */
export async function enqueueRequest({
  method = 'post',
  url,
  data = null,
  file = null,
  label = 'Envio pendente',
}) {
  const queue = await getQueue();
  const item = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    method: method.toLowerCase(),
    url,
    data,
    file,
    label,
    createdAt: new Date().toISOString(),
  };

  queue.push(item);
  await saveQueue(queue);
  return item;
}

/**
 * Tenta enviar direto para a VPS; se estiver sem internet, enfileira automaticamente.
 */
export async function sendOrEnqueue({
  method = 'post',
  url,
  data = null,
  file = null,
  label = 'Dados de campo',
}) {
  try {
    const response = await executeItem({ method, url, data, file });
    return { synced: true, response: response.data };
  } catch (error) {
    if (isNetworkError(error)) {
      const queuedItem = await enqueueRequest({ method, url, data, file, label });
      return { synced: false, queued: true, item: queuedItem };
    }
    throw error;
  }
}

async function executeItem(item) {
  const method = (item.method || 'post').toLowerCase();

  if (item.file?.uri) {
    const formData = new FormData();
    formData.append(item.file.fieldName || 'file', {
      uri: item.file.uri,
      name: item.file.name || `evidencia-${Date.now()}.jpg`,
      type: item.file.type || 'image/jpeg',
    });

    if (item.data && typeof item.data === 'object') {
      Object.entries(item.data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
    }

    return api({
      method,
      url: item.url,
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  return api({
    method,
    url: item.url,
    data: item.data,
  });
}

export async function syncOfflineQueue() {
  if (isSyncing) return { synced: 0, remaining: (await getQueue()).length };

  const netState = await NetInfo.fetch();
  isOnline = Boolean(netState.isConnected && netState.isInternetReachable !== false);
  if (!isOnline) {
    notifyListeners();
    return { synced: 0, remaining: (await getQueue()).length };
  }

  const queue = await getQueue();
  if (queue.length === 0) {
    notifyListeners();
    return { synced: 0, remaining: 0 };
  }

  isSyncing = true;
  notifyListeners();

  const remaining = [];
  let syncedCount = 0;

  for (const item of queue) {
    try {
      await executeItem(item);
      syncedCount += 1;
    } catch (error) {
      // Se ainda for erro de rede/servidor (5xx), mantém na fila para tentar depois
      const status = error?.response?.status;
      if (isNetworkError(error) || (status && status >= 500)) {
        remaining.push(item);
      }
      // Se for erro 4xx (ex.: registro inválido), descarta para não travar a fila
    }
  }

  isSyncing = false;
  await saveQueue(remaining);

  return { synced: syncedCount, remaining: remaining.length };
}

// ==========================================
// 3. MONITORAMENTO AUTOMÁTICO DE CONEXÃO
// ==========================================
export function startOfflineAutoSync() {
  if (unsubscribeNetInfo) return unsubscribeNetInfo;

  unsubscribeNetInfo = NetInfo.addEventListener((state) => {
    const connected = Boolean(
      state.isConnected && state.isInternetReachable !== false
    );
    const cameBackOnline = !isOnline && connected;
    isOnline = connected;
    notifyListeners();

    if (cameBackOnline || connected) {
      syncOfflineQueue();
    }
  });

  // Faz uma verificação inicial ao abrir o app
  syncOfflineQueue();

  return () => {
    if (unsubscribeNetInfo) {
      unsubscribeNetInfo();
      unsubscribeNetInfo = null;
    }
  };
}

export function subscribeOfflineStatus(callback) {
  listeners.push(callback);
  notifyListeners();
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
}