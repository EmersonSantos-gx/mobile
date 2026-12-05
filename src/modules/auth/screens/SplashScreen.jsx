import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  // Entrada limpa da logo e das folhas
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.94)).current;

  // Saída geral da tela (fade-out)
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Entrada suave e estável
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Após 2,1s, faz o zoom de "mergulho" na marca enquanto dissolve para o Login
    const exitTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1.22,
          duration: 450,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(screenOpacity, {
          toValue: 0,
          duration: 450,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        navigation.replace('Login');
      });
    }, 2100);

    return () => clearTimeout(exitTimer);
  }, [contentOpacity, logoScale, navigation, screenOpacity]);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />

      <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
        {/* Detalhe decorativo — canto superior direito */}
        <Animated.Image
          source={require('../../../../assets/Folhasuperior.png')}
          style={[styles.topLeaf, { opacity: contentOpacity }]}
          resizeMode="contain"
        />

        {/* Logomarca central com zoom de mergulho na saída */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: contentOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../../../assets/AssinaturaNutrysan.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Detalhe decorativo — canto inferior esquerdo */}
        <Animated.Image
          source={require('../../../../assets/Folhainferior.png')}
          style={[styles.bottomLeaf, { opacity: contentOpacity }]}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B343E', // Cor do Login para o dissolve ficar imperceptível
  },
  container: {
    flex: 1,
    backgroundColor: '#FAF8F3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  topLeaf: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: width * 0.36,
    height: width * 0.32,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  logo: {
    width: width * 0.62,
    height: width * 0.62,
  },
  bottomLeaf: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: width * 0.58,
    height: width * 0.58,
  },
});