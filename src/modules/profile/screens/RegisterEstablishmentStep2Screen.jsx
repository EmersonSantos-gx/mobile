import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function formatPhone(value = '') {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function RegisterEstablishmentStep2Screen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const step1Data = route?.params?.step1Data || {};
  const extraApiData = route?.params?.extraCnpjData || {};

  const [responsibleName, setResponsibleName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [phone, setPhone] = useState(
    extraApiData.phone ? formatPhone(extraApiData.phone) : ''
  );
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  function scrollToField(yOffset) {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: yOffset, animated: true });
    }, 120);
  }

  function handleSaveEstablishment() {
    if (!responsibleName.trim() || whatsapp.replace(/\D/g, '').length < 10) {
      Alert.alert(
        'Atenção',
        'Informe o nome do responsável e um WhatsApp válido.'
      );
      return;
    }

    const newEstablishment = {
      id: String(Date.now()),
      name: step1Data.trade_name || 'Nova Unidade',
      corporate_name: step1Data.corporate_name || '',
      cnpj: step1Data.cnpj || '',
      type: step1Data.segment || 'Restaurante',
      location: `${step1Data.neighborhood || 'Centro'}${
        step1Data.city ? `, ${step1Data.city}` : ''
      }`,
      responsible_name: responsibleName.trim(),
      whatsapp,
      phone,
      conformity: 0,
    };

    Alert.alert(
      'Estabelecimento salvo',
      `${newEstablishment.name} foi adicionado à lista da sessão.`,
      [
        {
          text: 'Ver unidades',
          onPress: () =>
            navigation.navigate('Establishments', {
              newEstablishment,
            }),
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom:
              Math.max(insets.bottom, 24) +
              (keyboardHeight > 0 ? keyboardHeight * 0.45 : 24),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Etapa 1 de 2</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Contato do responsável</Text>
          <Text style={styles.subtitle}>
            {step1Data.trade_name || 'Unidade em cadastro'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nome do responsável *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Marina Duarte"
            placeholderTextColor="#8A999E"
            value={responsibleName}
            onChangeText={setResponsibleName}
            onFocus={() => scrollToField(60)}
          />

          <Text style={styles.label}>WhatsApp *</Text>
          <TextInput
            style={styles.input}
            keyboardType="phone-pad"
            placeholder="(82) 9 0000-0000"
            placeholderTextColor="#8A999E"
            value={whatsapp}
            onChangeText={(v) => setWhatsapp(formatPhone(v))}
            onFocus={() => scrollToField(130)}
          />

          <Text style={styles.label}>Telefone fixo (opcional)</Text>
          <TextInput
            style={styles.input}
            keyboardType="phone-pad"
            placeholder="(82) 0000-0000"
            placeholderTextColor="#8A999E"
            value={phone}
            onChangeText={(v) => setPhone(formatPhone(v))}
            onFocus={() => scrollToField(200)}
          />

          <TouchableOpacity style={styles.btn} onPress={handleSaveEstablishment}>
            <Text style={styles.btnText}>Cadastrar estabelecimento</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF8F3' },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 32,
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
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
    color: '#0B343E',
    marginBottom: 14,
  },
  btn: {
    backgroundColor: '#0B343E',
    borderRadius: 12,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnText: { color: '#FAF8F3', fontSize: 16, fontWeight: 'bold' },
});