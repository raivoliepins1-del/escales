import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { A } from './escale';
import { DICTS, clock, hm, cityName, type Lang } from './i18n';
import { timeline, type Trip } from './trip';

const CH = 'layover';
const native = Platform.OS === 'ios' || Platform.OS === 'android';

export function setupNotifications() {
  if (!native) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CH, { name: 'LayGo', importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 250, 150, 250] }).catch(() => {});
  }
}

export async function askPermission(): Promise<boolean> {
  if (!native) return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const r = await Notifications.requestPermissionsAsync();
  return r.granted || r.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

type Alert = { at: number; title: string; body: string };

/** The alerts of a layover, in order: landing, in town, one hour left, 15 min, go, at the airport, boarding. */
export function alerts(t: Trip, lang: Lang): Alert[] {
  const L = DICTS[lang], H = A(t.it.hub)!, tz = H.tz, T = timeline(t), c = cityName(H, lang), l2 = t.it.legs[1];
  const mk = (at: number, [title, body]: string[]) => ({ at, title, body });
  const list: Alert[] = [];
  if (T.goes) {
    list.push(mk(T.arr1, L.n.landed(c, hm(t.it.exit, lang))));
    list.push(mk(T.s0, L.n.inCity(hm(T.city, lang), clock(tz, T.s1, lang))));
    if (T.city > 90) list.push(mk(T.s1 - 60 * 60000, L.n.hour(clock(tz, T.s1, lang))));
    list.push(mk(T.s1 - 15 * 60000, L.n.soon()));
    list.push(mk(T.s1, L.n.go()));
    list.push(mk(T.atAir, L.n.airport()));
  }
  list.push(mk(T.dep2 - 45 * 60000, L.n.board(`${l2.car} ${l2.fn || ''}`.trim(), clock(tz, T.dep2, lang))));
  return list;
}

/** Replaces every scheduled LayGo alert with the ones of this trip (only those still in the future). */
export async function scheduleTrip(t: Trip, lang: Lang): Promise<number> {
  if (!native) return 0;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now(); let n = 0;
  for (const a of alerts(t, lang)) {
    if (a.at <= now + 5000) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: a.title, body: a.body, sound: true, data: { url: 'laygo://trip' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(a.at), channelId: CH },
    });
    n++;
  }
  return n;
}

export async function notifyNow(title: string, body: string, seconds = 1) {
  if (!native) return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true, data: { url: 'laygo://trip' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.max(1, seconds), channelId: CH },
  });
}

/** Demo for the oral: every alert of the trip, one every 5 seconds. */
export async function demoAlerts(t: Trip, lang: Lang) {
  if (!native) return;
  let s = 3;
  for (const a of alerts(t, lang)) { await notifyNow(a.title, a.body, s); s += 5; }
}

export const cancelAll = () => (native ? Notifications.cancelAllScheduledNotificationsAsync() : Promise.resolve());
