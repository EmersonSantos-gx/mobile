import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { profileService } from '../services/profileService';
import BottomTabBar from '../../../shared/components/BottomTabBar';

export default function EditProfileScreen({ navigation, route }) {
  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [fullName, setFullName] = useState('Rafael Duarte');
  const [roleTitle, setRoleTitle] = useState('Consultor sanitário');
  const [expertiseArea, setExpertiseArea] = useState('Segurança dos alimentos');
  const [avatarUri, setAvatarUri] = useState(null);

  useEffect(() => {
    profileService.getProfile().then((data) => {
      setFullName(data.fullName);
      setRoleTitle(data.roleTitle);
      setExpertiseArea(data.expertiseArea);
      setAvatarUri(data.avatarUri);
    });
  }, []);

  async function handleSave() {
    if (!fullName.trim()) {
      Alert.alert('Atenção', 'Informe seu nome completo.');
      return;
    }
    await profileService.saveProfile({
      fullName: fullName.trim(),
      roleTitle: roleTitle.trim(),
      expertiseArea: expertiseArea.trim(),
      avatarUri,
    });
    Alert.alert('Perfil salvo', 'Seus dados foram atualizados.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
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
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={18} color="#D4B05E" />
              <Text style={styles.backText}>Meu perfil</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Editar perfil</Text>
          </View>

          <View style={styles.card}>
            <TouchableOpacity
              style={styles.avatarWrap}
              activeOpacity={0.8}
              onPress={() =>
                profileService.openPhotoOptions(
                  setAvatarUri,
                  Boolean(avatarUri)
                )
              }
            >
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Ionicons name="camera-outline" size={28} color="#D4B05E" />
                </View>
              )}
              <Text style={styles.photoHint}>Alterar foto</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholderTextColor="#6C7D82"
            />

            <Text style={styles.label}>Cargo / função</Text>
            <TextInput
              style={styles.input}
              value={roleTitle}
              onChangeText={setRoleTitle}
              placeholderTextColor="#6C7D82"
            />

            <Text style={styles.label}>Área de atuação</Text>
            <TextInput
              style={styles.input}
              value={expertiseArea}
              onChangeText={setExpertiseArea}
              placeholderTextColor="#6C7D82"
            />

            <TouchableOpacity
              style={styles.btn}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Text style={styles.btnText}>Salvar alterações</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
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
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 28,
  },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 30,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: '#FAF8F3',
    fontSize: 28,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 22,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  avatarWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: {
    color: '#1E6B5C',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0B343E',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF8F3',
    borderWidth: 1,
    borderColor: '#DCE2DF',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: '#0B343E',
    marginBottom: 14,
  },
  btn: {
    backgroundColor: '#0B343E',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnText: {
    color: '#FAF8F3',
    fontSize: 15,
    fontWeight: 'bold',
  },
});