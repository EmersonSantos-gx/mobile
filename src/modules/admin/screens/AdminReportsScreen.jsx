import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import api from '../../../services/api';
import AdminBottomTabBar from '../../../shared/components/AdminBottomTabBar';

const CATEGORIES = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'RDC', label: 'RDC' },
  { key: 'CERTIFICADOS', label: 'Certificados' },
  { key: 'CONTRATOS', label: 'Contratos' },
  { key: 'MODELOS', label: 'Modelos' },
];

const UPLOAD_CATEGORIES = CATEGORIES.filter((c) => c.key !== 'TODOS');

function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '';
  const size = Number(bytes);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(raw) {
  if (!raw) return 'Sem data';
  const d = String(raw).slice(0, 10).split('-');
  if (d.length === 3) return `${d[2]}/${d[1]}/${d[0]}`;
  return String(raw).slice(0, 10);
}

function getCategoryLabel(catKey) {
  const found = CATEGORIES.find(
    (c) => c.key === String(catKey || '').toUpperCase()
  );
  return found ? found.label : catKey || 'RDC';
}

function getCategoryIcon(catKey) {
  switch (String(catKey || '').toUpperCase()) {
    case 'RDC':
      return 'book-outline';
    case 'CERTIFICADOS':
      return 'ribbon-outline';
    case 'CONTRATOS':
      return 'document-lock-outline';
    case 'MODELOS':
      return 'copy-outline';
    default:
      return 'folder-outline';
  }
}

function isImageMime(mimeType, fileName) {
  if (String(mimeType || '').startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif)$/i.test(String(fileName || ''));
}

function resolveFileUrl(fileUrl) {
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  const base = String(api.defaults.baseURL || '').replace(/\/+$/, '');
  const path = String(fileUrl).startsWith('/') ? fileUrl : `/${fileUrl}`;
  return `${base}${path}`;
}

export default function AdminReportsScreen({ navigation, route }) {
  const adminUser = route?.params?.user || {
    name: 'Administrador',
    role: 'ADMIN',
  };

  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);

  // Estado do modal de upload
  const [uploadVisible, setUploadVisible] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('RDC');
  const [uploadDescription, setUploadDescription] = useState('');
  const [pickedFile, setPickedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadLibrary = useCallback(async () => {
    try {
      const { data } = await api.get('/library');
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  async function onRefresh() {
    setRefreshing(true);
    await loadLibrary();
    setRefreshing(false);
  }

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'TODOS' ||
        String(item.category || '').toUpperCase() === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q) ||
        String(item.file_name || '').toLowerCase().includes(q) ||
        getCategoryLabel(item.category).toLowerCase().includes(q)
      );
    });
  }, [items, selectedCategory, search]);

  function resetUploadModal() {
    setUploadTitle('');
    setUploadCategory('RDC');
    setUploadDescription('');
    setPickedFile(null);
    setUploadVisible(false);
  }

  async function handlePickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      setPickedFile({
        uri: asset.uri,
        name: asset.name || `arquivo-${Date.now()}.pdf`,
        type: asset.mimeType || 'application/pdf',
        size: asset.size || null,
      });
      if (!uploadTitle.trim() && asset.name) {
        setUploadTitle(asset.name.replace(/\.[^/.]+$/, ''));
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo.');
    }
  }

  async function handlePickImage() {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso à galeria para enviar imagens da RDC ou certificados.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const fileName =
        asset.fileName || `imagem-${Date.now()}.jpg`;
      setPickedFile({
        uri: asset.uri,
        name: fileName,
        type: asset.mimeType || 'image/jpeg',
        size: asset.fileSize || null,
      });
      if (!uploadTitle.trim() && asset.fileName) {
        setUploadTitle(asset.fileName.replace(/\.[^/.]+$/, ''));
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  }

  async function handleUploadSubmit() {
    if (!uploadTitle.trim()) {
      Alert.alert('Título obrigatório', 'Informe um título para o arquivo.');
      return;
    }
    if (!pickedFile) {
      Alert.alert(
        'Arquivo obrigatório',
        'Selecione um PDF ou uma imagem para enviar.'
      );
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('title', uploadTitle.trim());
      formData.append('category', uploadCategory);
      formData.append('description', uploadDescription.trim());
      formData.append('file', {
        uri: pickedFile.uri,
        name: pickedFile.name,
        type: pickedFile.type,
      });

      await api.post('/library', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      resetUploadModal();
      await loadLibrary();
      Alert.alert('Sucesso', 'Arquivo salvo na Biblioteca da Consultoria.');
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Não foi possível enviar o arquivo agora. Verifique a conexão.';
      Alert.alert('Erro no envio', msg);
    } finally {
      setUploading(false);
    }
  }

  async function handleOpenOrShare(item) {
    const fullUrl = resolveFileUrl(item.file_url);
    if (!fullUrl) {
      Alert.alert('Arquivo indisponível', 'O link deste item não foi encontrado.');
      return;
    }

    try {
      setActionId(item.id);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare && FileSystem.cacheDirectory) {
        const safeName = String(item.file_name || `arquivo-${item.id}`)
          .replace(/[^\w.-]/g, '_');
        const localPath = `${FileSystem.cacheDirectory}${safeName}`;
        const downloaded = await FileSystem.downloadAsync(fullUrl, localPath);
        await Sharing.shareAsync(downloaded.uri, {
          mimeType: item.mime_type || undefined,
          dialogTitle: item.title || 'Abrir arquivo',
        });
      } else {
        await Linking.openURL(fullUrl);
      }
    } catch {
      try {
        await Linking.openURL(fullUrl);
      } catch {
        Alert.alert('Erro', 'Não foi possível abrir este arquivo.');
      }
    } finally {
      setActionId(null);
    }
  }

  function handleDeleteItem(item) {
    Alert.alert(
      'Remover arquivo',
      `Deseja remover "${item.title}" da biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionId(item.id);
              await api.delete(`/library/${item.id}`);
              setItems((prev) => prev.filter((x) => x.id !== item.id));
            } catch {
              Alert.alert('Erro', 'Não foi possível remover o item.');
            } finally {
              setActionId(null);
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#072C35" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backRow}
          onPress={() =>
            navigation.navigate('AdminOverview', { user: adminUser })
          }
        >
          <Ionicons name="chevron-back" size={18} color="#D4B05E" />
          <Text style={styles.backText}>Visão geral</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Biblioteca da Consultoria</Text>
            <Text style={styles.subtitle}>
              Armazene e busque imagens da RDC, certificados, contratos e
              modelos.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.headerAddBtn}
            activeOpacity={0.85}
            onPress={() => setUploadVisible(true)}
          >
            <Ionicons name="add" size={22} color="#072C35" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filtros por categoria */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catChip, active && styles.catChipActive]}
                onPress={() => setSelectedCategory(cat.key)}
              >
                <Text
                  style={[
                    styles.catChipText,
                    active && styles.catChipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Busca */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6C7D82" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar RDC, certificado, contrato ou palavra-chave..."
            placeholderTextColor="#8A999E"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#8A999E" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Lista */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#1E6B5C" />
            <Text style={styles.emptyText}>Carregando biblioteca...</Text>
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="library-outline" size={32} color="#8A999E" />
            <Text style={styles.emptyTitle}>Nenhum arquivo encontrado</Text>
            <Text style={styles.emptyText}>
              Toque no botão "+" acima para adicionar imagens da RDC,
              certificados ou contratos.
            </Text>
          </View>
        ) : (
          filteredItems.map((item) => {
            const isImg = isImageMime(item.mime_type, item.file_name);
            const isBusy = actionId === item.id;
            const sizeLabel = formatFileSize(item.file_size);

            return (
              <View key={String(item.id)} style={styles.itemCard}>
                <View style={styles.itemTopRow}>
                  <View
                    style={[
                      styles.iconBox,
                      isImg && styles.iconBoxImage,
                    ]}
                  >
                    <Ionicons
                      name={isImg ? 'image-outline' : getCategoryIcon(item.category)}
                      size={20}
                      color={isImg ? '#8C621D' : '#1E6B5C'}
                    />
                  </View>

                  <View style={styles.itemInfo}>
                    <View style={styles.badgeRow}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>
                          {getCategoryLabel(item.category)}
                        </Text>
                      </View>
                      <Text style={styles.metaDate}>
                        {formatDate(item.created_at)}
                        {sizeLabel ? ` · ${sizeLabel}` : ''}
                      </Text>
                    </View>

                    <Text style={styles.itemTitle}>{item.title}</Text>
                    {item.description ? (
                      <Text style={styles.itemDesc} numberOfLines={2}>
                        {item.description}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.itemActions}>
                  <TouchableOpacity
                    style={styles.openBtn}
                    activeOpacity={0.8}
                    disabled={isBusy}
                    onPress={() => handleOpenOrShare(item)}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color="#0B343E" />
                    ) : (
                      <>
                        <Ionicons
                          name="share-outline"
                          size={15}
                          color="#0B343E"
                        />
                        <Text style={styles.openBtnText}>
                          Abrir / Compartilhar
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    activeOpacity={0.8}
                    disabled={isBusy}
                    onPress={() => handleDeleteItem(item)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#B44C4C" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal de upload */}
      <Modal
        visible={uploadVisible}
        transparent
        animationType="slide"
        onRequestClose={resetUploadModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo item na biblioteca</Text>
              <TouchableOpacity onPress={resetUploadModal}>
                <Ionicons name="close" size={22} color="#5E6E73" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.inputLabel}>Título</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: Tabela de Temperaturas RDC 216"
                placeholderTextColor="#9AA6AD"
                value={uploadTitle}
                onChangeText={setUploadTitle}
              />

              <Text style={styles.inputLabel}>Categoria</Text>
              <View style={styles.modalCatRow}>
                {UPLOAD_CATEGORIES.map((cat) => {
                  const active = uploadCategory === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      style={[
                        styles.modalCatChip,
                        active && styles.modalCatChipActive,
                      ]}
                      onPress={() => setUploadCategory(cat.key)}
                    >
                      <Text
                        style={[
                          styles.modalCatChipText,
                          active && styles.modalCatChipTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>Descrição (opcional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Anotações rápidas para facilitar a busca..."
                placeholderTextColor="#9AA6AD"
                multiline
                value={uploadDescription}
                onChangeText={setUploadDescription}
              />

              <Text style={styles.inputLabel}>Arquivo</Text>
              <View style={styles.pickRow}>
                <TouchableOpacity
                  style={styles.pickBtn}
                  onPress={handlePickDocument}
                >
                  <Ionicons name="document-text-outline" size={18} color="#1E6B5C" />
                  <Text style={styles.pickBtnText}>Selecionar PDF</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.pickBtn}
                  onPress={handlePickImage}
                >
                  <Ionicons name="image-outline" size={18} color="#1E6B5C" />
                  <Text style={styles.pickBtnText}>Imagem da galeria</Text>
                </TouchableOpacity>
              </View>

              {pickedFile ? (
                <View style={styles.pickedPreview}>
                  <Ionicons name="checkmark-circle" size={18} color="#1E6B5C" />
                  <Text style={styles.pickedName} numberOfLines={1}>
                    {pickedFile.name}
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.submitBtn, uploading && { opacity: 0.7 }]}
                disabled={uploading}
                onPress={handleUploadSubmit}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#FAF8F3" />
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={18}
                      color="#D4B05E"
                    />
                    <Text style={styles.submitBtnText}>
                      Salvar na biblioteca
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AdminBottomTabBar
        navigation={navigation}
        activeRoute="AdminOverview"
        user={adminUser}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F3',
  },
  header: {
    backgroundColor: '#072C35',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 22,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 14,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D4B05E',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#C7D5D9',
    lineHeight: 19,
  },
  headerAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#D4B05E',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  filterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
    paddingVertical: 10,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  catChipActive: {
    backgroundColor: '#0B343E',
  },
  catChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#5E6E73',
  },
  catChipTextActive: {
    color: '#FAF8F3',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4E1D8',
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0B343E',
  },
  scroll: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    color: '#6C7D82',
    textAlign: 'center',
    lineHeight: 19,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    padding: 14,
    marginBottom: 12,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxImage: {
    backgroundColor: '#FBF3DC',
  },
  itemInfo: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  categoryBadge: {
    backgroundColor: '#E7F3EE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1E6B5C',
    letterSpacing: 0.4,
  },
  metaDate: {
    fontSize: 11.5,
    color: '#7A8A8F',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 2,
  },
  itemDesc: {
    fontSize: 12.5,
    color: '#5E6E73',
    lineHeight: 18,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F2EFE7',
  },
  openBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBF3DC',
    borderWidth: 1,
    borderColor: '#E5CE8E',
    height: 38,
    borderRadius: 10,
    gap: 6,
  },
  openBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B343E',
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F0D6D6',
    backgroundColor: '#FDF4F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 44, 53, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B343E',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE2DF',
    backgroundColor: '#FAF8F3',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0B343E',
  },
  textArea: {
    height: 76,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  modalCatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalCatChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
    borderWidth: 1,
    borderColor: '#ECE8DF',
  },
  modalCatChipActive: {
    backgroundColor: '#E6F3EE',
    borderColor: '#1E6B5C',
  },
  modalCatChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E6E73',
  },
  modalCatChipTextActive: {
    color: '#1E6B5C',
  },
  pickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pickBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#1E6B5C',
    backgroundColor: '#E7F3EE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pickBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E6B5C',
  },
  pickedPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: '#EBF3F0',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  pickedName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
  },
  submitBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 8,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF8F3',
  },
});