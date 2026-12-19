import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ADMIN_TABS = [
  {
    id: 'AdminOverview',
    label: 'Visão geral',
    icon: 'grid-outline',
    activeIcon: 'grid',
  },
  {
    id: 'AdminUsers',
    label: 'Usuários',
    icon: 'people-outline',
    activeIcon: 'people',
  },
  {
    id: 'AdminEstablishments',
    label: 'Unidades',
    icon: 'storefront-outline',
    activeIcon: 'storefront',
  },
  {
    id: 'AdminSync',
    label: 'Sync',
    icon: 'sync-outline',
    activeIcon: 'sync',
  },
  {
    id: 'AdminProfile',
    label: 'Perfil ADM',
    icon: 'shield-checkmark-outline',
    activeIcon: 'shield-checkmark',
  },
];

const USER_ROUTES = [
  'AdminUsers',
  'AdminAnalyzeRegistration',
  'AdminManageAccess',
];

const OVERVIEW_ROUTES = [
  'AdminOverview',
  'AdminChecklists',
  'AdminEditChecklist',
  'AdminReports',
  'AdminLibrary',
  'AdminSubmissionDetails',
  'AdminVisitReport',
];

export default function AdminBottomTabBar({ navigation, activeRoute }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 12) + 6 },
      ]}
    >
      <View style={styles.pillContainer}>
        {ADMIN_TABS.map((tab) => {
          const isActive =
            tab.id === 'AdminUsers'
              ? USER_ROUTES.includes(activeRoute)
              : tab.id === 'AdminOverview'
              ? OVERVIEW_ROUTES.includes(activeRoute)
              : activeRoute === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              activeOpacity={0.75}
              onPress={() => {
                if (activeRoute === tab.id) return;
                navigation.navigate(tab.id);
              }}
            >
              <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={20}
                  color={isActive ? '#1E6B5C' : '#5E6E73'}
                />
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