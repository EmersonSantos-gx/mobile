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
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

const INITIAL_UNITS = [
  {
    id: '1',
    name: 'Dev & Code',
    type: 'Restaurante',
    city: 'Maceió, AL',
    statusText: 'Unidade atual',
    pendingCount: 3,
    pendingDetails: 'Razão social, CNAE e WhatsApp do responsável',
    conformity: 86,
  },
  {
    id: '2',
    name: 'Café do Centro',
    type: 'Cafeteria',
    city: 'Maceió, AL',
    statusText: 'Cadastro completo',
    pendingCount: 0,
    pendingDetails: '',
    conformity: 92,
  },
  {
    id: '3',
    name: 'Sabor Natural',
    type: 'Restaurante',
    city: 'Maceió, AL',
    statusText: 'Cadastro completo',
    pendingCount: 0,
    pendingDetails: '',
    conformity: 89,
  },
];

export default function ProfileEstablishmentsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('profile');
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
      unit.city.toLowerCase().includes(query)
    );
  });

  function handleSelectUnit(unit) {
    setCurrentId(unit.id);
    Alert.alert(
      unit.name,
      `${unit.type} · ${unit.city}\n\nFicha detalhada da unidade em breve.`
    );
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

          {/* Topo: Logótipo + Voltar para Meu perfil */}
          <View style={styles.topBar}>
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
              <Ionicons name="arrow-back" size={17} color="#D4B05E" />
              <Text style={styles.backText}>Meu perfil</Text>
            </TouchableOpacity>
          </View>

          {/* Título e subtítulo */}
          <Text style={styles.title}>Estabelecimentos</Text>
          <Text style={styles.subtitle}>Unidades sob sua consultoria</Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão do Estabelecimento atual (sobreposto ao cabeçalho) */}
          <View style={styles.currentCard}>
            <Text style={styles.currentLabel}>ESTABELECIMENTO ATUAL</Text>
            <Text style={styles.currentName}>{currentUnit.name}</Text>
            <Text style={styles.currentMeta}>
              {currentUnit.type} · {currentUnit.city}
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

          {/* Botão: Completar cadastro */}
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                'Completar cadastro',
                `Atualizar dados pendentes de ${currentUnit.name} em breve.`
              )
            }
          >
            <Text style={styles.primaryButtonText}>Completar cadastro</Text>
          </TouchableOpacity>

          {/* Secção: Unidades cadastradas */}
          <Text style={styles.sectionTitle}>Unidades cadastradas</Text>

          {/* Campo de busca */}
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

          {/* Lista de unidades */}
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

          {/* Botão: + Cadastrar estabelecimento */}
          <TouchableOpacity
            style={[styles.primaryButton, styles.addButton]}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                'Novo estabelecimento',
                'Formulário de cadastro de unidade em breve.'
              )
            }
          >
            <Text style={styles.primaryButtonText}>
              + Cadastrar estabelecimento
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra de navegação inferior */}
      <View style={styles.bottomTabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => {
                setActiveTab(tab.id);
                if (tab.id === 'home') {
                  navigation.navigate('Home', {
                    selectedEstablishment: currentUnit,
                  });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', {
                    establishment: currentUnit,
                  });
                } else if (tab.id === 'profile') {
                  navigation.navigate('Profile', {
                    establishment: currentUnit,
                  });
                }
              }}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.tabIconWrapper,
                  isActive && styles.tabIconWrapperActive,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={21}
                  color={isActive ? '#0B343E' : '#5E6E73'}
                />
              </View>
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 56,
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#D4B05E',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#C7D5D9',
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
  bottomTabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECECE6',
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapper: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  tabIconWrapperActive: {
    backgroundColor: '#E3F1EC',
  },
  tabLabel: {
    fontSize: 11,
    color: '#5E6E73',
  },
  tabLabelActive: {
    color: '#0B343E',
    fontWeight: 'bold',
  },
});