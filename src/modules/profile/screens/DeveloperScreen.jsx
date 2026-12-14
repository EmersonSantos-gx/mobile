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
import ScreenHeader from '../../../shared/components/ScreenHeader';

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
        <ScreenHeader
          navigation={navigation}
          title="Desenvolvedor"
          subtitle="Créditos e canais de contato"
        />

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