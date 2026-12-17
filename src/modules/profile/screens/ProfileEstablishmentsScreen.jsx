import React, { useState, useCallback } from 'react';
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

function computePending(u) {
  const missing = [];
  if (!u.corporate_name && !u.corporateName) missing.push('Razão social');
  if (!u.cnae) missing.push('CNAE');
  if (!u.whatsapp && !u.phone && !u.responsible_phone) {
    missing.push('WhatsApp do responsável');
  }
  return {
    pendingCount: missing.length,
    pendingDetails: missing.join(', '),
  };
}

export default function ProfileEstablishmentsScreen({ navigation, route }) {
  const [units, setUnits] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [currentId, setCurrentId] = useState(
    route?.params?.establishment?.id
      ? String(route.params.establishment.id)
      : null
  );

  const loadUnits = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/establishments');
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((u) => {
          const { pendingCount, pendingDetails } = computePending(u);
          return {
            ...u,
            id: String(u.id),
            name: u.trade_name || u.name || 'Unidade',
            type: u.segment || u.type || 'Estabelecimento',
            city: u.city || '',
            uf: u.uf || '',
            pendingCount,
            pendingDetails,
            conformity:
              u.conformity !== undefined && u.conformity !== null
                ? Number(u.conformity)
                : null,
          };
        });
        setUnits(mapped);
        setCurrentId((prev) => {
          if (prev && mapped.some((u) => u.id === String(prev))) {
            return String(prev);
          }
          return mapped[0].id;
        });
      } else {
        setUnits([]);
        setCurrentId(null);
      }
    } catch {
      setUnits([]);
      setCurrentId(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUnits();
    }, [loadUnits])
  );

  const currentUnit =
    units.find((u) => u.id === currentId) || units[0] || null;

  const filteredUnits = units.filter((unit) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      unit.name.toLowerCase().includes(query) ||
      unit.type.toLowerCase().includes(query) ||
      unit.city.toLowerCase().includes(query) ||
      unit.neighborhood?.toLowerCase().includes(query)
    );
  });

  function handleSelectUnit(unit) {
    setCurrentId(unit.id);
    navigation.navigate('UnitDetails', { establishment: unit });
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
          subtitle="Unidades sob sua consultoria"
        />

        <View style={styles.body}>
          {loading ? (
            <View style={styles.currentCard}>
              <ActivityIndicator
                size="small"
                color="#1E6B5C"
                style={{ marginVertical: 20 }}
              />
            </View>
          ) : currentUnit ? (
            <>
              <View style={styles.currentCard}>
                <Text style={styles.currentLabel}>ESTABELECIMENTO ATUAL</Text>
                <Text style={styles.currentName}>{currentUnit.name}</Text>
                <Text style={styles.currentMeta}>
                  {currentUnit.type}
                  {currentUnit.city
                    ? ` · ${currentUnit.city}${currentUnit.uf ? `, ${currentUnit.uf}` : ''}`
                    : ''}
                </Text>

                <View style={styles.cardDivider} />

                {currentUnit.pendingCount > 0 ? (
                  <>
                    <Text style={styles.pendingTitle}>
                      {currentUnit.pendingCount}{' '}
                      {currentUnit.pendingCount === 1
                        ? 'dado pendente'
                        : 'dados pendentes'}
                    </Text>
                    <Text style={styles.pendingDetails}>
                      {currentUnit.pendingDetails}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.completeTitle}>Cadastro completo</Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('EditUnit', {
                    establishment: currentUnit,
                  })
                }
              >
                <Text style={styles.primaryButtonText}>Completar cadastro</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.currentCard}>
              <Text style={styles.currentLabel}>ESTABELECIMENTO ATUAL</Text>
              <Text style={styles.emptyCardTitle}>
                Nenhuma unidade vinculada
              </Text>
              <Text style={styles.pendingDetails}>
                Assim que o administrador cadastrar e vincular um
                estabelecimento a você, ele aparecerá aqui.
              </Text>
            </View>
          )}

          {units.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Unidades cadastradas</Text>

              <View style={styles.searchContainer}>
                <Ionicons
                  name="search-outline"
                  size={20}
                  color="#5E6E73"
                  style={styles.searchIcon}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar estabelecimento"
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

              {filteredUnits.map((unit) => {
                const isCurrent = currentUnit && unit.id === currentUnit.id;
                return (
                  <TouchableOpacity
                    key={unit.id}
                    style={styles.unitCard}
                    activeOpacity={0.8}
                    onPress={() => handleSelectUnit(unit)}
                  >
                    <View style={styles.unitIconBox}>
                      <Ionicons
                        name="storefront-outline"
                        size={21}
                        color="#1E6B5C"
                      />
                    </View>

                    <View style={styles.unitInfo}>
                      <Text style={styles.unitName}>{unit.name}</Text>
                      <Text style={styles.unitSubtitle}>
                        {unit.type} ·{' '}
                        {isCurrent
                          ? 'Unidade atual'
                          : unit.pendingCount === 0
                          ? 'Cadastro completo'
                          : `${unit.pendingCount} pendente(s)`}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#4F6066"
                    />
                  </TouchableOpacity>
                );
              })}

              {filteredUnits.length === 0 && (
                <View style={styles.emptyState}>
                  <Ionicons name="search-outline" size={34} color="#8FA7AF" />
                  <Text style={styles.emptyText}>
                    Nenhum estabelecimento encontrado para "{searchQuery}".
                  </Text>
                </View>
              )}
            </>
          )}

          <TouchableOpacity
            style={[styles.primaryButton, styles.addButton]}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('RegisterEstablishmentStep1', {
                establishment: currentUnit,
              })
            }
          >
            <Text style={styles.primaryButtonText}>
              + Cadastrar estabelecimento
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={currentUnit}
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
    paddingBottom: 24,
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -30,
  },
  currentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  currentLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5E6E73',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  currentName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  emptyCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 6,
  },
  currentMeta: {
    fontSize: 15,
    color: '#5E6E73',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#ECEFEF',
    marginVertical: 16,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8C621D',
    marginBottom: 4,
  },
  pendingDetails: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 20,
  },
  completeTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  primaryButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },
  addButton: {
    marginTop: 10,
    marginBottom: 6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E8E6',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0B343E',
  },
  unitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  unitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  unitInfo: {
    flex: 1,
    paddingRight: 8,
  },
  unitName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  unitSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    color: '#6C7D82',
    marginTop: 8,
    textAlign: 'center',
  },
});