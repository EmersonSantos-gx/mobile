import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function DeveloperScreen({ navigation }) {
  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backRow}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={18} color="#D4B05E" />
          <Text style={styles.backText}>Meu perfil</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Desenvolvedor</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.org}>GxDev · Emerson S. Ferreira</Text>
        <Text style={styles.desc}>
          Nutrysan Consultoria Sanitária — Aplicativo mobile em React Native
          (Expo Go), painel administrativo web e API Node.js + MySQL 8.4 LTS.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF8F3' },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 30,
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  backText: { color: '#D4B05E', fontSize: 15, fontWeight: '600' },
  title: { color: '#FAF8F3', fontSize: 28, fontWeight: 'bold' },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 22,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  org: { fontSize: 18, fontWeight: 'bold', color: '#0B343E', marginBottom: 8 },
  desc: { fontSize: 14, color: '#5E6E73', lineHeight: 21 },
});