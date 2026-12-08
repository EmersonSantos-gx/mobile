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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { getDocumentById } from '../services/documentService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function DocumentSavedScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('documents');
  const doc = route?.params?.document || getDocumentById('doc-2');
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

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
            onPress={() =>
              navigation.navigate('Documents', { establishment })
            }
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#C7D5D9" />
            <Text style={styles.backText}>Acervo da unidade</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Documentos</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.checkCircle}>
            <Ionicons name="checkmark" size={34} color="#1E6B5C" />
          </View>

          <Text style={styles.successTitle}>Documento salvo{'\n'}com sucesso!</Text>
          <Text style={styles.successSub}>
            O arquivo está disponível em {doc.categoryLabel} no acervo de{' '}
            {doc.establishmentName}.
          </Text>

          <View style={styles.fileCard}>
            <View style={styles.pdfBadge}>
              <Text style={styles.pdfBadgeText}>{doc.fileFormat}</Text>
            </View>
            <View style={styles.fileInfo}>
              <Text style={styles.fileTitle}>{doc.title}</Text>
              <Text style={styles.fileName}>{doc.fileName}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.detailsButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('DocumentDetails', {
                documentId: doc.id,
                documentData: doc,
                establishment,
              })
            }
          >
            <Text style={styles.detailsButtonText}>
              Ver detalhes do documento
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backDocsLink}
            activeOpacity={0.75}
            onPress={() =>
              navigation.navigate('Documents', { establishment })
            }
          >
            <Text style={styles.backDocsText}>Voltar para documentos</Text>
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
    paddingTop: 28,
    alignItems: 'center',
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E3F1EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0B343E',
    textAlign: 'center',
    marginBottom: 10,
  },
  successSub: {
    fontSize: 14,
    color: '#5E6E73',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  fileCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  pdfBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  pdfBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  fileInfo: {
    flex: 1,
  },
  fileTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  fileName: {
    fontSize: 13,
    color: '#6C7D82',
  },
  detailsButton: {
    width: '100%',
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  detailsButtonText: {
    color: '#FAF8F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backDocsLink: {
    paddingVertical: 8,
  },
  backDocsText: {
    color: '#1E6B5C',
    fontSize: 15,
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