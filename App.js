import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Routes from './src/routes';
import { AlertProvider } from './src/shared/context/AlertContext';
import { startOfflineAutoSync } from './src/services/offlineSyncService';
import OfflineSyncBanner from './src/shared/components/OfflineSyncBanner';
import {
  registerForPushNotificationsAsync,
  setupNotificationListeners,
} from './src/services/pushNotificationService';

export default function App() {
  useEffect(() => {
    const stopSync = startOfflineAutoSync();
    registerForPushNotificationsAsync();
    const stopNotifications = setupNotificationListeners();

    return () => {
      if (typeof stopSync === 'function') {
        stopSync();
      }
      if (typeof stopNotifications === 'function') {
        stopNotifications();
      }
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AlertProvider>
        <View style={styles.root}>
          <Routes />
          <OfflineSyncBanner />
        </View>
      </AlertProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});