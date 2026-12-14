import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';

const INITIAL_UNITS = [
  {
    id: '1',
    name: 'Dev & Code',
    corporateName: 'Dev & Code Alimentos Ltda.',
    cnpj: '00.000.000/0001-00',
    cnae: '5611-2/01',
    type: 'Restaurante',
    street: 'Rua das Palmeiras, 120',
    neighborhood: 'Pajuçara',
    city: 'Maceió',
    uf: 'AL',
    cep: '57030-000',
    responsibleName: 'Mariana Costa',
    whatsapp: '(82) 9 0000-0000',
    email: 'contato@devcode.example',
    statusText: 'Unidade atual',
    pendingCount: 3,
    pendingDetails: 'Razão social, CNAE e WhatsApp do responsável',
    conformity: 86,
    lastInspection: {
      dateLabel: '07 dez 2026',
      title: 'Boas práticas de cozinha',
      blocksCount: 6,
      answersCount: 24,
    },
  },
  {
    id: '2',
    name: 'Café do Centro',
    corporateName: 'Café do Centro Comércio Ltda.',
    cnpj: '11.111.111/0001-11',
    cnae: '5611-2/03',
    type: 'Cafeteria',
    street: 'Av. Fernandes Lima, 450',
    neighborhood: 'Farol',
    city: 'Maceió',
    uf: 'AL',
    cep: '57050-000',
    responsibleName: 'Lucas Andrade',
    whatsapp: '(82) 9 9111-2222',
    email: 'contato@cafedocentro.example',
    statusText: 'Cadastro completo',
    pendingCount: 0,
    pendingDetails: '',
    conformity: 92,
    lastInspection: {
      dateLabel: '04 dez 2026',
      title: 'Boas práticas de manipulação',
      blocksCount: 6,
      answersCount: 24,
    },
  },
  {
    id: '3',
    name: 'Sabor Natural',
    corporateName: 'Sabor Natural Gastronomia Ltda.',
    cnpj: '22.222.222/0001-22',
    cnae: '5611-2/01',
    type: 'Restaurante',
    street: 'Rua Dr. Antônio Gouveia, 310',
    neighborhood: 'Jatiúca',
    city: 'Maceió',
    uf: 'AL',
    cep: '57036-250',
    responsibleName: 'Fernanda Lima',
    whatsapp: '(82) 9 9333-4444',
    email: 'contato@sabornatural.example',
    statusText: 'Cadastro completo',
    pendingCount: 0,
    pendingDetails: '',
    conformity: 89,
    lastInspection: {
      dateLabel: '01 dez 2026',
      title: 'Higienização e estrutura',
      blocksCount: 5,
      answersCount: 20,
    },
  },
];

export default function ProfileEstablishmentsScreen({ navigation, route }) {
  const [searchQuery, setSearchQuery] = useState('');

  const initialId = route?.params?.establishment?.id || '1';
  const [currentId, setCurrentId] = useState(initialId);

  const currentUnit =
    INITIAL_UNITS.find((u) => u.id === currentId) || INITIAL_UNITS[0];

  const filteredUnits = INITIAL_UNITS.filter((unit) => {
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
          <View style={styles.currentCard}>
            <Text style={styles.currentLabel}>ESTABELECIMENTO ATUAL</Text>
            <Text style={styles.currentName}>{currentUnit.name}</Text>
            <Text style={styles.currentMeta}>
              {currentUnit.type} · {currentUnit.city}, {currentUnit.uf}
            </Text>

            <View style={styles.cardDivider} />

            {currentUnit.pendingCount > 0 ? (
              <>
                <Text style={styles.pendingTitle}>
                  {currentUnit.pendingCount} dados pendentes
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
            const isCurrent = unit.id === currentUnit.id;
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
                    {isCurrent ? 'Unidade atual' : 'Cadastro completo'}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#4F6066" />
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