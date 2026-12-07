import React, { useState } from 'react';
import {
  View,
  Text,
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

const INITIAL_DOCS = [
  {
    id: '1',
    title: 'Alvará Sanitário Municipal',
    category: 'Licença · Válido até 18/08/2027',
    status: 'Vigente',
  },
  {
    id: '2',
    title: 'Manual de Boas Práticas (RDC 216)',
    category: 'Procedimento · Atualizado em dez/2026',
    status: 'Vigente',
  },
  {
    id: '3',
    title: 'Certificado de Controle de Pragas',
    category: 'Laudo · Revisão em 15 dias',
    status: 'Atenção',
  },
];

export default function DocumentsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('documents');
  const [docs, setDocs] = useState(INITIAL_DOCS);

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  function handleAddDocument() {
    const nextIndex = docs.length + 1;
    setDocs((prev) => [
      {
        id: String(Date.now()),
        title: `Laudo ou registro #0${nextIndex}`,
        category: `Documento anexado · ${establishment.name}`,
        status: 'Vigente',
      },
      ...prev,
    ]);
    Alert.alert('Documento adicionado', 'Arquivo registrado para a unidade.');
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
          <Text style={styles.subtitle}>
            Licenças, laudos e registros · {establishment.name}
          </Text>
        </View>

        <View style={styles.body}>
          <TouchableOpacity
            style={styles.uploadCard}
            onPress={handleAddDocument}
            activeOpacity={0.85}
          >
            <View style={styles.uploadLeft}>
              <View style={styles.plusBox}>
                <Ionicons name="add" size={22} color="#D4B05E" />
              </View>
              <View>
                <Text style={styles.uploadTitle}>Adicionar documento</Text>
                <Text style={styles.uploadSub}>
                  Vincular laudo, alvará ou POP à unidade
                </Text>
              </View>
            </View>
            <Ionicons name="arrow-forward" size={20} color="#D4B05E" />
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Arquivos da unidade</Text>

          {docs.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.docCard}
              activeOpacity={0.8}
              onPress={() => Alert.alert(doc.title, `${doc.category}\nStatus: ${doc.status}`)}
            >
              <View style={styles.docIconBox}>
                <Ionicons name="document-text-outline" size={20} color="#1E6B5C" />
              </View>
              <View style={styles.docInfo}>
                <Text style={styles.docTitle}>{doc.title}</Text>
                <Text style={styles.docSub}>{doc.category}</Text>
              </View>
              <View
                style={[
                  styles.badge,
                  doc.status === 'Atenção' && styles.badgeWarn,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    doc.status === 'Atenção' && styles.badgeTextWarn,
                  ]}
                >
                  {doc.status}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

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
                    selectedEstablishment: establishment,
                  });
                } else if (tab.id === 'inspections') {
                  navigation.navigate('InspectionReport', { establishment });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', { establishment });
                } else if (tab.id === 'profile') {
                  navigation.navigate('Profile', { establishment });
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
  headerLogo: {
    width: 155,
    height: 44,
    marginBottom: 16,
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
    marginTop: -32,
  },
  uploadCard: {
    backgroundColor: '#0B343E',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  uploadLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  plusBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(212, 176, 94, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    color: '#FAF8F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadSub: {
    color: '#C7D5D9',
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  docCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  docIconBox: {
    width: 40,
    height: 40,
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
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  docSub: {
    fontSize: 12,
    color: '#6C7D82',
    marginTop: 2,
  },
  badge: {
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeWarn: {
    backgroundColor: '#F3E9D2',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  badgeTextWarn: {
    color: '#7A561E',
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