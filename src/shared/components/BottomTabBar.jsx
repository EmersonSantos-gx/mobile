import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TABS = [
  { id: 'Home', label: 'Início', icon: 'home-outline', activeIcon: 'home' },
  {
    id: 'InspectionPreparation',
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

export default function BottomTabBar({ navigation, activeRoute, establishment }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.pillContainer}>
        {TABS.map((tab) => {
          const isActive = activeRoute === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              activeOpacity={0.75}
              onPress={() => {
                if (isActive) return;
                if (tab.id === 'Home') {
                  navigation.navigate('Home', {
                    selectedEstablishment: establishment,
                  });
                } else {
                  navigation.navigate(tab.id, { establishment });
                }
              }}
            >
              <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={20}
                  color={isActive ? '#1E6B5C' : '#5E6E73'}
                />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>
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
    paddingBottom: Platform.OS === 'ios' ? 22 : 12,
  },
  pillContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 6,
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
    fontSize: 11,
    color: '#5E6E73',
    fontWeight: '500',
  },
  labelActive: {
    color: '#1E6B5C',
    fontWeight: '700',
  },
});