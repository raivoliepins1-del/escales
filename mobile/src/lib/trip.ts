import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Item } from './escale';

export type Stop = { nom: string; type?: string; duree: number; trajet_avant?: { minutes?: number; mode?: string }; pourquoi?: string; conseil?: string };
export type Trip = { o: string; d: string; ds: string; it: Item; d1: number; d2: number; started: boolean; plan?: { titre?: string; etapes: Stop[] } | null };

export type PhaseKey = 'before' | 'fly1' | 'exit' | 'toCity' | 'city' | 'back' | 'gate' | 'fly2' | 'done';
export type Phase = { k: PhaseKey; a: number; b: number };

const MIN = 60000;

/** All times of the layover, with the simulated delays applied (d1 on the first flight, d2 on the second). */
export function timeline(t: Trip) {
  const { it } = t, [l1, l2] = it.legs;
  const arr1 = l1.arr + t.d1 * MIN, dep2 = l2.dep + t.d2 * MIN, arr2 = l2.arr + t.d2 * MIN;
  const out = arr1 + it.exit * MIN, s0 = out + it.tr * MIN, s1 = dep2 - (it.buf + it.tr) * MIN, atAir = s1 + it.tr * MIN;
  const city = Math.max(0, (s1 - s0) / MIN);
  const goes = city >= 60;
  const phases: Phase[] = goes
    ? [{ k: 'fly1', a: l1.dep, b: arr1 }, { k: 'exit', a: arr1, b: out }, { k: 'toCity', a: out, b: s0 }, { k: 'city', a: s0, b: s1 }, { k: 'back', a: s1, b: atAir }, { k: 'gate', a: atAir, b: dep2 }, { k: 'fly2', a: dep2, b: arr2 }]
    : [{ k: 'fly1', a: l1.dep, b: arr1 }, { k: 'gate', a: arr1, b: dep2 }, { k: 'fly2', a: dep2, b: arr2 }];
  return { arr1, dep2, arr2, out, s0, s1, atAir, city, goes, phases };
}

export function phaseAt(phases: Phase[], now: number): { k: PhaseKey; i: number } {
  const i = phases.findIndex(p => now >= p.a && now < p.b);
  if (i >= 0) return { k: phases[i].k, i };
  if (now < phases[0].a) return { k: 'before', i: -1 };
  return { k: 'done', i: phases.length };
}

/** Walk stops placed on the clock, cut when they would run past the time to leave the centre. */
export function layout(stops: Stop[], s0: number, s1: number) {
  let tt = s0; const out: { e: Stop; a: number; b: number; mv: number }[] = [];
  for (const e of stops) {
    const mv = Math.max(0, +(e.trajet_avant?.minutes || 0)), du = Math.max(10, +e.duree || 30);
    const a = tt + mv * MIN, b = a + du * MIN; if (b > s1 - 10 * MIN) break;
    out.push({ e, a, b, mv }); tt = b;
  }
  return out;
}

const KEY = 'laygo.trip';
export const saveTrip = (t: Trip | null) => (t ? AsyncStorage.setItem(KEY, JSON.stringify(t)) : AsyncStorage.removeItem(KEY)).catch(() => {});
export const loadTrip = async (): Promise<Trip | null> => { try { const v = await AsyncStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; } };

/* Hands the chosen layover from the results screen to the trip screen without putting it in the URL. */
let pending: Trip | null = null;
export const setPending = (t: Trip) => { pending = t; };
export const takePending = () => pending;
