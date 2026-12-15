// Thin typed wrapper around the website's engine (src/lib/engine.js, synced by `npm run sync`).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Engine = require('./engine');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const DATA = require('./data.json');
Engine.init(DATA);

export const API = 'https://laygo-app.netlify.app';

export type Airport = { c: string; city: string; cityEN: string; cc: string; lat: number; lon: number; tz: string; sz: number; car?: string; tr?: number; ex?: number; entT?: string; entTEN?: string; stop?: string; stopEN?: string; tag?: string; tagEN?: string; sch?: boolean };
export type Leg = { a: string; b: string; dep: number; arr: number; dur: number; car: string; fn?: string };
export type Item = {
  hub: string; legs: [Leg, Leg]; lay: number; exit: number; tr: number; buf: number; city: number; explore: number;
  overnight: boolean; day: number; days: [number, number][]; s0: number; s1: number; ent: string; price: number; dur: number;
  vk: 'great' | 'express' | 'coffee' | 'stay'; score: number; stopK?: string | null; dark?: boolean; real?: boolean; book?: string | null;
};
export type Result = { O: Airport; D: Airport; items: Item[]; direct: { price: number }[]; live?: boolean };

export const A = (c: string): Airport | undefined => Engine.get(c);
export const airports = (): Airport[] => Engine.list();
export const localDate = (tz: string, ms: number): string => Engine.localDate(tz, ms);

export function simulate(o: string, d: string, ds: string, passport = 'eu'): Result | null {
  return Engine.search(o, d, ds, { passport });
}

export async function live(o: string, d: string, ds: string, passport = 'eu'): Promise<Result | null> {
  const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(`${API}/api/flights?from=${o}&to=${d}&date=${ds}&min=5`, { signal: ctrl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    const res = Engine.fromReal(o, d, j.conn || [], j.direct || [], { passport });
    return res && res.items.length ? res : null;
  } catch { return null; } finally { clearTimeout(tm); }
}

/* ---- single ticket or not (same rule as the website) ---- */
const ALLY: Record<string, string[]> = {
  'Star Alliance': ['lufthansa', 'swiss', 'austrian', 'brussels airlines', 'lot', 'tap', 'turkish', 'united', 'air canada', 'singapore airlines', 'ana', 'all nippon', 'thai', 'eva air', 'air china', 'asiana', 'ethiopian', 'egyptair', 'avianca', 'copa', 'air india', 'aegean', 'croatia', 'shenzhen', 'south african', 'air new zealand'],
  oneworld: ['british airways', 'iberia', 'american airlines', 'qatar', 'cathay', 'japan airlines', 'qantas', 'finnair', 'alaska', 'royal jordanian', 'malaysia airlines', 'srilankan', 'royal air maroc', 'fiji airways', 'oman air'],
  SkyTeam: ['air france', 'klm', 'delta', 'korean air', 'china eastern', 'kenya airways', 'saudia', 'aeromexico', 'ita airways', 'vietnam airlines', 'garuda', 'china airlines', 'middle east airlines', 'aerolineas argentinas', 'air europa', 'virgin atlantic', 'xiamen', 'tarom', 'scandinavian', 'sas'],
};
const norm = (s: string) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const ally = (n: string) => { n = norm(n); for (const [k, v] of Object.entries(ALLY)) if (v.some(x => n === x || n.includes(x))) return k; return null; };
export function ticket(it: Item): { k: 'one' | 'ally' | 'mix'; n?: string } {
  if (!it.real) return { k: 'one' };
  const [a, b] = it.legs;
  if (norm(a.car) && norm(a.car) === norm(b.car)) return { k: 'one' };
  const x = ally(a.car), y = ally(b.car);
  return x && x === y ? { k: 'ally', n: x } : { k: 'mix' };
}

export function findAirport(q: string): Airport[] {
  const n = norm(q); if (!n) return [];
  return airports().map(a => {
    const c = a.c.toLowerCase(), f = norm(a.city), e = norm(a.cityEN);
    const s = c === n ? 100 : f.startsWith(n) || e.startsWith(n) ? 80 + a.sz : c.startsWith(n) ? 70 : f.includes(n) || e.includes(n) ? 30 + a.sz : -1;
    return [a, s] as const;
  }).filter(x => x[1] >= 0).sort((x, y) => y[1] - x[1]).slice(0, 6).map(x => x[0]);
}
