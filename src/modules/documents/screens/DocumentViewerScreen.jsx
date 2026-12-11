import React from 'react';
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
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

export default function DocumentViewerScreen({ navigation, route }) {
  const doc = route?.params?.document || getDocumentById('doc-2');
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
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#C7D5D9" />
            <Text style={styles.backText}>Detalhes do documento</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Visualização do PDF</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.fileTopName}>{doc.fileName}</Text>

          <View style={styles.viewerFrame}>
            <View style={styles.pageSheet}>
              <Text style={styles.sheetKicker}>
                {doc.establishmentName.toUpperCase()}
              </Text>
              <View style={styles.sheetGoldBar} />
              <Text style={styles.sheetTitle}>{doc.title}</Text>
              <Text style={styles.sheetMeta}>
                Versão {doc.version} · Dezembro de 2026
              </Text>

              <Text style={styles.blockHeading}>Apresentação</Text>
              <Text style={styles.blockBody}>{doc.summary}</Text>

              <Text style={styles.blockHeading}>Seções do documento</Text>
              {(doc.sections || []).map((sec) => (
                <Text key={sec} style={styles.sectionItem}>
                  {sec}
                </Text>
              ))}

              <Text style={styles.pageNumber}>1</Text>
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

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="Documents"
        establishment={establishment}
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
  fileTopName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  viewerFrame: {
    backgroundColor: '#E9EFEA',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },
  pageSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 22,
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
    marginBottom: 6,
  },
  sheetMeta: {
    fontSize: 13,
    color: '#6C7D82',
    marginBottom: 20,
  },
  blockHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  blockBody: {
    fontSize: 14,
    color: '#4F6066',
    lineHeight: 21,
    marginBottom: 18,
  },
  sectionItem: {
    fontSize: 14,
    color: '#5E6E73',
    marginBottom: 8,
  },
  pageNumber: {
    marginTop: 14,
    textAlign: 'right',
    fontSize: 12,
    color: '#7A8A8F',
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
});