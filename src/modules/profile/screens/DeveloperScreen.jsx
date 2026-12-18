import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';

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
  const currentEstablishment = route?.params?.establishment || {
    id: null,
    name: 'Nenhuma unidade selecionada',
    conformity: 0,
  };

  async function handleOpenLink(url, fallbackTitle) {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(fallbackTitle, url);
      }
    } catch {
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
        {/* Cabeçalho com botão ←, título centralizado e logo N */}
        <View style={styles.header}>
          <Image
            source={require('../../../../assets/Gravura_2.png')}
            style={styles.topGraphic}
            resizeMode="contain"
          />

          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              activeOpacity={0.75}
              onPress={() => {
                if (navigation?.canGoBack?.()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Profile', {
                    establishment: currentEstablishment,
                  });
                }
              }}
            >
              <Ionicons name="arrow-back" size={20} color="#FAF8F3" />
            </TouchableOpacity>

            <Text
              style={styles.headerTitle}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              Desenvolvedor
            </Text>

            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogoIcon}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.headerSubtitle}>
            Créditos e canais de contato
          </Text>
        </View>

        <View style={styles.body}>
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
              <Text style={styles.contactValue}>
                {DEVELOPER_INFO.websiteLabel}
              </Text>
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
              <Text style={styles.contactValue}>
                {DEVELOPER_INFO.phoneLabel}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#7A8A8F" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={currentEstablishment}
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
    paddingBottom: 24,
  },
  header: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 56,
    overflow: 'hidden',
  },
  topGraphic: {
    position: 'absolute',
    top: -10,
    right: -20,
    width: 180,
    height: 190,
    opacity: 0.2,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 42,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoIcon: {
    width: 42,
    height: 42,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FAF8F3',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    paddingHorizontal: 8,
  },
  headerSubtitle: {
    textAlign: 'center',
    fontSize: 13,
    color: '#C7D5D9',
    marginTop: 8,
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
});