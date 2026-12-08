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
import {
  getDocumentById,
  shareDocumentPdf,
} from '../services/documentService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function DocumentDetailsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('documents');
  const doc =
    route?.params?.documentData ||
    getDocumentById(route?.params?.documentId || 'doc-2');
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  async function handleShare() {
    await shareDocumentPdf(doc, (item) => {
      Alert.alert(
        'Compartilhar PDF',
        `Arquivo: ${item.fileName}\nDocumento: ${item.title}`
      );
    });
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

          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.navigate('Documents', { establishment })}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#C7D5D9" />
            <Text style={styles.backText}>Documentos</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Detalhes do documento</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.infoCard}>
            <Text style={styles.categoryKicker}>
              {doc.categoryLabel.toUpperCase()}
            </Text>
            <Text style={styles.docTitle}>{doc.title}</Text>
            <Text style={styles.unitName}>{doc.establishmentName}</Text>

            <View style={styles.divider} />

            <View style={styles.metaRow}>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Versão</Text>
                <Text style={styles.metaValue}>{doc.version}</Text>
              </View>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Data de revisão</Text>
                <Text style={styles.metaValue}>{doc.reviewDate}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Visualização do anexo</Text>

          <View style={styles.previewContainer}>
            <TouchableOpacity
              style={styles.previewSheet}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('DocumentViewer', {
                  document: doc,
                  establishment,
                })
              }
            >
              <Text style={styles.sheetKicker}>
                {doc.establishmentName.toUpperCase()}
              </Text>
              <View style={styles.sheetGoldBar} />
              <Text style={styles.sheetTitle}>{doc.title}</Text>
              <Text style={styles.sheetSub}>
                Versão {doc.version} · Dezembro de 2026
              </Text>
            </TouchableOpacity>

            <View style={styles.previewFooter}>
              <Text style={styles.fileNameLabel}>{doc.fileName}</Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('DocumentViewer', {
                    document: doc,
                    establishment,
                  })
                }
              >
                <Text style={styles.expandLink}>Ampliar</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.shareButton}
            activeOpacity={0.85}
            onPress={handleShare}
          >
            <Ionicons name="share-social-outline" size={20} color="#FAF8F3" />
            <Text style={styles.shareButtonText}>Compartilhar PDF</Text>
          </TouchableOpacity>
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
                } else if (tab.id === 'documents') {
                  navigation.navigate('Documents', { establishment });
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
    paddingBottom: 22,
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
    marginBottom: 12,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#C7D5D9',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 20,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  categoryKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    color: '#1E6B5C',
    marginBottom: 6,
  },
  docTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  unitName: {
    fontSize: 15,
    color: '#5E6E73',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0EEE6',
    marginVertical: 14,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 13,
    color: '#6C7D82',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  previewContainer: {
    backgroundColor: '#E9EFEA',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },
  previewSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 14,
  },
  sheetKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#1E6B5C',
    marginBottom: 8,
  },
  sheetGoldBar: {
    width: 28,
    height: 2.5,
    backgroundColor: '#D4B05E',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  sheetSub: {
    fontSize: 13,
    color: '#6C7D82',
  },
  previewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileNameLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0B343E',
  },
  expandLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  shareButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  shareButtonText: {
    color: '#FAF8F3',
    fontSize: 16,
    fontWeight: 'bold',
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