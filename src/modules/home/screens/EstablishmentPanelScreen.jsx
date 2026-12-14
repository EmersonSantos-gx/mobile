import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';

export default function EstablishmentPanelScreen({ navigation, route }) {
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
        <ScreenHeader
          navigation={navigation}
          title={establishment.name}
          subtitle={`${establishment.type} · ${establishment.location}`}
          bottomPadding={68}
        />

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
                navigation.navigate('InspectionExecution', { establishment })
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

      <BottomTabBar
        navigation={navigation}
        activeRoute="Home"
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
  scrollContent: {
    paddingBottom: 28,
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
});