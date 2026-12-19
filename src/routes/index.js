import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer, createNavigationContainerRef} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import api from '../services/api';
import { sessionService } from '../services/sessionService';

// Auth
import SplashScreen from '../modules/auth/screens/SplashScreen';
import LoginScreen from '../modules/auth/screens/LoginScreen';
import RegisterScreen from '../modules/auth/screens/RegisterScreen';
import RegisterStep2Screen from '../modules/auth/screens/RegisterStep2Screen';
import RegisterStep3Screen from '../modules/auth/screens/RegisterStep3Screen';
import ConfirmEmailScreen from '../modules/auth/screens/ConfirmEmailScreen';

// Admin (Modo Exclusivo Administrador)
import AdminOverviewScreen from '../modules/admin/screens/AdminOverviewScreen';
import AdminUsersScreen from '../modules/admin/screens/AdminUsersScreen';
import AdminEstablishmentsScreen from '../modules/admin/screens/AdminEstablishmentsScreen';
import AdminChecklistsScreen from '../modules/admin/screens/AdminChecklistsScreen';
import AdminSyncScreen from '../modules/admin/screens/AdminSyncScreen';
import AdminReportsScreen from '../modules/admin/screens/AdminReportsScreen';
import AdminLibraryScreen from '../modules/admin/screens/AdminLibraryScreen';
import AdminAnalyzeRegistrationScreen from '../modules/admin/screens/AdminAnalyzeRegistrationScreen';
import AdminManageAccessScreen from '../modules/admin/screens/AdminManageAccessScreen';
import AdminEditChecklistScreen from '../modules/admin/screens/AdminEditChecklistScreen';
import AdminSubmissionDetailsScreen from '../modules/admin/screens/AdminSubmissionDetailsScreen';
import AdminVisitReportScreen from '../modules/admin/screens/AdminVisitReportScreen';
import AdminProfileScreen from '../modules/admin/screens/AdminProfileScreen';

// Home
import HomeScreen from '../modules/home/screens/HomeScreen';
import NotificationsScreen from '../modules/home/screens/NotificationsScreen';
import EstablishmentsScreen from '../modules/home/screens/EstablishmentsScreen';
import EstablishmentPanelScreen from '../modules/home/screens/EstablishmentPanelScreen';

// Inspeções
import InspectionPreparationScreen from '../modules/inspections/screens/InspectionPreparationScreen';
import InspectionExecutionScreen from '../modules/inspections/screens/InspectionExecutionScreen';
import InspectionCompletedScreen from '../modules/inspections/screens/InspectionCompletedScreen';
import InspectionReportScreen from '../modules/inspections/screens/InspectionReportScreen';
import InspectionsScreen from '../modules/inspections/screens/InspectionsScreen';

// Planos e Consultorias
import PlansScheduleScreen from '../modules/plans/screens/PlansScheduleScreen';
import ScheduleConsultationScreen from '../modules/plans/screens/ScheduleConsultationScreen';
import ConsultationConfirmedScreen from '../modules/plans/screens/ConsultationConfirmedScreen';
import PendingActionsScreen from '../modules/plans/screens/PendingActionsScreen';

// Documentos
import DocumentsScreen from '../modules/documents/screens/DocumentsScreen';
import AddDocumentScreen from '../modules/documents/screens/AddDocumentScreen';
import DocumentSavedScreen from '../modules/documents/screens/DocumentSavedScreen';
import DocumentDetailsScreen from '../modules/documents/screens/DocumentDetailsScreen';
import DocumentViewerScreen from '../modules/documents/screens/DocumentViewerScreen';

// Perfil
import ProfileScreen from '../modules/profile/screens/ProfileScreen';
import PersonalDataScreen from '../modules/profile/screens/PersonalDataScreen';
import EditProfileScreen from '../modules/profile/screens/EditProfileScreen';
import SecurityAccountScreen from '../modules/profile/screens/SecurityAccountScreen';
import NotificationPreferencesScreen from '../modules/profile/screens/NotificationPreferencesScreen';
import ProfileEstablishmentsScreen from '../modules/profile/screens/ProfileEstablishmentsScreen';
import RegisterEstablishmentStep1Screen from '../modules/profile/screens/RegisterEstablishmentStep1Screen';
import RegisterEstablishmentStep2Screen from '../modules/profile/screens/RegisterEstablishmentStep2Screen';
import DeveloperScreen from '../modules/profile/screens/DeveloperScreen';
import UnitDetailsScreen from '../modules/profile/screens/UnitDetailsScreen';
import EditUnitScreen from '../modules/profile/screens/EditUnitScreen';
import GenerateReportScreen from '../modules/profile/screens/GenerateReportScreen';

const Stack = createNativeStackNavigator();
export const navigationRef = createNavigationContainerRef();

export default function Routes() {
  const [isReady, setIsReady] = useState(false);
  const [initialState, setInitialState] = useState(undefined);
  const [initialRouteName, setInitialRouteName] = useState('Splash');
  const validatedRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = await sessionService.restoreSession();
      if (!active) return;

      if (session.isAuthenticated && session.user) {
        if (session.navState) {
          setInitialState(session.navState);
        } else {
          setInitialRouteName(
            session.user.role === 'ADMIN' ? 'AdminOverview' : 'Home'
          );
        }

        // Valida o token em segundo plano sem impedir uso offline
        if (!validatedRef.current) {
          validatedRef.current = true;
          api.get('/auth/me').catch(async (error) => {
            const status = error?.response?.status;
            if (status === 401 || status === 403) {
              await sessionService.clearSession();
              if (navigationRef.isReady()) {
                navigationRef.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              }
            }
          });
        }
      } else {
        setInitialRouteName('Splash');
      }

      setIsReady(true);
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#D4B05E" />
      </View>
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      initialState={initialState}
      onStateChange={(state) => {
        sessionService.saveNavigationState(state);
      }}
    >
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0B343E' },
          animation: 'fade_from_bottom',
          animationDuration: 180,
        }}
      >
        {/* Auth */}
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="RegisterStep2" component={RegisterStep2Screen} />
        <Stack.Screen name="RegisterStep3" component={RegisterStep3Screen} />
        <Stack.Screen name="ConfirmEmail" component={ConfirmEmailScreen} />

        {/* Admin — Abas Principais Fixas */}
        <Stack.Screen
          name="AdminOverview"
          component={AdminOverviewScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="AdminUsers"
          component={AdminUsersScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="AdminEstablishments"
          component={AdminEstablishmentsScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="AdminSync"
          component={AdminSyncScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="AdminProfile"
          component={AdminProfileScreen}
          options={{ animation: 'none' }}
        />

        {/* Admin — Fluxos Internos, Relatórios e Biblioteca */}
        <Stack.Screen
          name="AdminChecklists"
          component={AdminChecklistsScreen}
        />
        <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
        <Stack.Screen name="AdminLibrary" component={AdminLibraryScreen} />
        <Stack.Screen
          name="AdminAnalyzeRegistration"
          component={AdminAnalyzeRegistrationScreen}
        />
        <Stack.Screen
          name="AdminManageAccess"
          component={AdminManageAccessScreen}
        />
        <Stack.Screen
          name="AdminEditChecklist"
          component={AdminEditChecklistScreen}
        />
        <Stack.Screen
          name="AdminSubmissionDetails"
          component={AdminSubmissionDetailsScreen}
        />
        <Stack.Screen
          name="AdminVisitReport"
          component={AdminVisitReportScreen}
        />

        {/* Home (Aba Principal Fixa) */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{
            presentation: 'transparentModal',
            animation: 'none',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen name="Establishments" component={EstablishmentsScreen} />
        <Stack.Screen
          name="EstablishmentPanel"
          component={EstablishmentPanelScreen}
        />

        {/* Inspeções (Aba Principal Fixa + Fluxo Interno) */}
        <Stack.Screen
          name="Inspections"
          component={InspectionsScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="InspectionPreparation"
          component={InspectionPreparationScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="InspectionExecution"
          component={InspectionExecutionScreen}
        />
        <Stack.Screen
          name="InspectionCompleted"
          component={InspectionCompletedScreen}
        />
        <Stack.Screen
          name="InspectionReport"
          component={InspectionReportScreen}
        />

        {/* Planos e Consultorias (Aba Principal Fixa + Fluxo Interno) */}
        <Stack.Screen
          name="PlansSchedule"
          component={PlansScheduleScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen
          name="ScheduleConsultation"
          component={ScheduleConsultationScreen}
        />
        <Stack.Screen
          name="ConsultationConfirmed"
          component={ConsultationConfirmedScreen}
        />
        <Stack.Screen name="PendingActions" component={PendingActionsScreen} />

        {/* Documentos (Aba Principal Fixa + Fluxo Interno) */}
        <Stack.Screen
          name="Documents"
          component={DocumentsScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen name="AddDocument" component={AddDocumentScreen} />
        <Stack.Screen name="DocumentSaved" component={DocumentSavedScreen} />
        <Stack.Screen
          name="DocumentDetails"
          component={DocumentDetailsScreen}
        />
        <Stack.Screen name="DocumentViewer" component={DocumentViewerScreen} />

        {/* Perfil (Aba Principal Fixa + Fluxo Interno) */}
        <Stack.Screen name="GenerateReport" component={GenerateReportScreen} />
        <Stack.Screen name="EditUnit" component={EditUnitScreen} />
        <Stack.Screen name="UnitDetails" component={UnitDetailsScreen} />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ animation: 'none' }}
        />
        <Stack.Screen name="PersonalData" component={PersonalDataScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen
          name="SecurityAccount"
          component={SecurityAccountScreen}
        />
        <Stack.Screen
          name="NotificationPreferences"
          component={NotificationPreferencesScreen}
        />
        <Stack.Screen
          name="ProfileEstablishments"
          component={ProfileEstablishmentsScreen}
        />
        <Stack.Screen
          name="RegisterEstablishmentStep1"
          component={RegisterEstablishmentStep1Screen}
        />
        <Stack.Screen
          name="RegisterEstablishmentStep2"
          component={RegisterEstablishmentStep2Screen}
        />
        <Stack.Screen name="Developer" component={DeveloperScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: '#0B343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
});