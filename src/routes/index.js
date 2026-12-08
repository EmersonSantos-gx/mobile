import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../modules/auth/screens/SplashScreen';
import LoginScreen from '../modules/auth/screens/LoginScreen';
import RegisterScreen from '../modules/auth/screens/RegisterScreen';
import RegisterStep2Screen from '../modules/auth/screens/RegisterStep2Screen';
import HomeScreen from '../modules/home/screens/HomeScreen';
import NotificationsScreen from '../modules/home/screens/NotificationsScreen';
import EstablishmentsScreen from '../modules/home/screens/EstablishmentsScreen';
import EstablishmentPanelScreen from '../modules/home/screens/EstablishmentPanelScreen';
import InspectionReportScreen from '../modules/inspections/screens/InspectionReportScreen';
import InspectionExecutionScreen from '../modules/inspections/screens/InspectionExecutionScreen';
import PendingActionsScreen from '../modules/plans/screens/PendingActionsScreen';
import DocumentsScreen from '../modules/documents/screens/DocumentsScreen';
import ProfileScreen from '../modules/profile/screens/ProfileScreen';
import NotificationPreferencesScreen from '../modules/profile/screens/NotificationPreferencesScreen';
import SecurityAccountScreen from '../modules/profile/screens/SecurityAccountScreen';
import ProfileEstablishmentsScreen from '../modules/profile/screens/ProfileEstablishmentsScreen';
import PersonalDataScreen from '../modules/profile/screens/PersonalDataScreen';
import EditProfileScreen from '../modules/profile/screens/EditProfileScreen';
import DeveloperScreen from '../modules/profile/screens/DeveloperScreen';
import RegisterEstablishmentStep1Screen from '../modules/profile/screens/RegisterEstablishmentStep1Screen';
import RegisterEstablishmentStep2Screen from '../modules/profile/screens/RegisterEstablishmentStep2Screen';
import AddDocumentScreen from '../modules/documents/screens/AddDocumentScreen';
import DocumentSavedScreen from '../modules/documents/screens/DocumentSavedScreen';
import DocumentDetailsScreen from '../modules/documents/screens/DocumentDetailsScreen';
import DocumentViewerScreen from '../modules/documents/screens/DocumentViewerScreen';
import InspectionPreparationScreen from '../modules/inspections/screens/InspectionPreparationScreen';
import InspectionExecutionScreen from '../modules/inspections/screens/InspectionExecutionScreen';
import InspectionCompletedScreen from '../modules/inspections/screens/InspectionCompletedScreen';
import InspectionPreparationScreen from '../modules/inspections/screens/InspectionPreparationScreen';
import InspectionExecutionScreen from '../modules/inspections/screens/InspectionExecutionScreen';
import InspectionCompletedScreen from '../modules/inspections/screens/InspectionCompletedScreen';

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
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Establishments" component={EstablishmentsScreen} />
        <Stack.Screen name="AddDocument" component={AddDocumentScreen} />
        <Stack.Screen name="DocumentSaved" component={DocumentSavedScreen} />
        <Stack.Screen name="DocumentDetails" component={DocumentDetailsScreen} />
        <Stack.Screen name="DocumentViewer" component={DocumentViewerScreen} />
        <Stack.Screen name="InspectionPreparation" component={InspectionPreparationScreen} />
        <Stack.Screen name="InspectionPreparation" component={InspectionPreparationScreen} />
        <Stack.Screen name="InspectionExecution" component={InspectionExecutionScreen}/>
        <Stack.Screen name="InspectionCompleted" component={InspectionCompletedScreen} />
        <Stack.Screen name="InspectionExecution" component={InspectionExecutionScreen} />
        <Stack.Screen name="InspectionCompleted" component={InspectionCompletedScreen} />
        <Stack.Screen name="EstablishmentPanel" component={EstablishmentPanelScreen} />
        <Stack.Screen name="InspectionReport" component={InspectionReportScreen} />
        <Stack.Screen name="InspectionExecution" component={InspectionExecutionScreen} />
        <Stack.Screen name="PendingActions" component={PendingActionsScreen} />
        <Stack.Screen name="Documents" component={DocumentsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} />
        <Stack.Screen name="SecurityAccount" component={SecurityAccountScreen} />
        <Stack.Screen name="ProfileEstablishments" component={ProfileEstablishmentsScreen} />
        <Stack.Screen name="PersonalData" component={PersonalDataScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Developer" component={DeveloperScreen} />
        <Stack.Screen name="RegisterEstablishmentStep1" component={RegisterEstablishmentStep1Screen} />
        <Stack.Screen name="RegisterEstablishmentStep2" component={RegisterEstablishmentStep2Screen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}