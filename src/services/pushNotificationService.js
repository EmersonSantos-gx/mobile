import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

const PUSH_TOKEN_KEY = '@nutrysan:expo_push_token';
const PLAN_NOTIF_PREFIX = 'plan-due-';
const CONSULT_NOTIF_PREFIX = 'consult-rem-';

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

    if (!Device.isDevice) return null;

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return null;

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const tokenResponse = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    const expoPushToken = tokenResponse?.data;
    if (!expoPushToken) return null;

    await AsyncStorage.setItem(PUSH_TOKEN_KEY, expoPushToken);
    await syncPushTokenWithServer(expoPushToken);
    return expoPushToken;
  } catch (err) {
    console.warn('Erro ao registrar push notifications:', err?.message);
    return null;
  }
}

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

export async function schedulePlanDeadlineNotifications(plans = []) {
  try {
    if (!Array.isArray(plans)) return;

    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (String(item.identifier || '').startsWith(PLAN_NOTIF_PREFIX)) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    const now = new Date();

    for (const plan of plans) {
      const status = String(plan?.status || '').toLowerCase();
      if (
        status === 'completed' ||
        status === 'done' ||
        status === 'resolved' ||
        status === 'concluido'
      ) {
        continue;
      }

      const rawDate = plan?.due_date || plan?.dueDate || plan?.deadline;
      const dueDate = parsePlanDate(rawDate);
      if (!dueDate) continue;

      const triggerDate = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate(),
        8,
        0,
        0
      );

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
          data: { type: 'plan_due', planId: plan?.id },
          sound: true,
        },
        trigger,
      });
    }
  } catch (err) {
    console.warn('Falha ao agendar lembretes de planos:', err?.message);
  }
}export async function scheduleConsultationNotifications(consultations = []) {
  try {
    if (!Array.isArray(consultations)) return;

    // Limpa lembretes antigos de consultorias para evitar duplicidade
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (String(item.identifier || '').startsWith(CONSULT_NOTIF_PREFIX)) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    const now = new Date();

    for (const item of consultations) {
      const status = String(item?.status || '').toUpperCase();
      if (status === 'CANCELED' || status === 'COMPLETED') continue;

      const rawDate = item?.date || item?.consultation_date;
      const rawTime = item?.startTime || item?.start_time || '09:00';
      const eventDate = parseConsultationDateTime(rawDate, rawTime);
      if (!eventDate || eventDate <= now) continue;

      const unitName =
        item?.establishmentName ||
        item?.establishment_name ||
        'Unidade agendada';
      const title = item?.title || 'Consultoria sanitária';
      const timeLabel = String(rawTime).slice(0, 5);
      const modalityLabel =
        String(item?.modality || '').toUpperCase() === 'ONLINE'
          ? 'Online'
          : 'Presencial';

      // 1. Lembrete na antecedência escolhida (ex.: 30 min, 1h ou 1 dia antes)
      const offsetMin = getReminderOffsetMinutes(item?.reminder);
      const reminderDate = new Date(eventDate.getTime() - offsetMin * 60000);

      if (reminderDate > now) {
        await Notifications.scheduleNotificationAsync({
          identifier: `${CONSULT_NOTIF_PREFIX}${item.id}-main`,
          content: {
            title: `Consultoria em breve · ${timeLabel}`,
            body: `${title} (${unitName} · ${modalityLabel})`,
            data: { type: 'consultation', consultationId: item?.id },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminderDate,
            channelId: 'nutrysan-alerts',
          },
        });
      }

      // 2. Lembrete matinal às 08h00 no dia da consultoria (se for após 08h30)
      const morningDate = new Date(
        eventDate.getFullYear(),
        eventDate.getMonth(),
        eventDate.getDate(),
        8,
        0,
        0
      );

      const diffFromMain = Math.abs(
        morningDate.getTime() - reminderDate.getTime()
      );
      if (
        morningDate > now &&
        morningDate < eventDate &&
        diffFromMain > 15 * 60000
      ) {
        await Notifications.scheduleNotificationAsync({
          identifier: `${CONSULT_NOTIF_PREFIX}${item.id}-day`,
          content: {
            title: `Agenda de hoje · ${timeLabel}`,
            body: `Você tem "${title}" em ${unitName} (${modalityLabel}).`,
            data: { type: 'consultation', consultationId: item?.id },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: morningDate,
            channelId: 'nutrysan-alerts',
          },
        });
      }
    }
  } catch (err) {
    console.warn('Falha ao agendar lembretes de consultorias:', err?.message);
  }
}

function getReminderOffsetMinutes(reminder) {
  const text = String(reminder || '').toLowerCase();
  if (text.includes('15')) return 15;
  if (text.includes('30')) return 30;
  if (text.includes('2 hora')) return 120;
  if (text.includes('1 dia') || text.includes('24')) return 1440;
  return 60; // padrão: 1 hora antes
}

function parseConsultationDateTime(rawDate, rawTime = '09:00') {
  if (!rawDate) return null;
  const datePart = String(rawDate).trim().slice(0, 10);
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const [hh = '09', mm = '00'] = String(rawTime).trim().split(':');
  const d = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(hh) || 9,
    Number(mm) || 0,
    0
  );
  return Number.isNaN(d.getTime()) ? null : d;
}

function parsePlanDate(raw) {
  if (!raw) return null;
  const str = String(raw).trim();

  const brMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    return new Date(
      Number(brMatch[3]),
      Number(brMatch[2]) - 1,
      Number(brMatch[1])
    );
  }

  const isoMatch = str.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function setupNotificationListeners(onNotificationTap) {
  const receivedSub = Notifications.addNotificationReceivedListener(() => {});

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