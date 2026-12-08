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
import { Ionicons, Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'home', label: 'Início', icon: 'home-outline' },
  { id: 'inspections', label: 'Inspeções', icon: 'clipboard-outline' },
  { id: 'plans', label: 'Planos', icon: 'git-branch-outline' },
  { id: 'documents', label: 'Documentos', icon: 'folder-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person-outline' },
];

export default function HomeScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('home');

  const currentEstablishment = route?.params?.selectedEstablishment || {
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

          {/* Topo: Logótipo horizontal + Sino de notificações */}
          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate('Notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={22} color="#FAF8F3" />
              <View style={styles.notificationDot} />
            </TouchableOpacity>
          </View>

          {/* Data e Saudação */}
          <Text style={styles.dateText}>SÁBADO, 5 DE DEZEMBRO</Text>
          <Text style={styles.greetingText}>Olá, Nutrysan.</Text>

          {/* Seletor de Estabelecimento */}
          <TouchableOpacity
            style={styles.establishmentCard}
            onPress={() =>
              navigation.navigate('Establishments', {
                currentId: currentEstablishment.id,
              })
            }
            activeOpacity={0.8}
          >
            <View style={styles.establishmentLeft}>
              <Ionicons
                name="home-outline"
                size={22}
                color="#D4B05E"
                style={styles.establishmentIcon}
              />
              <View>
                <Text style={styles.establishmentLabel}>ESTABELECIMENTO</Text>
                <Text style={styles.establishmentName}>
                  {currentEstablishment.name}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-down" size={20} color="#C7D5D9" />
          </TouchableOpacity>
        </View>

        {/* Corpo principal (fundo claro) */}
        <View style={styles.body}>
          {/* Cartão de Conformidade (sobreposto ao cabeçalho) */}
          <View style={styles.conformityCard}>
            <View style={styles.conformityLeft}>
              <Text style={styles.conformitySubtitle}>
                ÚLTIMA INSPEÇÃO · 04 DEZ
              </Text>
              <Text style={styles.conformityTitle}>Conformidade</Text>

              <View style={styles.trendBadge}>
                <Text style={styles.trendText}>↑ 8 pontos no mês</Text>
              </View>

              <View style={styles.cardDivider} />

              <TouchableOpacity
                style={styles.reportLink}
                onPress={() =>
                  navigation.navigate('InspectionReport', {
                    establishment: currentEstablishment,
                  })
                }
                activeOpacity={0.7}
              >
                <Text style={styles.reportLinkText}>Ver relatório</Text>
                <Ionicons name="arrow-forward" size={18} color="#0B343E" />
              </TouchableOpacity>
            </View>

            {/* Indicador circular de conformidade */}
            <View style={styles.gaugeWrapper}>
              <View style={styles.gaugeOuterRing}>
                <View style={styles.gaugeArcTop} />
                <View style={styles.gaugeArcRight} />
                <View style={styles.gaugeArcBottom} />
                <View style={styles.gaugeInnerCircle}>
                  <Text style={styles.gaugePercent}>
                    {currentEstablishment.conformity}%
                  </Text>
                  <Text style={styles.gaugeLabel}>conforme</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Dois cartões de métricas */}
          <View style={styles.metricsRow}>
            <TouchableOpacity
              style={styles.metricCard}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('InspectionReport', {
                  establishment: currentEstablishment,
                })
              }
            >
              <Text style={styles.metricNumber}>03</Text>
              <Text style={styles.metricLabel}>Inspeções{'\n'}no mês</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.metricCard}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('PendingActions', {
                  establishment: currentEstablishment,
                })
              }
            >
              <Text style={styles.metricNumber}>05</Text>
              <Text style={styles.metricLabel}>Ações{'\n'}pendentes</Text>
            </TouchableOpacity>
          </View>

          {/* Botão principal: Iniciar inspeção */}
          <TouchableOpacity
            style={styles.startButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('InspectionPreparation', {
                establishment: currentEstablishment,
              })
            }
          >
            <View style={styles.startButtonLeft}>
              <View style={styles.plusIconBox}>
                <Ionicons name="add" size={22} color="#D4B05E" />
              </View>
              <Text style={styles.startButtonText}>Iniciar inspeção</Text>
            </View>
            <Ionicons name="arrow-forward" size={22} color="#D4B05E" />
          </TouchableOpacity>

          {/* Secção: Em andamento */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Em andamento</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('InspectionPreparation', {
                  establishment: currentEstablishment,
                })
              }
            >
              <Text style={styles.seeAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.progressCard}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('InspectionExecution', {
                establishment: currentEstablishment,
              })
            }
          >
            <View style={styles.progressCardTop}>
              <View style={styles.checkIconBox}>
                <Feather name="check-square" size={20} color="#1E6B5C" />
              </View>

              <View style={styles.progressInfo}>
                <Text style={styles.progressTitle}>
                  Boas práticas de manipulação
                </Text>
                <View style={styles.progressSubRow}>
                  <Text style={styles.progressSubtitle}>
                    Cozinha · 18 de 30 itens
                  </Text>
                  <Text style={styles.progressPercent}>60%</Text>
                </View>

                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: '60%' }]} />
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Cartão de alerta: 2 ações vencem hoje */}
          <TouchableOpacity
            style={styles.alertCard}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('PendingActions', {
                establishment: currentEstablishment,
              })
            }
          >
            <View style={styles.alertLeft}>
              <Ionicons
                name="time-outline"
                size={24}
                color="#7A561E"
                style={styles.alertIcon}
              />
              <View>
                <Text style={styles.alertTitle}>2 ações vencem hoje</Text>
                <Text style={styles.alertSubtitle}>Abrir plano de ação</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A561E" />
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
                if (tab.id === 'inspections') {
                  navigation.navigate('InspectionPreparation', {
                    establishment: currentEstablishment,
                  });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PlansSchedule', {
                    establishment: currentEstablishment,
                  });
                } else if (tab.id === 'documents') {
                  navigation.navigate('Documents', {
                    establishment: currentEstablishment,
                  });
                } else if (tab.id === 'profile') {
                  navigation.navigate('Profile', {
                    establishment: currentEstablishment,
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
    paddingBottom: 24,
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D4B05E',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D4B05E',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  greetingText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FAF8F3',
    marginBottom: 22,
  },
  establishmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  establishmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  establishmentIcon: {
    marginRight: 14,
  },
  establishmentLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#A5B8BE',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  establishmentName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -44,
  },
  conformityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  conformityLeft: {
    flex: 1,
    paddingRight: 12,
  },
  conformitySubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6C7D82',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  conformityTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 10,
  },
  trendBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6F4EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E6B5C',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#ECEFEF',
    marginBottom: 12,
  },
  reportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reportLinkText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeOuterRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 8,
    borderColor: '#E8ECEC',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  gaugeArcTop: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 8,
    borderColor: 'transparent',
    borderTopColor: '#257A66',
    borderRightColor: '#257A66',
    borderBottomColor: '#257A66',
    transform: [{ rotate: '25deg' }],
  },
  gaugeArcRight: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 8,
    borderColor: 'transparent',
    borderLeftColor: '#257A66',
    transform: [{ rotate: '-35deg' }],
  },
  gaugeArcBottom: {
    display: 'none',
  },
  gaugeInnerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugePercent: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  gaugeLabel: {
    fontSize: 12,
    color: '#6C7D82',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  metricNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  metricLabel: {
    fontSize: 13,
    color: '#4F6066',
    lineHeight: 18,
  },
  startButton: {
    backgroundColor: '#0B343E',
    borderRadius: 16,
    height: 62,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  startButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  plusIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E6B5C',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  progressCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  checkIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E6F4EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  progressInfo: {
    flex: 1,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  progressSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E6ECEB',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1E6B5C',
    borderRadius: 3,
  },
  alertCard: {
    backgroundColor: '#F3E9D2',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 14,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#5C3D11',
    marginBottom: 2,
  },
  alertSubtitle: {
    fontSize: 13,
    color: '#7A561E',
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