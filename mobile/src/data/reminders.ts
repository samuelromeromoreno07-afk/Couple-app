import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Recordatorios locales (sin servidor):
 * - por la mañana, la pregunta del día (todos los días a las 10:00);
 * - por la noche, a las 21:30, solo si ese día aún no habéis cumplido la racha.
 * Los avisos de "tu pareja te ha escrito" necesitan push desde el servidor.
 */
const MORNING_ID = 'nido-morning';
const NIGHT_ID = 'nido-night';

type Texts = { morningTitle: string; morningBody: string; nightTitle: string; nightBody: string };

export async function enableReminders(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function disableReminders() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(() => {});
  await Notifications.cancelScheduledNotificationAsync(NIGHT_ID).catch(() => {});
}

/** Vuelve a programar los avisos según el estado de hoy. Se llama al abrir la app y al participar. */
export async function syncReminders(texts: Texts, doneToday: boolean, now = new Date()) {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    identifier: MORNING_ID,
    content: { title: texts.morningTitle, body: texts.morningBody },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 10, minute: 0 },
  });
  await Notifications.cancelScheduledNotificationAsync(NIGHT_ID).catch(() => {});
  await Notifications.scheduleNotificationAsync({
    identifier: NIGHT_ID,
    content: { title: texts.nightTitle, body: texts.nightBody },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: nextNight(now, doneToday) },
  });
}

/** Próximo aviso de noche: hoy a las 21:30 si aún no habéis cumplido y no ha pasado; si no, mañana. */
export function nextNight(now: Date, doneToday: boolean): Date {
  const d = new Date(now);
  d.setHours(21, 30, 0, 0);
  if (doneToday || d <= now) d.setDate(d.getDate() + 1);
  return d;
}
