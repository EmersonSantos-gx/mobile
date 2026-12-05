import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Linking,
  Dimensions,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function ConfirmEmailScreen({ navigation, route }) {
  const email = route.params?.email || '';
  const [resending, setResending] = useState(false);

  async function handleOpenEmail() {
    try {
      const supported = await Linking.canOpenURL('mailto:');
      if (supported) {
        await Linking.openURL('mailto:');
      } else {
        Alert.alert(
          'Atenção',
          'Não foi possível abrir a aplicação de e-mail automaticamente. Abre a tua caixa de entrada manualmente.'
        );
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível abrir a aplicação de e-mail.');
    }
  }

  async function handleResendLink() {
    if (resending) return;

    try {
      setResending(true);
      // Quando ligarmos à API, chamamos o endpoint de reenvio aqui:
      // await authService.resendConfirmationEmail(email);
      Alert.alert(
        'Link reenviado',
        email
          ? `Enviámos um novo link de confirmação para ${email}.`
          : 'Enviámos um novo link de confirmação para o teu e-mail.'
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível reenviar o link. Tenta novamente.');
    } finally {
      setResending(false);
    }
  }

  function handleBackToLogin() {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      {/* Gravura decorativa no canto superior direito */}
      <Image
        source={require('../../../../assets/Gravura_2.png')}
        style={styles.topGraphic}
        resizeMode="contain"
      />

      {/* Logótipo no topo */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../../../../assets/AssinaturaNutrysanB.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Conteúdo central */}
      <View style={styles.content}>
        {/* Ícone de e-mail com círculo e visto dourado */}
        <View style={styles.iconOuterRing}>
          <View style={styles.iconInnerCircle}>
            <View style={styles.mailIconWrapper}>
              <Ionicons name="mail-outline" size={44} color="#D4B05E" />
              <View style={styles.checkBadge}>
                <Ionicons name="checkmark" size={14} color="#0B343E" />
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.subtitle}>Cadastro criado com sucesso</Text>
        <Text style={styles.title}>Confirme seu e-mail</Text>

        <Text style={styles.description}>
          Enviamos um link para o e-mail informado no cadastro. Abra a mensagem
          e toque no link para confirmar sua conta.
        </Text>

        {/* Botão Abrir meu e-mail */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleOpenEmail}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>Abrir meu e-mail</Text>
        </TouchableOpacity>

        {/* Ajuda e reenvio */}
        <Text style={styles.spamText}>
          Não recebeu? Verifique a pasta de spam.
        </Text>

        <TouchableOpacity
          onPress={handleResendLink}
          disabled={resending}
          activeOpacity={0.7}
        >
          <Text style={styles.resendLink}>
            {resending ? 'A reenviar...' : 'Reenviar link de confirmação'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Rodapé Voltar ao login */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={handleBackToLogin}
        activeOpacity={0.7}
      >
        <Text style={styles.footerText}>Voltar ao login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B343E',
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 36,
    justifyContent: 'space-between',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -15,
    width: width * 0.48,
    height: height * 0.28,
    opacity: 0.2,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: width * 0.36,
    height: 86,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconOuterRing: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  iconInnerCircle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mailIconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    right: -6,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#D4B05E',
    borderWidth: 2,
    borderColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D4B05E',
    marginBottom: 10,
    textAlign: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#C7D5D9',
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 36,
    paddingHorizontal: 6,
  },
  primaryButton: {
    backgroundColor: '#FAF8F3',
    width: '100%',
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  primaryButtonText: {
    color: '#0B343E',
    fontSize: 17,
    fontWeight: 'bold',
  },
  spamText: {
    fontSize: 14,
    color: '#C7D5D9',
    textAlign: 'center',
    marginBottom: 12,
  },
  resendLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#D4B05E',
    textAlign: 'center',
  },
  footerButton: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  footerText: {
    fontSize: 15,
    color: '#C7D5D9',
    fontWeight: '500',
  },
});