import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { sessionService } from '../../../services/sessionService';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();

    let cancelled = false;

    const timer = setTimeout(async () => {
      const session = await sessionService.restoreSession();
      if (cancelled) return;

      if (session.isAuthenticated && session.user) {
        const target =
          session.user.role === 'ADMIN' ? 'AdminOverview' : 'Home';
        navigation.replace(target, { user: session.user });
      } else {
        navigation.replace('Login');
      }
    }, 1800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fadeAnim, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#FAF8F3" />

      <Image
        source={require('../../../../assets/Folhasuperior.png')}
        style={styles.topLeaf}
        resizeMode="contain"
      />

      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
        <Image
          source={require('../../../../assets/AssinaturaNutrysan.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      <Image
        source={require('../../../../assets/Folhainferior.png')}
        style={styles.bottomLeaf}
        resizeMode="contain"
      />
    </View>
  );
}
const styles = StyleSheet.create({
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
    width: width * 0.45,
    height: height * 0.22,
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
    width: width * 0.65,
    height: height * 0.3,
  },
});