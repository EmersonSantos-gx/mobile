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
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import {
  addDocumentRecord,
  pickDocumentFile,
} from '../services/documentService';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

const DOC_TYPES = ['Manual', 'Inspeção', 'Licença', 'POP'];

function formatDateInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function AddDocumentScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('documents');
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [docType, setDocType] = useState('Manual');
  const [title, setTitle] = useState('');
  const [version, setVersion] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);

  const canSave = Boolean(title.trim());

  async function handleSelectFile() {
    const picked = await pickDocumentFile(title || 'manual-boas-praticas');
    if (picked) {
      setAttachedFile(picked);
    }
  }

  async function handleSaveDocument() {
    if (!title.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome do documento.');
      return;
    }

    const fileInfo =
      attachedFile || (await pickDocumentFile(title.trim())) || {};

    const savedDoc = addDocumentRecord({
      type: docType,
      title: title.trim(),
      establishmentName: establishment.name,
      version: version.trim() || '1.0',
      reviewDate: reviewDate.trim() || '07/12/2026',
      fileName: fileInfo.fileName,
      fileUri: fileInfo.fileUri,
    });

    navigation.navigate('DocumentSaved', {
      document: savedDoc,
      establishment,
    });
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
              <Text style={styles.backText}>Documentos</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Adicionar documento</Text>

            <View style={styles.establishmentBox}>
              <View style={styles.estIconBox}>
                <Ionicons
                  name="storefront-outline"
                  size={20}
                  color="#D4B05E"
                />
              </View>
              <View style={styles.estTextCol}>
                <Text style={styles.estCaption}>ESTABELECIMENTO</Text>
                <Text style={styles.estName}>{establishment.name}</Text>
              </View>
              <Ionicons name="chevron-down" size={20} color="#FAF8F3" />
            </View>
          </View>

          <View style={styles.body}>
            <Text style={styles.label}>Tipo de documento</Text>
            <View style={styles.typeRow}>
              {DOC_TYPES.map((type) => {
                const isSelected = docType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      isSelected && styles.typeChipSelected,
                    ]}
                    onPress={() => setDocType(type)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        isSelected && styles.typeChipTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Nome do documento</Text>
            <TextInput
              style={styles.input}
              placeholder="Informe o nome"
              placeholderTextColor="#6C7D82"
              value={title}
              onChangeText={setTitle}
            />

            <View style={styles.twoColRow}>
              <View style={styles.col}>
                <Text style={styles.label}>Versão</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: 1.0"
                  placeholderTextColor="#6C7D82"
                  keyboardType="decimal-pad"
                  value={version}
                  onChangeText={setVersion}
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Data de revisão</Text>
                <TextInput
                  style={styles.input}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#6C7D82"
                  keyboardType="numeric"
                  value={reviewDate}
                  onChangeText={(txt) => setReviewDate(formatDateInput(txt))}
                  maxLength={10}
                />
              </View>
            </View>

            <Text style={styles.label}>Arquivo anexo</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={handleSelectFile}
              activeOpacity={0.8}
            >
              <Ionicons
                name={
                  attachedFile ? 'document-attach-outline' : 'cloud-upload-outline'
                }
                size={26}
                color="#1E6B5C"
              />
              <Text style={styles.uploadText}>
                {attachedFile ? attachedFile.fileName : 'Selecionar arquivo'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                canSave ? styles.saveButtonEnabled : styles.saveButtonDisabled,
              ]}
              onPress={handleSaveDocument}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.saveButtonText,
                  canSave
                    ? styles.saveButtonTextEnabled
                    : styles.saveButtonTextDisabled,
                ]}
              >
                Salvar documento
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
  flex: {
    flex: 1,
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
    paddingTop: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  typeChip: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeChipSelected: {
    backgroundColor: '#0B343E',
    borderColor: '#0B343E',
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
  },
  typeChipTextSelected: {
    color: '#FAF8F3',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 16,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  uploadBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E0D8',
    borderRadius: 16,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 22,
  },
  uploadText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
    textAlign: 'center',
  },
  saveButton: {
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#DCE0DD',
  },
  saveButtonEnabled: {
    backgroundColor: '#0B343E',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButtonTextDisabled: {
    color: '#6C7D82',
  },
  saveButtonTextEnabled: {
    color: '#FAF8F3',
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