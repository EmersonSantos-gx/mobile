import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

const INITIAL_ESTABLISHMENTS = [
  {
    id: '1',
    name: 'Dev & Code',
    initials: 'DC',
    type: 'Restaurante',
    location: 'Pajuçara, Maceió',
    conformity: 86,
  },
  {
    id: '2',
    name: 'Bistrô do Mar',
    initials: 'BF',
    type: 'Bistrô',
    location: 'Farol, Maceió',
    conformity: 92,
  },
  {
    id: '3',
    name: 'Café das Palmeiras',
    initials: 'CP',
    type: 'Cafeteria',
    location: 'Jatiúca, Maceió',
    conformity: 78,
  },
];

export default function EstablishmentsScreen({ navigation, route }) {
  const initialSelectedId = route.params?.currentId || '1';

  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredList = INITIAL_ESTABLISHMENTS.filter((item) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      item.name.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query)
    );
  });

  const currentEstablishment =
    filteredList.find((item) => item.id === selectedId) ||
    INITIAL_ESTABLISHMENTS[0];
  const otherEstablishments = filteredList.filter(
    (item) => item.id !== selectedId
  );

  function handleSelectUnit(unit) {
    setSelectedId(unit.id);
    navigation.navigate('EstablishmentPanel', { establishment: unit });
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
        {/* Cabeçalho escuro */}
        <View style={styles.headerBackground}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Início</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Estabelecimentos</Text>
          <Text style={styles.subtitle}>
            Selecione a unidade que deseja acompanhar
          </Text>
        </View>

        <View style={styles.body}>
          {/* Busca */}
          <View style={styles.searchWrapper}>
            <Ionicons name="search-outline" size={20} color="#6C7D82" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nome, bairro ou tipo"
              placeholderTextColor="#6C7D82"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Unidade atual */}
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

                <View style={styles.conformityPill}>
                  <Text style={styles.conformityPillText}>
                    {currentEstablishment.conformity}%
                  </Text>
                </View>
              </TouchableOpacity>
            </>
          )}

          {/* Outras unidades */}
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
        </View>
      </ScrollView>

      {/* Barra de navegação inferior padronizada */}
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
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -15,
    width: width * 0.45,
    height: 200,
    opacity: 0.2,
  },
  headerLogo: {
    width: 155,
    height: 44,
    marginBottom: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#FAF8F3',
    fontWeight: '500',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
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
});