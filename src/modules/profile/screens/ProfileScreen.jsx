import React, { useState, useCallback } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import { profileService } from '../services/profileService';
import { sessionService } from '../../../services/sessionService';
import BottomTabBar from '../../../shared/components/BottomTabBar';
import { useAppAlert } from '../../../shared/context/AlertContext';
import { useEstablishment } from '../../../shared/context/EstablishmentContext';

const { width } = Dimensions.get('window');

async function persistAvatarLocally(uri) {
  if (!uri) return null;
  if (/^https?:\/\//i.test(uri)) return uri;
  if (!FileSystem.documentDirectory) return uri;

  try {
    const extMatch = String(uri).match(/\.(png|jpe?g|webp)(\?.*)?$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const dest = `${FileSystem.documentDirectory}profile_avatar_${Date.now()}.${ext}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch {
    return uri;
  }
}

export default function ProfileScreen({ navigation, route }) {
  const { showAlert } = useAppAlert();
  const { selectedEstablishment, clearSelectedEstablishment } =
    useEstablishment();

  const currentEstablishment =
    (selectedEstablishment?.id && selectedEstablishment) ||
    (route?.params?.establishment?.id && route.params.establishment) || {
      id: null,
      name: 'Nenhuma unidade selecionada',
      conformity: 0,
    };

  const [user, setUser] = useState({
    name: 'Consultor(a)',
    initials: 'NU',
    roleLabel: 'Consultor sanitário',
    pendingFields: 0,
    avatarUri: null,
  });

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProfile() {
        try {
          const data = await profileService.getProfile();
          if (!active) return;

          const fullName = (data?.fullName || '').trim();
          const initials = fullName
            ? fullName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0].toUpperCase())
                .join('')
            : 'NU';

          const pendingCount = Number(data?.pendingFields) || 0;
          const savedAvatar = data?.avatarUri || data?.avatar_url || null;

          setUser({
            name: fullName || 'Consultor(a)',
            initials,
            roleLabel: data?.roleTitle || 'Consultor sanitário',
            pendingFields: pendingCount,
            avatarUri: savedAvatar,
          });
        } catch {
          // Mantém o estado atual se falhar a leitura
        }
      }

      loadProfile();
      return () => {
        active = false;
      };
    }, [])
  );

  function handleChangeProfilePhoto() {
    profileService.openPhotoOptions(async (uri) => {
      try {
        const finalUri = uri ? await persistAvatarLocally(uri) : null;
        const saved = await profileService.saveProfile({ avatarUri: finalUri });
        const nextAvatar =
          saved?.avatarUri !== undefined
            ? saved.avatarUri
            : saved?.avatar_url !== undefined
            ? saved.avatar_url
            : finalUri;

        setUser((prev) => ({ ...prev, avatarUri: nextAvatar }));
      } catch {
        showAlert({
          type: 'error',
          title: 'Erro ao salvar foto',
          message: 'Não foi possível atualizar a foto de perfil agora.',
          primaryText: 'OK',
        });
      }
    }, Boolean(user.avatarUri));
  }

  const MENU_ITEMS = [
    {
      id: 'personal',
      icon: 'person-outline',
      title: 'Dados pessoais e profissionais',
      subtitle: 'Identificação, contato e atuação',
      onPress: () =>
        navigation.navigate('PersonalData', {
          establishment: currentEstablishment,
        }),
    },
    {
      id: 'establishments',
      icon: 'storefront-outline',
      title: 'Estabelecimentos',
      subtitle: 'Consultar fichas e cadastrar unidades',
      onPress: () =>
        navigation.navigate('ProfileEstablishments', {
          establishment: currentEstablishment,
        }),
    },
    {
      id: 'security',
      icon: 'lock-closed-outline',
      title: 'Segurança e senha',
      subtitle: 'Gerenciar o acesso à conta',
      onPress: () =>
        navigation.navigate('SecurityAccount', {
          establishment: currentEstablishment,
        }),
    },
    {
      id: 'generate-report',
      icon: 'document-text-outline',
      title: 'Gerar relatório',
      subtitle: 'Enviar inspeção concluída ao painel web',
      onPress: () =>
        navigation.navigate('GenerateReport', {
          establishment: currentEstablishment,
        }),
    },
    {
      id: 'notifications',
      icon: 'notifications-outline',
      title: 'Notificações',
      subtitle: 'Escolher os avisos que desejo receber',
      onPress: () =>
        navigation.navigate('NotificationPreferences', {
          establishment: currentEstablishment,
        }),
    },
  ];

  function handleLogout() {
    showAlert({
      type: 'warning',
      title: 'Sair da conta',
      message: 'Deseja realmente encerrar sua sessão no **Nutrysan**?',
      primaryText: 'Sair da conta',
      onPrimary: async () => {
        try {
          await sessionService.clearSession();
          await profileService.clearProfile();
        } finally {
          await clearSelectedEstablishment();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }
      },
      secondaryText: 'Cancelar',
    });
  }

  const hasUnit = Boolean(currentEstablishment?.id);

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

          {/* Topo: Logótipo + MEU PERFIL */}
          <View style={styles.topBar}>
            <Image
              source={require('../../../../assets/Nutrysanicon.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text style={styles.topLabel}>MEU PERFIL</Text>
          </View>

          {/* Avatar + Nome + Cargo + Botão Editar */}
          <View style={styles.profileCenter}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatarRing}>
                {user.avatarUri ? (
                  <Image
                    key={user.avatarUri}
                    source={{ uri: user.avatarUri }}
                    style={styles.avatarImage}
                    onError={() =>
                      setUser((prev) => ({ ...prev, avatarUri: null }))
                    }
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarInitials}>{user.initials}</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={styles.cameraButton}
                activeOpacity={0.8}
                onPress={handleChangeProfilePhoto}
              >
                <Ionicons name="camera-outline" size={16} color="#FAF8F3" />
              </TouchableOpacity>
            </View>

            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userRole}>{user.roleLabel}</Text>

            <TouchableOpacity
              style={styles.editProfileButton}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('PersonalData', {
                  establishment: currentEstablishment,
                })
              }
            >
              <Text style={styles.editProfileText}>Editar perfil</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Corpo principal */}
        <View style={styles.body}>
          {/* Cartão do Estabelecimento atual (sobreposto ao cabeçalho) */}
          <View style={styles.establishmentCard}>
            <View style={styles.establishmentTop}>
              <View style={styles.establishmentTextWrap}>
                <Text style={styles.establishmentLabel}>
                  ESTABELECIMENTO ATUAL
                </Text>
                <Text style={styles.establishmentName}>
                  {currentEstablishment.name}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Establishments', {
                    currentId: currentEstablishment.id,
                  })
                }
                activeOpacity={0.7}
              >
                <Text style={styles.changeLink}>
                  {hasUnit ? 'Trocar' : 'Selecionar'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.pendingRow}>
              <View style={styles.pendingLeft}>
                <View
                  style={[
                    styles.pendingDot,
                    user.pendingFields === 0 && styles.pendingDotOk,
                  ]}
                />
                <Text style={styles.pendingText}>
                  {user.pendingFields > 0
                    ? `${user.pendingFields} ${
                        user.pendingFields === 1
                          ? 'dado pendente'
                          : 'dados pendentes'
                      }`
                    : hasUnit
                    ? 'Cadastro em dia'
                    : 'Aguardando vínculo de unidade'}
                </Text>
              </View>

              {hasUnit && (
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('EditUnit', {
                      establishment: currentEstablishment,
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Text style={styles.completeLink}>Completar cadastro</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Seção: Central do consultor */}
          <Text style={styles.sectionTitle}>Central do consultor</Text>

          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, index) => (
              <View key={item.id}>
                <TouchableOpacity
                  style={styles.menuRow}
                  activeOpacity={0.7}
                  onPress={item.onPress}
                >
                  <View style={styles.menuIconBox}>
                    <Ionicons name={item.icon} size={20} color="#1E6B5C" />
                  </View>

                  <View style={styles.menuTextContent}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  </View>

                  <Ionicons name="chevron-forward" size={19} color="#4F6066" />
                </TouchableOpacity>

                {index < MENU_ITEMS.length - 1 && (
                  <View style={styles.menuDivider} />
                )}
              </View>
            ))}
          </View>

          {/* Cartão Desenvolvedor */}
          <TouchableOpacity
            style={styles.developerCard}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('Developer', {
                establishment: currentEstablishment,
              })
            }
          >
            <View>
              <Text style={styles.developerTitle}>Desenvolvedor</Text>
              <Text style={styles.developerSubtitle}>
                GxDev · Emerson S. Ferreira
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={19} color="#4F6066" />
          </TouchableOpacity>

          {/* Botão Sair da conta */}
          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.7}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Sair da conta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra de navegação inferior padronizada com foto sincronizada */}
      <BottomTabBar
        navigation={navigation}
        activeRoute="Profile"
        establishment={currentEstablishment}
        userAvatarUri={user.avatarUri}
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
  headerBackground: {
    backgroundColor: '#0B343E',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 58,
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
    marginBottom: 20,
  },
  headerLogo: {
    width: 155,
    height: 44,
  },
  topLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D4B05E',
    letterSpacing: 0.8,
  },
  profileCenter: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 14,
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    padding: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(250, 248, 243, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 98,
    height: 98,
    borderRadius: 49,
  },
  avatarFallback: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: '#174A56',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#D4B05E',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0B343E',
    borderWidth: 1.5,
    borderColor: '#FAF8F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 30,
    fontWeight: '500',
    color: '#FAF8F3',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 15,
    color: '#C7D5D9',
    marginBottom: 16,
  },
  editProfileButton: {
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  body: {
    paddingHorizontal: 22,
    marginTop: -34,
  },
  establishmentCard: {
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
  establishmentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  establishmentTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  establishmentLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6C7D82',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  establishmentName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0B343E',
  },
  changeLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#ECEFEF',
    marginVertical: 14,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pendingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pendingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#C59A3D',
  },
  pendingDotOk: {
    backgroundColor: '#1E6B5C',
  },
  pendingText: {
    fontSize: 14,
    color: '#6E5A38',
  },
  completeLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 14,
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ECECE6',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EBF3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuTextContent: {
    flex: 1,
    paddingRight: 8,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#6C7D82',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F0F1EC',
  },
  developerCard: {
    backgroundColor: '#EFECE3',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  developerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B343E',
    marginBottom: 2,
  },
  developerSubtitle: {
    fontSize: 13,
    color: '#5E6E73',
  },
  logoutButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4F6066',
  },
});