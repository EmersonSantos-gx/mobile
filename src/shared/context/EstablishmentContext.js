import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@nutrysan:selected_establishment';

export function normalizeEstablishment(raw) {
  if (!raw || raw.id === null || raw.id === undefined || raw.id === '') {
    return null;
  }

  const location =
    raw.location ||
    [raw.neighborhood, raw.city].filter(Boolean).join(', ');
  const conformity = Number(raw.conformity ?? raw.conformity_score) || 0;

  return {
    ...raw,
    id: String(raw.id),
    name: raw.name || raw.trade_name || 'Unidade',
    type: raw.type || raw.segment || '',
    location,
    conformity,
  };
}

const EstablishmentContext = createContext({
  selectedEstablishment: null,
  isHydrated: false,
  selectEstablishment: () => null,
  syncEstablishments: async () => null,
  clearSelectedEstablishment: () => {},
});

export function EstablishmentProvider({ children }) {
  const [selectedEstablishment, setSelectedState] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const selectedRef = useRef(null);
  const loadPromiseRef = useRef(null);

  useEffect(() => {
    const promise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return null;
        const parsed = normalizeEstablishment(JSON.parse(raw));
        // Só aplica se o usuário ainda não tiver trocado manualmente antes da leitura terminar
        if (parsed && !selectedRef.current) {
          selectedRef.current = parsed;
          setSelectedState(parsed);
        }
        return parsed;
      })
      .catch(() => null)
      .finally(() => {
        setIsHydrated(true);
      });

    loadPromiseRef.current = promise;
  }, []);

  const selectEstablishment = useCallback((raw) => {
    const normalized = normalizeEstablishment(raw);
    selectedRef.current = normalized;
    setSelectedState(normalized);

    if (normalized) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized)).catch(
        () => {}
      );
    } else {
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    }

    return normalized;
  }, []);

  const syncEstablishments = useCallback(async (rawList) => {
    // Aguarda a leitura inicial do AsyncStorage para não sobrescrever a unidade salva com list[0]
    if (loadPromiseRef.current) {
      await loadPromiseRef.current;
    }

    const list = Array.isArray(rawList)
      ? rawList.map(normalizeEstablishment).filter(Boolean)
      : [];

    if (list.length === 0) {
      selectedRef.current = null;
      setSelectedState(null);
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
      return null;
    }

    const currentId = selectedRef.current?.id;
    const matched = currentId
      ? list.find((item) => String(item.id) === String(currentId))
      : null;

    const next = matched || list[0];
    selectedRef.current = next;
    setSelectedState(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    return next;
  }, []);

  const clearSelectedEstablishment = useCallback(() => {
    selectedRef.current = null;
    setSelectedState(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  return (
    <EstablishmentContext.Provider
      value={{
        selectedEstablishment,
        isHydrated,
        selectEstablishment,
        syncEstablishments,
        clearSelectedEstablishment,
      }}
    >
      {children}
    </EstablishmentContext.Provider>
  );
}

export function useEstablishment() {
  return useContext(EstablishmentContext);
}