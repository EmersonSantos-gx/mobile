import React from 'react';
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
import BottomTabBar from '../../../shared/components/BottomTabBar';

const { width } = Dimensions.get('window');

export default function InspectionCompletedScreen({ navigation, route }) {
  const establishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };
  const template = route?.params?.template || {
    title: 'Boas práticas de cozinha',
  };
  const totalBlocks = route?.params?.totalBlocks || 6;
  const totalQuestions = route?.params?.totalQuestions || 24;
  const inspectionId = route?.params?.inspectionId || null;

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

          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.backRow}
              onPress={() =>
                navigation.navigate('InspectionReport', { establishment })
              }
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={16} color="#D4B05E" />
              <Text style={styles.backText}>Inspeções</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.kicker}>INSPEÇÃO DO ESTABELECIMENTO</Text>
          <Text style={styles.title}>{establishment.name}</Text>
          <Text style={styles.subtitle}>{template.title}</Text>
        </View>

        <View style={styles.body}>
          {/* Card principal de conclusão */}
          <View style={styles.completedCard}>
            <View style={styles.badgeOuter}>
              <View style={styles.badgeInner}>
                <Ionicons name="checkmark" size={32} color="#D4B05E" />
              </View>
            </View>

            <Text style={styles.completedTitle}>Inspeção concluída</Text>
            <Text style={styles.completedDesc}>
              As {totalQuestions} respostas foram registradas.{'\n'}O relatório
              da visita está disponível.
            </Text>
          </View>

          {/* Resumo da visita */}
          <Text style={styles.sectionTitle}>Resumo da visita</Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.rowLabel}>Estabelecimento</Text>
              <Text style={styles.rowValue}>{establishment.name}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.rowLabel}>Blocos concluídos</Text>
              <Text style={styles.rowValue}>
                {totalBlocks} de {totalBlocks}
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.summaryRowLast]}>
              <Text style={styles.rowLabel}>Perguntas respondidas</Text>
              <Text style={styles.rowValue}>
                {totalQuestions} de {totalQuestions}
              </Text>
            </View>
          </View>

          {/* Botão Ver relatório da inspeção */}
          <TouchableOpacity
            style={styles.reportButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('InspectionReport', {
                establishment,
                inspectionId,
              })
            }
          >
            <Text style={styles.reportButtonText}>
              Ver relatório da inspeção
            </Text>
            <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backLink}
            activeOpacity={0.75}
            onPress={() =>
              navigation.navigate('InspectionPreparation', { establishment })
            }
          >
            <Text style={styles.backLinkText}>Voltar para inspeções</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="InspectionPreparation"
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
    paddingBottom: 26,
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#D4B05E',
    fontSize: 15,
    fontWeight: '600',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#D4B05E',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#C7D5D9',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -32,
  },
  completedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 22,
  },
  badgeOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1,
    borderColor: '#D4B05E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  badgeInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 8,
  },
  completedDesc: {
    fontSize: 14,
    color: '#5E6E73',
    textAlign: 'center',
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECECE6',
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F2EFE7',
  },
  summaryRowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 14,
    color: '#5E6E73',
  },
  rowValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  reportButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  reportButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  backLinkText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
});