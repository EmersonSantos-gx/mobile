import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';
import { useAppAlert } from '../../../shared/context/AlertContext';

export default function SecurityAccountScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function handleChangePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showAlert({
        type: 'warning',
        title: 'Campos obrigatórios',
        message: 'Preencha todos os campos de senha antes de continuar.',
        primaryText: 'Entendi',
      });
      return;
    }
    if (newPassword.length < 6) {
      showAlert({
        type: 'warning',
        title: 'Senha curta',
        message: 'A nova senha deve ter pelo menos **6 caracteres**.',
        primaryText: 'Entendi',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert({
        type: 'warning',
        title: 'Senhas diferentes',
        message: 'A confirmação da senha não confere com a **nova senha**.',
        primaryText: 'Corrigir',
      });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showAlert({
      type: 'success',
      title: 'Senha atualizada',
      message: 'Sua senha de acesso ao aplicativo foi alterada com sucesso.',
      primaryText: 'Voltar ao perfil',
      onPrimary: () => navigation.goBack(),
    });
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          navigation={navigation}
          title="Segurança e senha"
          subtitle="Gerenciar o acesso à conta"
          bottomPadding={34}
        />

        <View style={styles.card}>
          <Text style={styles.label}>Senha atual</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Digite sua senha atual"
            placeholderTextColor="#6C7D82"
          />

          <Text style={styles.label}>Nova senha</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Digite a nova senha"
            placeholderTextColor="#6C7D82"
          />

          <Text style={styles.label}>Confirmar nova senha</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repita a nova senha"
            placeholderTextColor="#6C7D82"
          />

          <TouchableOpacity
            style={styles.btn}
            onPress={handleChangePassword}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>Atualizar senha</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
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
  content: {
    paddingBottom: 28,
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 22,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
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