import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function SecurityAccountScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function handleChangePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Atenção', 'Preencha todos os campos de senha.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Atenção', 'A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Atenção', 'A confirmação da senha não confere.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    Alert.alert('Senha atualizada', 'Sua senha de acesso foi alterada.');
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Meu perfil</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Segurança e senha</Text>
          <Text style={styles.subtitle}>Gerenciar o acesso à conta</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Senha atual</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Digite sua senha atual"
          />

          <Text style={styles.label}>Nova senha</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Digite a nova senha"
          />

          <Text style={styles.label}>Confirmar nova senha</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repita a nova senha"
          />

          <TouchableOpacity style={styles.btn} onPress={handleChangePassword}>
            <Text style={styles.btnText}>Atualizar senha</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF8F3' },
  content: { paddingBottom: 28 },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 34,
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  backText: { color: '#D4B05E', fontSize: 15, fontWeight: '600' },
  title: { color: '#FAF8F3', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#C7D5D9', fontSize: 14, marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 22,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  label: { fontSize: 13, fontWeight: '600', color: '#0B343E', marginBottom: 6 },
  input: {
    backgroundColor: '#FAF8F3',
    borderWidth: 1,
    borderColor: '#DCE2DF',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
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
  btnText: { color: '#FAF8F3', fontSize: 15, fontWeight: 'bold' },
});