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

export default function EstablishmentPanelScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('home');

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    type: 'Restaurante',
    location: 'Pajuçara, Maceió',
    conformity: 86,
  };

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

          {/* Botão Voltar (Estabelecimentos) */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Estabelecimentos</Text>
          </TouchableOpacity>

          {/* Nome e localização do estabelecimento */}
          <Text style={styles.title}>{establishment.name}</Text>
          <Text style={styles.subtitle}>
            {establishment.type} · {establishment.location}
          </Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão de Conformidade (sobreposto ao cabeçalho) */}
          <View style={styles.conformityCard}>
            <Text style={styles.conformitySubtitle}>
              ÚLTIMA INSPEÇÃO · 04 DEZ
            </Text>
            <Text style={styles.conformityTitle}>Conformidade</Text>

            <View style={styles.conformityRow}>
              <Text style={styles.conformityPercent}>
                {establishment.conformity}%
              </Text>

              <View style={styles.trendBadge}>
                <Text style={styles.trendText}>↑ 8 pontos no mês</Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <TouchableOpacity
              style={styles.reportRow}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate('InspectionReport', { establishment })
              }
            >
              <Text style={styles.reportText}>
                Consultar relatório da inspeção
              </Text>
              <Ionicons name="arrow-forward" size={19} color="#1E6B5C" />
            </TouchableOpacity>
          </View>

          {/* Seção: Inspeção em andamento */}
          <Text style={styles.sectionTitle}>Inspeção em andamento</Text>

          <View style={styles.progressCard}>
            <Text style={styles.progressTitle}>
              Boas práticas de manipulação
            </Text>

            <View style={styles.progressSubRow}>
              <Text style={styles.progressSubtitle}>
                Cozinha · 18 de 30 itens verificados
              </Text>
              <Text style={styles.progressPercent}>60%</Text>
            </View>

            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: '60%' }]} />
            </View>

            <TouchableOpacity
              style={styles.continueButton}
              activeOpacity={0.85}
              onPress={() =>
                Alert.alert(
                  'Inspeção',
                  'Continuar inspeção de Boas práticas de manipulação.'
                )
              }
            >
              <Text style={styles.continueButtonText}>Continuar inspeção</Text>
              <Ionicons name="arrow-forward" size={20} color="#D4B05E" />
            </TouchableOpacity>
          </View>

          {/* Seção: Plano de ação */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitleNoMargin}>Plano de ação</Text>
            <Text style={styles.pendingCountText}>5 pendências</Text>
          </View>

          <TouchableOpacity
            style={styles.alertCard}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('PendingActions', { establishment })
            }
          >
            <View style={styles.alertLeft}>
              <Ionicons
                name="time-outline"
                size={23}
                color="#7A561E"
                style={styles.alertIcon}
              />
              <Text style={styles.alertTitle}>2 ações vencem hoje</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A561E" />
          </TouchableOpacity>

          {/* Cartão: Histórico de inspeções */}
          <TouchableOpacity
            style={styles.historyCard}
            activeOpacity={0.8}
            onPress={() =>
              Alert.alert(
                'Histórico',
                `Histórico de inspeções de ${establishment.name} em breve.`
              )
            }
          >
            <View style={styles.historyLeft}>
              <Ionicons
                name="reader-outline"
                size={22}
                color="#5E6E73"
                style={styles.historyIcon}
              />
              <Text style={styles.historyTitle}>Histórico de inspeções</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#5E6E73" />
          </TouchableOpacity>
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
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', { establishment });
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
    paddingBottom: 68,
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
    fontSize: 15,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -44,
  },
  conformityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  conformitySubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6C7D82',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  conformityTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  conformityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  conformityPercent: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#0B343E',
    lineHeight: 48,
  },
  trendBadge: {
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  trendText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#ECEFEF',
    marginBottom: 14,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleNoMargin: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  pendingCountText: {
    fontSize: 14,
    color: '#5E6E73',
    fontWeight: '500',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  progressTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 6,
  },
  progressSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressSubtitle: {
    fontSize: 13,
    color: '#6C7D82',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E6ECEB',
    overflow: 'hidden',
    marginBottom: 18,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 3,
  },
  continueButton: {
    backgroundColor: '#0B343E',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  alertCard: {
    backgroundColor: '#F3E9D2',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  alertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5C3D11',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIcon: {
    marginRight: 12,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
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