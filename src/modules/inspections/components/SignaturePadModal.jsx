import React, { useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Alert,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

export default function SignaturePadModal({
  visible,
  onClose,
  onConfirm,
  initialName = '',
  initialRole = '',
}) {
  const [name, setName] = useState(initialName);
  const [role, setRole] = useState(initialRole);
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const currentPathRef = useRef('');

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const start = `M ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
        currentPathRef.current = start;
        setCurrentPath(start);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const next = `${currentPathRef.current} L ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
        currentPathRef.current = next;
        setCurrentPath(next);
      },
      onPanResponderRelease: () => {
        if (currentPathRef.current) {
          const finished = currentPathRef.current;
          setPaths((prev) => [...prev, finished]);
          currentPathRef.current = '';
          setCurrentPath('');
        }
      },
    })
  ).current;

  function handleClear() {
    setPaths([]);
    setCurrentPath('');
    currentPathRef.current = '';
  }

  function handleSave() {
    if (!name.trim()) {
      Alert.alert(
        'Nome obrigatório',
        'Informe o nome do responsável que acompanhou a visita.'
      );
      return;
    }

    if (paths.length === 0) {
      Alert.alert(
        'Assinatura obrigatória',
        'Peça para o responsável assinar no quadro antes de confirmar.'
      );
      return;
    }

    onConfirm({
      signerName: name.trim(),
      signerRole: role.trim() || 'Responsável',
      paths,
      signedAt: new Date().toISOString(),
    });
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Assinatura do responsável</Text>
              <Text style={styles.subtitle}>
                Registre quem acompanhou a inspeção sanitária.
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#0B343E" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nome do responsável</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Mariana Costa"
            placeholderTextColor="#8FA7AF"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Cargo / Função (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Gerente, Líder de cozinha"
            placeholderTextColor="#8FA7AF"
            value={role}
            onChangeText={setRole}
          />

          <View style={styles.padHeader}>
            <Text style={styles.label}>Assine no quadro abaixo</Text>
            <TouchableOpacity onPress={handleClear}>
              <Text style={styles.clearLink}>Limpar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.padContainer} {...panResponder.panHandlers}>
            <Svg style={StyleSheet.absoluteFill}>
              {paths.map((d, idx) => (
                <Path
                  key={idx}
                  d={d}
                  stroke="#0B343E"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
              {currentPath ? (
                <Path
                  d={currentPath}
                  stroke="#0B343E"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : null}
            </Svg>

            {paths.length === 0 && !currentPath && (
              <View style={styles.padPlaceholder} pointerEvents="none">
                <Ionicons name="create-outline" size={22} color="#9BB2B8" />
                <Text style={styles.padPlaceholderText}>
                  Deslize o dedo aqui para assinar
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.confirmBtn}
            activeOpacity={0.85}
            onPress={handleSave}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FAF8F3" />
            <Text style={styles.confirmBtnText}>Confirmar assinatura</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 52, 62, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FAF8F3',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 10,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0B343E',
  },
  subtitle: {
    fontSize: 13,
    color: '#5E6E73',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#ECE8DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B343E',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE2DF',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0B343E',
  },
  padHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  clearLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B4442C',
  },
  padContainer: {
    height: 170,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#9BB2B8',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: 16,
  },
  padPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  padPlaceholderText: {
    fontSize: 13,
    color: '#8FA7AF',
  },
  confirmBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0B343E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmBtnText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FAF8F3',
  },
});