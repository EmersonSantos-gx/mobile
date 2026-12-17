import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

const PUSH_TOKEN_KEY = '@nutrysan:expo_push_token';
const PLAN_NOTIF_PREFIX = 'plan-due-';

// Exibe a notificação mesmo com o aplicativo aberto
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Configura canal Android, solicita permissão, gera o ExpoPushToken
 * e envia o token para a VPS.
 */
export async function registerForPushNotificationsAsync() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('nutrysan-alerts', {
        name: 'Alertas Nutrysan',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1E6B5C',
      });
    }

    if (!Device.isDevice) {
      return null;
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return null;
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const tokenResponse = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    const expoPushToken = tokenResponse?.data;
    if (!expoPushToken) return null;

    await AsyncStorage.setItem(PUSH_TOKEN_KEY, expoPushToken);

    // Envia o token para a VPS (falha silenciosa caso o usuário ainda não esteja logado)
    await syncPushTokenWithServer(expoPushToken);

    return expoPushToken;
  } catch (err) {
    console.warn('Erro ao registrar push notifications:', err?.message);
    return null;
  }
}

/**
 * Reenvia o token salvo para a VPS (útil chamar logo após o login).
 */
export async function syncPushTokenWithServer(explicitToken = null) {
  try {
    const token =
      explicitToken || (await AsyncStorage.getItem(PUSH_TOKEN_KEY));
    if (!token) return false;

    await api.post('/notifications/register-token', {
      expo_push_token: token,
      platform: Platform.OS,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Agenda lembretes locais às 08h00 do dia de vencimento para ações pendentes.
 * Pode ser chamado ao carregar a lista de planos de ação.
 */
export async function schedulePlanDeadlineNotifications(plans = []) {
  try {
    if (!Array.isArray(plans)) return;

    // Remove lembretes antigos de planos para evitar duplicidade
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (String(item.identifier || '').startsWith(PLAN_NOTIF_PREFIX)) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    const now = new Date();

    for (const plan of plans) {
      const status = String(plan?.status || '').toLowerCase();
      if (status === 'completed' || status === 'done' || status === 'concluido') {
        continue;
      }

      const rawDate = plan?.due_date || plan?.dueDate || plan?.deadline;
      if (!rawDate) continue;

      const dueDate = parsePlanDate(rawDate);
      if (!dueDate) continue;

      // Agenda para as 08:00 da data de vencimento
      const triggerDate = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate(),
        8,
        0,
        0
      );

      // Se vence hoje e já passou das 08h, avisa em 10 segundos
      const isToday =
        dueDate.getFullYear() === now.getFullYear() &&
        dueDate.getMonth() === now.getMonth() &&
        dueDate.getDate() === now.getDate();

      let trigger = null;
      if (triggerDate > now) {
        trigger = {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: 'nutrysan-alerts',
        };
      } else if (isToday) {
        trigger = {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          channelId: 'nutrysan-alerts',
        };
      }

      if (!trigger) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: `${PLAN_NOTIF_PREFIX}${plan.id || Date.now()}`,
        content: {
          title: 'Ação vencendo hoje · Nutrysan',
          body:
            plan?.title ||
            plan?.description ||
            'Você possui uma ação do plano sanitário com prazo para hoje.',
          data: {
            type: 'plan_due',
            planId: plan?.id,
          },
          sound: true,
        },
        trigger,
      });
    }
  } catch (err) {
    console.warn('Falha ao agendar lembretes de planos:', err?.message);
  }
}

function parsePlanDate(raw) {
  if (!raw) return null;
  const str = String(raw).trim();

  // Formato DD/MM/AAAA
  const brMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    return new Date(Number(brMatch[3]), Number(brMatch[2]) - 1, Number(brMatch[1]));
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Escuta notificações recebidas e cliques do usuário na notificação.
 */
export function setupNotificationListeners(onNotificationTap) {
  const receivedSub = Notifications.addNotificationReceivedListener(() => {
    // Notificação recebida em primeiro plano
  });

  const responseSub = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response?.notification?.request?.content?.data;
      if (typeof onNotificationTap === 'function') {
        onNotificationTap(data);
      }
    }
  );

  return () => {
    receivedSub.remove();
    responseSub.remove();
  };
}