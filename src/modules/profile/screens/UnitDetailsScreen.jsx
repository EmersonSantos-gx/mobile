import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import ScreenHeader from '../../../shared/components/ScreenHeader';

export default function UnitDetailsScreen({ navigation, route }) {
  const unit = route?.params?.establishment || {
    id: '1',
    name: 'Dev & Code',
    corporateName: 'Dev & Code Alimentos Ltda.',
    cnpj: '00.000.000/0001-00',
    cnae: '5611-2/01',
    type: 'Restaurante',
    street: 'Rua das Palmeiras, 120',
    neighborhood: 'Pajuçara',
    city: 'Maceió',
    uf: 'AL',
    cep: '57030-000',
    responsibleName: 'Mariana Costa',
    whatsapp: '(82) 9 0000-0000',
    email: 'contato@devcode.example',
    conformity: 86,
    lastInspection: {
      dateLabel: '07 dez 2026',
      title: 'Boas práticas de cozinha',
      blocksCount: 6,
      answersCount: 24,
    },
  };

  const subtitleText = [
    unit.type || unit.segment || 'Restaurante',
    [unit.neighborhood, unit.city ? `${unit.city}${unit.uf ? ` — ${unit.uf}` : ''}` : null]
      .filter(Boolean)
      .join(', '),
  ]
    .filter(Boolean)
    .join(' · ');

  async function handleOpenMap() {
    const query = encodeURIComponent(
      `${unit.street || ''}, ${unit.neighborhood || ''}, ${unit.city || 'Maceió'} - ${unit.uf || 'AL'}`
    );
    const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Localização', 'Não foi possível abrir o mapa.');
    }
  }

  async function handleOpenWhatsApp() {
    const digits = String(unit.whatsapp || '').replace(/\D/g, '');
    if (!digits) return;
    const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
    const url = `https://wa.me/${fullNumber}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('WhatsApp', unit.whatsapp);
    }
  }

  async function handleOpenEmail() {
    if (!unit.email) return;
    try {
      await Linking.openURL(`mailto:${unit.email}`);
    } catch {
      Alert.alert('E-mail', unit.email);
    }
  }

  const lastInsp = unit.lastInspection || {
    dateLabel: '07 dez 2026',
    title: 'Boas práticas de cozinha',
    blocksCount: 6,
    answersCount: 24,
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B343E" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho padronizado com botão quadrado arredondado */}
        <ScreenHeader
          navigation={navigation}
          kicker="FICHA DA UNIDADE"
          title={unit.name || unit.trade_name || 'Unidade'}
          subtitle={subtitleText}
        />

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão 1: Dados da empresa */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBox}>
                <Ionicons name="storefront-outline" size={20} color="#1E6B5C" />
              </View>
              <Text style={styles.cardTitle}>Dados da empresa</Text>
            </View>

            <Text style={styles.fieldLabel}>Razão social</Text>
            <Text style={styles.fieldValueStrong}>
              {unit.corporateName || unit.corporate_name || `${unit.name} Ltda.`}
            </Text>

            <View style={styles.twoColRow}>
              <View style={styles.colHalf}>
                <Text style={styles.fieldLabel}>CNPJ</Text>
                <Text style={styles.fieldValueStrong}>
                  {unit.cnpj || 'Não informado'}
                </Text>
              </View>

              <View style={styles.colHalf}>
                <Text style={styles.fieldLabel}>CNAE principal</Text>
                <Text style={styles.fieldValueStrong}>
                  {unit.cnae || '5611-2/01'}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.addressRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.fieldLabel}>Endereço</Text>
                <Text style={styles.fieldValueStrong}>
                  {[unit.street, unit.neighborhood].filter(Boolean).join(' · ') ||
                    'Endereço não cadastrado'}
                </Text>
                <Text style={styles.addressSub}>
                  {[
                    unit.city ? `${unit.city}${unit.uf ? ` — ${unit.uf}` : ''}` : null,
                    unit.cep ? `CEP ${unit.cep}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.pinButton}
                onPress={handleOpenMap}
                activeOpacity={0.75}
              >
                <Ionicons name="location-outline" size={22} color="#1E6B5C" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Cartão 2: Responsável */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBox}>
                <Ionicons name="person-outline" size={20} color="#1E6B5C" />
              </View>
              <Text style={styles.cardTitle}>Responsável</Text>
            </View>

            <Text style={styles.responsibleName}>
              {unit.responsibleName || unit.responsible_name || 'Mariana Costa'}
            </Text>

            <View style={styles.contactInlineRow}>
              <Text style={styles.contactLabel}>WhatsApp</Text>
              <TouchableOpacity onPress={handleOpenWhatsApp} activeOpacity={0.7}>
                <Text style={styles.contactLink}>
                  {unit.whatsapp || '(82) 9 0000-0000'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.contactInlineRow, { marginBottom: 0 }]}>
              <Text style={styles.contactLabel}>E-mail</Text>
              <TouchableOpacity onPress={handleOpenEmail} activeOpacity={0.7}>
                <Text style={styles.contactLink}>
                  {unit.email || 'contato@unidade.com.br'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Cartão 3: Última inspeção */}
          <View style={styles.card}>
            <View style={styles.inspectionTopRow}>
              <View style={styles.cardHeaderRowNoMargin}>
                <View style={styles.cardIconBox}>
                  <Ionicons
                    name="clipboard-outline"
                    size={20}
                    color="#1E6B5C"
                  />
                </View>
                <Text style={styles.cardTitle}>Última inspeção</Text>
              </View>

              <Text style={styles.inspectionDate}>{lastInsp.dateLabel}</Text>
            </View>

            <Text style={styles.inspectionTitle}>{lastInsp.title}</Text>
            <Text style={styles.inspectionMeta}>
              {lastInsp.blocksCount} blocos concluídos · {lastInsp.answersCount}{' '}
              respostas
            </Text>

            <View style={styles.cardDivider} />

            <TouchableOpacity
              style={styles.historyLinkRow}
              activeOpacity={0.75}
              onPress={() =>
                navigation.navigate('InspectionReport', { establishment: unit })
              }
            >
              <Text style={styles.historyLinkText}>
                Ver histórico de inspeções
              </Text>
              <Ionicons name="arrow-forward" size={19} color="#1E6B5C" />
            </TouchableOpacity>
          </View>

          {/* Botão principal: Editar dados da unidade */}
          <TouchableOpacity
            style={styles.editButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('EditUnit', {
                establishment: unit,
              })
            }
          >
            <Ionicons name="pencil-outline" size={18} color="#D4B05E" />
            <Text style={styles.editButtonText}>Editar dados da unidade</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra de navegação inferior padronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={unit}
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
    marginTop: -30,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardHeaderRowNoMargin: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  fieldLabel: {
    fontSize: 12,
    color: '#6C7D82',
    marginBottom: 4,
  },
  fieldValueStrong: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  twoColRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  colHalf: {
    flex: 1,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#ECEFEF',
    marginVertical: 14,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressSub: {
    fontSize: 13,
    color: '#5E6E73',
    marginTop: -10,
  },
  pinButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F8F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  responsibleName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  contactInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  contactLabel: {
    fontSize: 14,
    color: '#5E6E73',
  },
  contactLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  inspectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  inspectionDate: {
    fontSize: 13,
    color: '#6C7D82',
  },
  inspectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 4,
  },
  inspectionMeta: {
    fontSize: 13,
    color: '#5E6E73',
  },
  historyLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyLinkText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  editButton: {
    backgroundColor: '#0B343E',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
});