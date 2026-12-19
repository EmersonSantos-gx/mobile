import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { profileService } from '../../modules/profile/services/profileService';
import { useEstablishment } from '../context/EstablishmentContext';

const TABS = [
  { id: 'Home', label: 'Início', icon: 'home-outline', activeIcon: 'home' },
  {
    id: 'Inspections',
    label: 'Inspeções',
    icon: 'clipboard-outline',
    activeIcon: 'clipboard',
  },
  {
    id: 'PlansSchedule',
    label: 'Planos',
    icon: 'git-branch-outline',
    activeIcon: 'git-branch',
  },
  {
    id: 'Documents',
    label: 'Documentos',
    icon: 'folder-outline',
    activeIcon: 'folder',
  },
  {
    id: 'Profile',
    label: 'Perfil',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];

const INSPECTION_ROUTES = [
  'Inspections',
  'InspectionPreparation',
  'InspectionExecution',
  'InspectionCompleted',
  'InspectionReport',
];

export default function BottomTabBar({
  navigation,
  activeRoute,
  establishment,
  userAvatarUri,
}) {
  const insets = useSafeAreaInsets();
  const { selectedEstablishment } = useEstablishment();
  const activeEstablishment = selectedEstablishment?.id
    ? selectedEstablishment
    : establishment || null;

  const [avatarUri, setAvatarUri] = useState(userAvatarUri || null);

  useEffect(() => {
    let active = true;

    async function loadAvatar() {
      if (userAvatarUri !== undefined) {
        setAvatarUri(userAvatarUri);
        return;
      }
      try {
        const profile = await profileService.getProfile();
        if (active && profile?.avatarUri) {
          setAvatarUri(profile.avatarUri);
        }
      } catch {
        // Mantém o ícone padrão caso não haja foto salva
      }
    }

    loadAvatar();
    return () => {
      active = false;
    };
  }, [activeRoute, userAvatarUri]);

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 12) + 6 },
      ]}
    >
      <View style={styles.pillContainer}>
        {TABS.map((tab) => {
          const isActive =
            tab.id === 'Inspections'
              ? INSPECTION_ROUTES.includes(activeRoute)
              : activeRoute === tab.id;

          const isProfileWithPhoto = tab.id === 'Profile' && Boolean(avatarUri);

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              activeOpacity={0.75}
              onPress={() => {
                if (activeRoute === tab.id) return;
                if (tab.id === 'Home') {
                  navigation.navigate('Home', {
                    selectedEstablishment: activeEstablishment,
                  });
                } else {
                  navigation.navigate(tab.id, {
                    establishment: activeEstablishment,
                  });
                }
              }}
            >
              <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
                {isProfileWithPhoto ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={[
                      styles.avatarThumb,
                      isActive && styles.avatarThumbActive,
                    ]}
                  />
                ) : (
                  <Ionicons
                    name={isActive ? tab.activeIcon : tab.icon}
                    size={20}
                    color={isActive ? '#1E6B5C' : '#5E6E73'}
                  />
                )}
              </View>
              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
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
  wrapper: {
    backgroundColor: '#FAF8F3',
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  pillContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#ECECE6',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  iconPill: {
    width: 42,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  iconPillActive: {
    backgroundColor: '#E3F1EC',
  },
  avatarThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D8CFAF',
  },
  avatarThumbActive: {
    borderColor: '#1E6B5C',
    borderWidth: 2,
  },
  label: {
    fontSize: 10.5,
    color: '#5E6E73',
    fontWeight: '500',
    textAlign: 'center',
  },
  labelActive: {
    color: '#1E6B5C',
    fontWeight: '700',
  },
});