import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../modules/auth/screens/SplashScreen';
import LoginScreen from '../modules/auth/screens/LoginScreen';
import RegisterScreen from '../modules/auth/screens/RegisterScreen';
import RegisterStep2Screen from '../modules/auth/screens/RegisterStep2Screen';
import RegisterStep3Screen from '../modules/auth/screens/RegisterStep3Screen';
import ConfirmEmailScreen from '../modules/auth/screens/ConfirmEmailScreen';
import HomeScreen from '../modules/home/screens/HomeScreen';
import NotificationsScreen from '../modules/home/screens/NotificationsScreen';
import EstablishmentsScreen from '../modules/home/screens/EstablishmentsScreen';
import EstablishmentPanelScreen from '../modules/home/screens/EstablishmentPanelScreen';
import InspectionReportScreen from '../modules/inspections/screens/InspectionReportScreen';
import PendingActionsScreen from '../modules/plans/screens/PendingActionsScreen';
import ProfileScreen from '../modules/profile/screens/ProfileScreen';
import NotificationPreferencesScreen from '../modules/profile/screens/NotificationPreferencesScreen';
import SecurityAccountScreen from '../modules/profile/screens/SecurityAccountScreen';
import ProfileEstablishmentsScreen from '../modules/profile/screens/ProfileEstablishmentsScreen';
import DeveloperScreen from '../modules/profile/screens/DeveloperScreen';
import PersonalDataScreen from '../modules/profile/screens/PersonalDataScreen';
import RegisterEstablishmentStep1Screen from '../modules/profile/screens/RegisterEstablishmentStep1Screen';
import RegisterEstablishmentStep2Screen from '../modules/profile/screens/RegisterEstablishmentStep2Screen';

const Stack = createNativeStackNavigator();

export default function Routes() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="RegisterStep2" component={RegisterStep2Screen} />
        <Stack.Screen name="RegisterStep3" component={RegisterStep3Screen} />
        <Stack.Screen name="ConfirmEmail" component={ConfirmEmailScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Establishments" component={EstablishmentsScreen} />
        <Stack.Screen name="EstablishmentPanel" component={EstablishmentPanelScreen} />
        <Stack.Screen name="InspectionReport" component={InspectionReportScreen} />
        <Stack.Screen name="PendingActions" component={PendingActionsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} />
        <Stack.Screen name="SecurityAccount" component={SecurityAccountScreen} />
        <Stack.Screen name="ProfileEstablishments" component={ProfileEstablishmentsScreen} />
        <Stack.Screen name="Developer" component={DeveloperScreen} />
        <Stack.Screen name="PersonalData" component={PersonalDataScreen} />
        <Stack.Screen name="RegisterEstablishmentStep1" component={RegisterEstablishmentStep1Screen} />
        <Stack.Screen name="RegisterEstablishmentStep2" component={RegisterEstablishmentStep2Screen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}