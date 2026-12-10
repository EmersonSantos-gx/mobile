import React, { useCallback, useMemo, useState } from 'react';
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
  Modal,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { getDocumentsList } from '../services/documentService';
import api from '../../../services/api';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

const FILTERS = ['Todos', 'Manuais', 'Inspeções', 'Licenças', 'POPs'];

export default function DocumentsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('documents');
  const [establishments, setEstablishments] = useState([]);
  const [selectedEstablishment, setSelectedEstablishment] = useState(
    route?.params?.establishment || null
  );
  const [estModalVisible, setEstModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Todos');
  const [documents, setDocuments] = useState(() => getDocumentsList());

  const loadEstablishments = useCallback(async () => {
    try {
      const { data } = await api.get('/establishments');
      const list = Array.isArray(data)
        ? data.map((item) => ({
            id: String(item.id),
            name: item.trade_name || item.name || 'Estabelecimento',
            conformity: item.conformity_score ?? 0,
          }))
        : [];
      setEstablishments(list);

      setSelectedEstablishment((prev) => {
        if (route?.params?.establishment) return route.params.establishment;
        if (prev && list.some((e) => String(e.id) === String(prev.id))) {
          return prev;
        }
        return list[0] || null;
      });
    } catch {
      if (route?.params?.establishment) {
        setSelectedEstablishment(route.params.establishment);
      }
    }
  }, [route?.params?.establishment]);

  useFocusEffect(
    useCallback(() => {
      setDocuments(getDocumentsList());
      loadEstablishments();
    }, [loadEstablishments])
  );

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesEstablishment =
        !selectedEstablishment?.id ||
        !doc.establishmentId ||
        String(doc.establishmentId) === String(selectedEstablishment.id);
      const matchesCategory =
        selectedFilter === 'Todos' || doc.categoryLabel === selectedFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.categoryLabel.toLowerCase().includes(q);
      return matchesEstablishment && matchesCategory && matchesSearch;
    });
  }, [documents, selectedEstablishment, selectedFilter, search]);

  function handleTabPress(tabId) {
    setActiveTab(tabId);
    if (tabId === 'home') {
      navigation.navigate('Home', {
        selectedEstablishment,
      });
    } else if (tabId === 'inspections') {
      navigation.navigate('InspectionReport', {
        establishment: selectedEstablishment,
      });
    } else if (tabId === 'plans') {
      navigation.navigate('PlansSchedule', {
        establishment: selectedEstablishment,
      });
    } else if (tabId === 'profile') {
      navigation.navigate('Profile', {
        establishment: selectedEstablishment,
      });
    }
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

          <Text style={styles.title}>Documentos</Text>

          <TouchableOpacity
            style={styles.establishmentBox}
            activeOpacity={0.8}
            onPress={() => setEstModalVisible(true)}
          >
            <View style={styles.estIconBox}>
              <Ionicons name="storefront-outline" size={20} color="#D4B05E" />
            </View>
            <View style={styles.estTextCol}>
              <Text style={styles.estCaption}>ESTABELECIMENTO</Text>
              <Text style={styles.estName}>
                {selectedEstablishment?.name || 'Nenhum estabelecimento selecionado'}
              </Text>
            </View>
            <Ionicons name="chevron-down" size={20} color="#FAF8F3" />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Busca */}
          <View style={styles.searchInputWrapper}>
            <Ionicons name="search-outline" size={20} color="#6C7D82" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nome do documento"
              placeholderTextColor="#6C7D82"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Filtros por categoria */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((filter) => {
              const active = selectedFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setSelectedFilter(filter)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Cabeçalho da lista */}
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Arquivos recentes</Text>
            <Text style={styles.countLabel}>
              {filteredDocuments.length}{' '}
              {filteredDocuments.length === 1 ? 'arquivo' : 'arquivos'}
            </Text>
          </View>

          {/* Lista de documentos */}
          {filteredDocuments.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Nenhum documento encontrado para o filtro selecionado.
              </Text>
            </View>
          ) : (
            filteredDocuments.map((doc) => (
              <TouchableOpacity
                key={doc.id}
                style={styles.docCard}
                activeOpacity={0.78}
                onPress={() =>
                  navigation.navigate('DocumentDetails', {
                    documentId: doc.id,
                    documentData: doc,
                    establishment: selectedEstablishment,
                  })
                }
              >
                <View style={styles.docIconBox}>
                  <Ionicons
                    name="document-text-outline"
                    size={20}
                    color="#1E6B5C"
                  />
                </View>
                <View style={styles.docInfo}>
                  <Text style={styles.docTitle}>{doc.title}</Text>
                  <Text style={styles.docMeta}>
                    {doc.categoryLabel} · {doc.fileFormat} · {doc.dateLabel}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#7A8A8F" />
              </TouchableOpacity>
            ))
          )}

          {/* Botão + Adicionar documento */}
          <TouchableOpacity
            style={styles.addButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('AddDocument', {
                establishment: selectedEstablishment,
              })
            }
          >
            <Ionicons name="add" size={22} color="#FAF8F3" />
            <Text style={styles.addButtonText}>Adicionar documento</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de seleção de estabelecimento */}
      <Modal
        visible={estModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEstModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setEstModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione o estabelecimento</Text>
            {establishments.length === 0 ? (
              <Text style={styles.emptyText}>
                Nenhum estabelecimento cadastrado ainda.
              </Text>
            ) : (
              <FlatList
                data={establishments}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => {
                  const isSelected =
                    String(item.id) === String(selectedEstablishment?.id);
                  return (
                    <TouchableOpacity
                      style={[
                        styles.modalOption,
                        isSelected && styles.modalOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedEstablishment(item);
                        setEstModalVisible(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.modalOptionText,
                          isSelected && styles.modalOptionTextSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark" size={20} color="#1E6B5C" />
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Barra inferior */}
      <View style={styles.bottomTabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => handleTabPress(tab.id)}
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
    paddingBottom: 24,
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
    marginBottom: 14,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 14,
  },
  establishmentBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  estIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(212, 176, 94, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  estTextCol: {
    flex: 1,
  },
  estCaption: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#A6BCC2',
    marginBottom: 2,
  },
  estName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  searchInputWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0B343E',
  },
  filterRow: {
    gap: 8,
    paddingBottom: 6,
    marginBottom: 14,
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
  },
  filterChipTextActive: {
    color: '#FAF8F3',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  countLabel: {
    fontSize: 13,
    color: '#6C7D82',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6C7D82',
    textAlign: 'center',
  },
  docCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  docIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  docInfo: {
    flex: 1,
    paddingRight: 8,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 3,
  },
  docMeta: {
    fontSize: 12,
    color: '#6C7D82',
  },
  addButton: {
    marginTop: 8,
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonText: {
    color: '#FAF8F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    maxHeight: '55%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  modalOptionSelected: {
    backgroundColor: '#E6F4EE',
  },
  modalOptionText: {
    fontSize: 15,
    color: '#0B343E',
  },
  modalOptionTextSelected: {
    fontWeight: 'bold',
    color: '#1E6B5C',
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