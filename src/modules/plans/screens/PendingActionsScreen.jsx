import React, { useState } from 'react';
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

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

const TODAY_ACTIONS = [
  {
    id: '1',
    title: 'Etiquetar embalagens abertas',
    subtitle: 'Estoque · Responsável pelo turno',
    urgent: true,
  },
  {
    id: '2',
    title: 'Completar registro de temperatura',
    subtitle: 'Cozinha · Líder de produção',
    urgent: true,
  },
];

const UPCOMING_ACTIONS = [
  {
    id: '3',
    title: 'Revisar planilha de higienização',
    subtitle: '07 dez · Cozinha',
    urgent: false,
  },
  {
    id: '4',
    title: 'Conferir validade dos insumos',
    subtitle: '08 dez · Estoque',
    urgent: false,
  },
  {
    id: '5',
    title: 'Orientar a equipe de preparo',
    subtitle: '09 dez · Cozinha',
    urgent: false,
  },
];

export default function PendingActionsScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('plans');

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  const totalPending = TODAY_ACTIONS.length + UPCOMING_ACTIONS.length;

  function handleOpenAction(action) {
    Alert.alert(action.title, `${action.subtitle}\n\nDetalhes da ação em breve.`);
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho escuro */}
        <View style={styles.headerBackground}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          {/* Logótipo horizontal */}
          <Image
            source={require('../../../../assets/Nutrysanicon.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          {/* Botão Voltar */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Painel · {establishment.name}</Text>
          </TouchableOpacity>

          {/* Título e subtítulo */}
          <Text style={styles.title}>Ações pendentes</Text>
          <Text style={styles.subtitle}>
            Plano de ação · Cozinha e estoque
          </Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão resumo (sobreposto ao cabeçalho) */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCount}>{totalPending} pendências</Text>

            <View style={styles.dueTodayBadge}>
              <Text style={styles.dueTodayText}>
                {TODAY_ACTIONS.length} vencem hoje
              </Text>
            </View>
          </View>

          {/* Seção: Hoje · 5 dez */}
          <Text style={styles.sectionTitle}>Hoje · 5 dez</Text>
          {TODAY_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => handleOpenAction(item)}
            >
              <View style={[styles.accentBar, styles.accentBarUrgent]} />
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{item.title}</Text>
                <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#4F6066" />
            </TouchableOpacity>
          ))}

          {/* Seção: Próximos prazos */}
          <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>
            Próximos prazos
          </Text>
          {UPCOMING_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => handleOpenAction(item)}
            >
              <View style={[styles.accentBar, styles.accentBarUpcoming]} />
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{item.title}</Text>
                <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#4F6066" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Barra de navegação inferior */}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 56,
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
    marginBottom: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: '#FAF8F3',
    fontWeight: '500',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 26,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  dueTodayBadge: {
    backgroundColor: '#F3E9D2',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  dueTodayText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#7A561E',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  sectionTitleSpaced: {
    marginTop: 14,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  accentBar: {
    width: 3,
    height: 36,
    borderRadius: 2,
    marginRight: 14,
  },
  accentBarUrgent: {
    backgroundColor: '#B58938',
  },
  accentBarUpcoming: {
    backgroundColor: '#5B8C82',
  },
  actionContent: {
    flex: 1,
    paddingRight: 10,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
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