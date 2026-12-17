import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import api from '../../../services/api';
import {
  addDocumentRecord,
  pickDocumentFile,
} from '../services/documentService';
import { compressEvidenceImage } from '../../../shared/utils/compressImage';
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

const DOC_TYPES = ['Manual', 'Inspeção', 'Licença', 'POP'];

function formatDateInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function getTodayFormatted() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function isImageFile(file) {
  if (!file) return false;
  if (file.mimeType && String(file.mimeType).startsWith('image/')) {
    return true;
  }
  const target = `${file.fileName || ''} ${file.fileUri || ''}`.toLowerCase();
  return /\.(jpe?g|png|webp|heic|heif)(\?|$|\s)/i.test(target);
}

async function prepareAttachment(picked) {
  if (!picked?.fileUri) return picked;
  if (!isImageFile(picked)) return picked;

  const compressedUri = await compressEvidenceImage(picked.fileUri, {
    maxWidth: 1280,
    compress: 0.72,
  });

  const baseName = (picked.fileName || `documento-${Date.now()}`).replace(
    /\.[^.]+$/,
    ''
  );

  return {
    ...picked,
    fileUri: compressedUri,
    fileName: `${baseName}.jpg`,
    mimeType: 'image/jpeg',
  };
}

export default function AddDocumentScreen({ navigation, route }) {
  const [establishment, setEstablishment] = useState(
    route?.params?.establishment || null
  );
  const [docType, setDocType] = useState('Manual');
  const [title, setTitle] = useState('');
  const [version, setVersion] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function ensureEstablishment() {
      if (route?.params?.establishment?.id) {
        setEstablishment(route.params.establishment);
        return;
      }

      try {
        const { data } = await api.get('/establishments');
        if (active && Array.isArray(data) && data.length > 0) {
          const u = data[0];
          setEstablishment({
            ...u,
            id: String(u.id),
            name: u.trade_name || u.name || 'Unidade',
            conformity: u.conformity_score ?? 0,
          });
        }
      } catch {
        if (active) setEstablishment(null);
      }
    }

    ensureEstablishment();
    return () => {
      active = false;
    };
  }, [route?.params?.establishment]);

  const canSave = Boolean(
    establishment?.id && title.trim() && !saving && !processingFile
  );

  async function handleSelectFile() {
    try {
      setProcessingFile(true);
      const picked = await pickDocumentFile(title || 'documento-sanitario');
      if (picked) {
        const prepared = await prepareAttachment(picked);
        setAttachedFile(prepared);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo.');
    } finally {
      setProcessingFile(false);
    }
  }

  async function handleSaveDocument() {
    if (!establishment?.id) {
      Alert.alert(
        'Estabelecimento obrigatório',
        'Aguarde o vínculo de uma unidade no Painel Admin antes de salvar.'
      );
      return;
    }

    if (!title.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome do documento.');
      return;
    }

    try {
      setSaving(true);
      let fileInfo = attachedFile;

      if (!fileInfo) {
        const picked = await pickDocumentFile(title.trim());
        fileInfo = picked ? await prepareAttachment(picked) : {};
      }

      const savedDoc = await addDocumentRecord({
        type: docType,
        title: title.trim(),
        establishmentId: establishment.id,
        establishmentName: establishment.name,
        version: version.trim() || '1.0',
        reviewDate: reviewDate.trim() || getTodayFormatted(),
        fileName: fileInfo?.fileName,
        fileUri: fileInfo?.fileUri,
      });

      navigation.navigate('DocumentSaved', {
        document: savedDoc,
        establishment,
      });
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o documento.');
    } finally {
      setSaving(false);
    }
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
                <Text style={styles.estName} numberOfLines={1}>
                  {establishment?.name || 'Nenhuma unidade vinculada'}
                </Text>
              </View>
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
              disabled={processingFile || saving}
              activeOpacity={0.8}
            >
              {processingFile ? (
                <>
                  <ActivityIndicator size="small" color="#1E6B5C" />
                  <Text style={styles.uploadText}>Otimizando arquivo...</Text>
                </>
              ) : (
                <>
                  <Ionicons
                    name={
                      attachedFile
                        ? 'document-attach-outline'
                        : 'cloud-upload-outline'
                    }
                    size={26}
                    color="#1E6B5C"
                  />
                  <Text style={styles.uploadText} numberOfLines={2}>
                    {attachedFile
                      ? attachedFile.fileName
                      : 'Selecionar arquivo ou imagem'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                canSave ? styles.saveButtonEnabled : styles.saveButtonDisabled,
              ]}
              onPress={handleSaveDocument}
              disabled={!canSave}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#FAF8F3" />
              ) : (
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
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
});