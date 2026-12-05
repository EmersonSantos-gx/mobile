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

const ATTENTION_POINTS = [
  {
    id: '1',
    title: 'Identificação dos alimentos',
    description: 'Embalagens abertas sem etiqueta de validade.',
  },
  {
    id: '2',
    title: 'Controle de temperatura',
    description: 'Faltam registros no turno da tarde.',
  },
];

export default function InspectionReportScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('inspections');

  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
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

          {/* Botão Voltar */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#D4B05E" />
            <Text style={styles.backText}>Painel · {establishment.name}</Text>
          </TouchableOpacity>

          {/* Título e data/setor */}
          <Text style={styles.title}>Relatório da inspeção</Text>
          <Text style={styles.subtitle}>
            04 de dezembro de 2026 · Cozinha
          </Text>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão de Conformidade Geral (sobreposto ao cabeçalho) */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>CONFORMIDADE GERAL</Text>

            <View style={styles.percentRow}>
              <Text style={styles.percentValue}>
                {establishment.conformity}%
              </Text>
              <View style={styles.trendBadge}>
                <Text style={styles.trendText}>+8 pontos no mês</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statGreen]}>25</Text>
                <Text style={styles.statLabel}>Conformes</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statAmber]}>4</Text>
                <Text style={styles.statLabel}>Não conformes</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statNeutral]}>1</Text>
                <Text style={styles.statLabel}>Não se aplica</Text>
              </View>
            </View>
          </View>

          {/* Seção: Síntese da vistoria */}
          <Text style={styles.sectionTitle}>Síntese da vistoria</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>
              Boas práticas de manipulação
            </Text>
            <Text style={styles.infoCardDescription}>
              A equipe verificou 30 itens. Quatro exigem correções no preparo e
              na conservação.
            </Text>
          </View>

          {/* Seção: Pontos de atenção */}
          <Text style={styles.sectionTitle}>Pontos de atenção</Text>
          {ATTENTION_POINTS.map((point) => (
            <View key={point.id} style={styles.attentionCard}>
              <Text style={styles.attentionTitle}>{point.title}</Text>
              <Text style={styles.attentionDescription}>
                {point.description}
              </Text>
            </View>
          ))}

          {/* Botão: Consultar plano de ação */}
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('PendingActions', { establishment })
            }
          >
            <Text style={styles.actionButtonText}>
              Consultar plano de ação
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#D4B05E" />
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
    paddingBottom: 64,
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
    fontSize: 30,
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
    marginTop: -40,
  },
  summaryCard: {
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
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5E6E73',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  percentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  percentValue: {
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statGreen: {
    color: '#1E6B5C',
  },
  statAmber: {
    color: '#8C621D',
  },
  statNeutral: {
    color: '#0B343E',
  },
  statLabel: {
    fontSize: 12,
    color: '#6C7D82',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  infoCardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 8,
  },
  infoCardDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 21,
  },
  attentionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  attentionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  attentionDescription: {
    fontSize: 14,
    color: '#5E6E73',
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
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