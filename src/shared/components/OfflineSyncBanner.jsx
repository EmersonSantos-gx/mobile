import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  subscribeOfflineStatus,
  syncOfflineQueue,
} from '../../services/offlineSyncService';

export default function OfflineSyncBanner() {
  const [status, setStatus] = useState({
    isOnline: true,
    isSyncing: false,
    pendingCount: 0,
  });

  useEffect(() => {
    return subscribeOfflineStatus(setStatus);
  }, []);

  if (status.isOnline && status.pendingCount === 0 && !status.isSyncing) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        !status.isOnline ? styles.bannerOffline : styles.bannerSync,
      ]}
    >
      <View style={styles.leftRow}>
        {status.isSyncing ? (
          <ActivityIndicator size="small" color="#FAF8F3" />
        ) : (
          <Ionicons
            name={status.isOnline ? 'cloud-upload-outline' : 'cloud-offline-outline'}
            size={16}
            color="#FAF8F3"
          />
        )}

        <Text style={styles.text} numberOfLines={1}>
          {status.isSyncing
            ? 'Sincronizando dados com a VPS...'
            : !status.isOnline
            ? status.pendingCount > 0
              ? `Modo offline · ${status.pendingCount} envio(s) na fila`
              : 'Sem internet · Salvando localmente'
            : `${status.pendingCount} envio(s) pendente(s)`}
        </Text>
      </View>

      {status.isOnline && !status.isSyncing && status.pendingCount > 0 && (
        <TouchableOpacity
          style={styles.syncBtn}
          onPress={() => syncOfflineQueue()}
          activeOpacity={0.8}
        >
          <Text style={styles.syncBtnText}>Sincronizar</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
  },
  bannerOffline: {
    backgroundColor: '#9A6B1F',
  },
  bannerSync: {
    backgroundColor: '#1E6B5C',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  text: {
    color: '#FAF8F3',
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  syncBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  syncBtnText: {
    color: '#FAF8F3',
    fontSize: 11.5,
    fontWeight: '700',
  },
});