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
  Linking,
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

const DEVELOPER_INFO = {
  brand: 'GxDev',
  author: 'Emerson S. Ferreira',
  websiteLabel: 'www.gxdev.space',
  websiteUrl: 'https://www.gxdev.space',
  email: 'dev@gxdev.space',
  phoneLabel: '(82) 9 8146-7042',
  phoneHref: 'tel:+5582981467042',
};

export default function DeveloperScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('profile');

  const currentEstablishment = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    conformity: 86,
  };

  async function handleOpenLink(url, fallbackTitle) {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(fallbackTitle, url);
      }
    } catch (error) {
      Alert.alert(fallbackTitle, url);
    }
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

          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={styles.backRow}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={17} color="#D4B05E" />
              <Text style={styles.backText}>Meu perfil</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Desenvolvedor</Text>
          <Text style={styles.subtitle}>Créditos e canais de contato</Text>
        </View>

        {/* Corpo */}
        <View style={styles.body}>
          {/* Cartão principal com emblema */}
          <View style={styles.creditCard}>
            <Image
              source={require('../../../../assets/falcao.png')}
              style={styles.emblemImage}
              resizeMode="contain"
            />

            <Text style={styles.creditCaption}>
              DESENVOLVIMENTO DO APLICATIVO
            </Text>
            <Text style={styles.brandName}>{DEVELOPER_INFO.brand}</Text>
            <View style={styles.goldDivider} />
            <Text style={styles.authorName}>{DEVELOPER_INFO.author}</Text>
          </View>

          {/* Seção Contato do desenvolvedor */}
          <Text style={styles.sectionTitle}>Contato do desenvolvedor</Text>

          <TouchableOpacity
            style={styles.contactCard}
            activeOpacity={0.75}
            onPress={() =>
              handleOpenLink(DEVELOPER_INFO.websiteUrl, 'Site do desenvolvedor')
            }
          >
            <View style={styles.iconBox}>
              <Ionicons name="globe-outline" size={20} color="#1E6B5C" />
            </View>
            <View style={styles.contactTextCol}>
              <Text style={styles.contactLabel}>Site</Text>
              <Text style={styles.contactValue}>{DEVELOPER_INFO.websiteLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A8A8F" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactCard}
            activeOpacity={0.75}
            onPress={() =>
              handleOpenLink(`mailto:${DEVELOPER_INFO.email}`, 'E-mail')
            }
          >
            <View style={styles.iconBox}>
              <Ionicons name="mail-outline" size={20} color="#1E6B5C" />
            </View>
            <View style={styles.contactTextCol}>
              <Text style={styles.contactLabel}>E-mail</Text>
              <Text style={styles.contactValue}>{DEVELOPER_INFO.email}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A8A8F" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactCard}
            activeOpacity={0.75}
            onPress={() =>
              handleOpenLink(DEVELOPER_INFO.phoneHref, 'Telefone')
            }
          >
            <View style={styles.iconBox}>
              <Ionicons name="call-outline" size={20} color="#1E6B5C" />
            </View>
            <View style={styles.contactTextCol}>
              <Text style={styles.contactLabel}>Telefone</Text>
              <Text style={styles.contactValue}>{DEVELOPER_INFO.phoneLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A8A8F" />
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
                    selectedEstablishment: currentEstablishment,
                  });
                } else if (tab.id === 'inspections') {
                  navigation.navigate('InspectionReport', {
                    establishment: currentEstablishment,
                  });
                } else if (tab.id === 'plans') {
                  navigation.navigate('PendingActions', {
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
    marginBottom: 18,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#D4B05E',
  },
  title: {
    fontSize: 28,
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
    marginTop: -32,
  },
  creditCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  emblemImage: {
    width: 124,
    height: 124,
    marginBottom: 14,
  },
  creditCaption: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: '#6C7D82',
    marginBottom: 6,
  },
  brandName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  goldDivider: {
    width: 46,
    height: 2,
    backgroundColor: '#D4B05E',
    borderRadius: 1,
    marginVertical: 12,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4F6066',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  contactTextCol: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 13,
    color: '#6C7D82',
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