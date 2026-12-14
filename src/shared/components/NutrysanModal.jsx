import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function renderFormattedMessage(message) {
  if (!message) return null;
  const parts = String(message).split(/(\*\*.*?\*\*)/g);
  return (
    <Text style={styles.message}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <Text key={idx} style={styles.messageBold}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return <Text key={idx}>{part}</Text>;
      })}
    </Text>
  );
}

export default function NutrysanModal({
  visible,
  type = 'success', // 'success' | 'warning' | 'error' | 'info'
  title,
  message,
  primaryText = 'OK',
  onPrimaryPress,
  secondaryText,
  onSecondaryPress,
  onClose,
}) {
  const iconConfig = {
    success: { name: 'checkmark', color: '#D4B05E', bg: '#0B343E' },
    warning: { name: 'alert', color: '#D4B05E', bg: '#0B343E' },
    error: { name: 'close', color: '#FAF8F3', bg: '#8C2D2D' },
    info: { name: 'information', color: '#D4B05E', bg: '#0B343E' },
  }[type] || { name: 'checkmark', color: '#D4B05E', bg: '#0B343E' };

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose || onSecondaryPress || onPrimaryPress}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Botão X superior direito */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose || onSecondaryPress || onPrimaryPress}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={22} color="#4F6066" />
          </TouchableOpacity>

          {/* Círculo central com borda dourada */}
          <View style={styles.outerCircle}>
            <View
              style={[
                styles.innerCircle,
                { backgroundColor: iconConfig.bg },
              ]}
            >
              <Ionicons
                name={iconConfig.name}
                size={34}
                color={iconConfig.color}
              />
            </View>
          </View>

          {/* Título em serifa */}
          {Boolean(title) && <Text style={styles.title}>{title}</Text>}

          {/* Mensagem com suporte a **negrito** */}
          {renderFormattedMessage(message)}

          {/* Botão principal escuro */}
          {Boolean(primaryText) && (
            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.85}
              onPress={onPrimaryPress}
            >
              <Text style={styles.primaryBtnText}>{primaryText}</Text>
              <Ionicons name="arrow-forward" size={18} color="#D4B05E" />
            </TouchableOpacity>
          )}

          {/* Botão secundário em verde */}
          {Boolean(secondaryText) && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              activeOpacity={0.75}
              onPress={onSecondaryPress}
            >
              <Text style={styles.secondaryBtnText}>{secondaryText}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 26,
    alignItems: 'center',
    shadowColor: '#0B343E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 4,
    marginBottom: 2,
  },
  outerCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1.5,
    borderColor: '#D4B05E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  innerCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#0B343E',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    color: '#5E6E73',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 6,
  },
  messageBold: {
    fontWeight: 'bold',
    color: '#0B343E',
  },
  primaryBtn: {
    width: '100%',
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FAF8F3',
  },
  secondaryBtn: {
    marginTop: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E6B5C',
  },
});
