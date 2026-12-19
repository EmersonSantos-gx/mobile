import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../../services/api';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import { useEstablishment } from '../../../shared/context/EstablishmentContext';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function EstablishmentsScreen({ navigation, route }) {
  const { selectedEstablishment, selectEstablishment } = useEstablishment();

  const selectedContextIdRef = useRef(
    selectedEstablishment?.id ? String(selectedEstablishment.id) : null
  );
  selectedContextIdRef.current = selectedEstablishment?.id
    ? String(selectedEstablishment.id)
    : null;

  const [establishments, setEstablishments] = useState([]);
  const [selectedId, setSelectedId] = useState(() => {
    const initial = selectedEstablishment?.id || route?.params?.currentId;
    return initial ? String(initial) : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const loadEstablishments = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/establishments');

      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((u) => {
          const unitName = u.trade_name || u.name || 'Unidade';
          const loc = [u.neighborhood, u.city].filter(Boolean).join(', ');
          const rawConformity = u.conformity ?? u.conformity_score;
          return {
            ...u,
            id: String(u.id),
            name: unitName,
            initials: getInitials(unitName),
            type: u.segment || u.type || 'Estabelecimento',
            location: loc || u.uf || 'Localização não informada',
            conformity:
              rawConformity !== undefined &&
              rawConformity !== null &&
              rawConformity !== ''
                ? Math.round(Number(rawConformity))
                : null,
          };
        });
        setEstablishments(mapped);

        const preferredId =
          selectedContextIdRef.current ||
          (route?.params?.currentId ? String(route.params.currentId) : null);

        setSelectedId((prev) => {
          const candidate = preferredId || prev;
          if (candidate && mapped.some((item) => item.id === String(candidate))) {
            return String(candidate);
          }
          return mapped[0].id;
        });
      } else {
        setEstablishments([]);
        setSelectedId(null);
      }
    } catch {
      setEstablishments([]);
      setSelectedId(null);
    } finally {
      setLoading(false);
    }
  }, [route?.params?.currentId]);

  useFocusEffect(
    useCallback(() => {
      loadEstablishments();
    }, [loadEstablishments])
  );

  const filteredList = establishments.filter((item) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      item.name.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query)
    );
  });

  const currentEstablishment =
    filteredList.find((item) => String(item.id) === String(selectedId)) ||
    filteredList[0] ||
    null;

  const otherEstablishments = currentEstablishment
    ? filteredList.filter(
        (item) => String(item.id) !== String(currentEstablishment.id)
      )
    : [];

  function handleSelectUnit(unit) {
    const saved = selectEstablishment(unit);
    setSelectedId(saved?.id || String(unit.id));
    navigation.replace('EstablishmentPanel', {
      establishment: saved || unit,
    });
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          navigation={navigation}
          title="Estabelecimentos"
          subtitle="Selecione a unidade que deseja acompanhar"
          bottomPadding={28}
        />

        <View style={styles.body}>
          <View style={styles.searchWrapper}>
            <Ionicons name="search-outline" size={20} color="#6C7D82" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nome, bairro ou tipo"
              placeholderTextColor="#6C7D82"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#8FA7AF" />
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#1E6B5C"
              style={{ marginVertical: 28 }}
            />
          ) : establishments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="storefront-outline" size={34} color="#8FA7AF" />
              <Text style={styles.emptyTitle}>Nenhuma unidade vinculada</Text>
              <Text style={styles.emptyText}>
                Assim que o administrador cadastrar e vincular um
                estabelecimento a você, ele aparecerá aqui.
              </Text>
            </View>
          ) : filteredList.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={32} color="#8FA7AF" />
              <Text style={styles.emptyText}>
                Nenhum estabelecimento encontrado para "{searchQuery}".
              </Text>
            </View>
          ) : (
            <>
              {currentEstablishment && (
                <>
                  <Text style={styles.sectionLabel}>UNIDADE ATUAL</Text>
                  <TouchableOpacity
                    style={styles.activeUnitCard}
                    activeOpacity={0.85}
                    onPress={() => handleSelectUnit(currentEstablishment)}
                  >
                    <View style={styles.initialsBadgeActive}>
                      <Text style={styles.initialsTextActive}>
                        {currentEstablishment.initials}
                      </Text>
                    </View>

                    <View style={styles.unitInfo}>
                      <Text style={styles.unitName}>
                        {currentEstablishment.name}
                      </Text>
                      <Text style={styles.unitMeta}>
                        {currentEstablishment.type} ·{' '}
                        {currentEstablishment.location}
                      </Text>
                    </View>

                    {currentEstablishment.conformity !== null && (
                      <View style={styles.conformityPill}>
                        <Text style={styles.conformityPillText}>
                          {currentEstablishment.conformity}%
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </>
              )}

              {otherEstablishments.length > 0 && (
                <>
                  <Text style={styles.sectionLabel}>OUTRAS UNIDADES</Text>
                  {otherEstablishments.map((unit) => (
                    <TouchableOpacity
                      key={unit.id}
                      style={styles.unitCard}
                      activeOpacity={0.8}
                      onPress={() => handleSelectUnit(unit)}
                    >
                      <View style={styles.initialsBadge}>
                        <Text style={styles.initialsText}>{unit.initials}</Text>
                      </View>

                      <View style={styles.unitInfo}>
                        <Text style={styles.unitName}>{unit.name}</Text>
                        <Text style={styles.unitMeta}>
                          {unit.type} · {unit.location}
                        </Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#7A8A8F"
                      />
                    </TouchableOpacity>
                  ))}
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Home"
        establishment={currentEstablishment}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  searchWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0B343E',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#6C7D82',
    marginBottom: 10,
  },
  activeUnitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#1E6B5C',
    marginBottom: 22,
  },
  unitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 12,
  },
  initialsBadgeActive: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  initialsTextActive: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#D4B05E',
  },
  initialsBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  initialsText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  unitInfo: {
    flex: 1,
    paddingRight: 8,
  },
  unitName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 3,
  },
  unitMeta: {
    fontSize: 13,
    color: '#6C7D82',
  },
  conformityPill: {
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  conformityPillText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
    lineHeight: 19,
  },
});