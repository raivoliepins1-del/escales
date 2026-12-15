import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { A, findAirport, live, simulate, ticket, type Airport, type Item, type Result } from '@/lib/escale';
import { useLang, hm, eur, clock, cityName } from '@/lib/i18n';
import { useTheme, type Theme } from '@/lib/theme';
import { loadTrip, setPending, type Trip } from '@/lib/trip';
import { Ring } from '@/components/Ring';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s: string, n: number) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };

export default function Search() {
  const C = useTheme(), s = styles(C), { lang, L, toggle } = useLang();
  const q = useLocalSearchParams<{ o?: string; d?: string; dt?: string }>();
  const today = iso(new Date());
  const [o, setO] = useState<Airport | undefined>(A(String(q.o || 'CDG').toUpperCase()) || A('CDG'));
  const [d, setD] = useState<Airport | undefined>(A(String(q.d || 'HND').toUpperCase()) || A('HND'));
  const [ds, setDs] = useState(q.dt && /^\d{4}-\d{2}-\d{2}$/.test(String(q.dt)) && String(q.dt) >= today ? String(q.dt) : addDays(today, 21));
  const [edit, setEdit] = useState<'o' | 'd' | null>(null), [txt, setTxt] = useState('');
  const [busy, setBusy] = useState(false), [res, setRes] = useState<Result | null>(null), [mode, setMode] = useState<'live' | 'sim' | 'fallback' | null>(null);
  const [active, setActive] = useState<Trip | null>(null);

  useEffect(() => { loadTrip().then(t => setActive(t && t.started ? t : null)); }, []);
  useEffect(() => { if (q.o && q.d) run(); /* opened from a LayGo link */ }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function run() {
    if (!o || !d || o.c === d.c) return;
    setBusy(true); setRes(null); setEdit(null);
    const r = await live(o.c, d.c, ds);
    if (r) { setRes(r); setMode('live'); } else { setRes(simulate(o.c, d.c, ds)); setMode('fallback'); }
    setBusy(false);
  }
  const sugg = useMemo(() => findAirport(txt), [txt]);
  const pick = (a: Airport) => { if (edit === 'o') setO(a); else setD(a); setEdit(null); setTxt(''); };
  const dmin = res && res.direct.length ? Math.min(...res.direct.map(x => x.price)) : null;
  const items = (res?.items || []).filter(i => i.explore >= 60).sort((a, b) => b.score - a.score).slice(0, 12);
  const open = (it: Item) => { setPending({ o: o!.c, d: d!.c, ds, it, d1: 0, d2: 0, started: false, plan: null }); router.push('/trip?preview=1'); };

  return (
    <SafeAreaView style={s.page} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={s.nav}>
          <Text style={s.brand}>LayGo<Text style={{ color: C.accent }}>.</Text></Text>
          <Pressable onPress={toggle} style={s.pill} accessibilityRole="button"><Text style={s.pillT}>{L.lang}</Text></Pressable>
        </View>
        <Text style={s.hero}>{L.tagline}</Text>

        {active && (
          <Pressable style={s.resume} onPress={() => router.push('/trip')} accessibilityRole="button">
            <Text style={s.resumeT}>{L.resume} · {cityName(A(active.it.hub), lang)}</Text>
          </Pressable>
        )}

        <View style={s.card}>
          {(['o', 'd'] as const).map(k => {
            const a = k === 'o' ? o : d;
            return (
              <View key={k} style={{ marginBottom: 12 }}>
                <Text style={s.lab}>{k === 'o' ? L.from : L.to}</Text>
                <TextInput
                  style={s.input} value={edit === k ? txt : a ? `${cityName(a, lang)} (${a.c})` : ''}
                  onFocus={() => { setEdit(k); setTxt(''); }} onChangeText={setTxt} placeholder={k === 'o' ? 'Paris' : 'Tokyo'} placeholderTextColor={C.mute}
                  autoCorrect={false} accessibilityLabel={k === 'o' ? L.from : L.to}
                />
                {edit === k && sugg.length > 0 && (
                  <View style={s.sug}>
                    {sugg.map(x => (
                      <Pressable key={x.c} onPress={() => pick(x)} style={s.sugRow} accessibilityRole="button">
                        <Text style={s.sugCity}>{cityName(x, lang)}</Text><Text style={s.code}>{x.c}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
          <Text style={s.lab}>{L.date}</Text>
          <View style={s.dateRow}>
            <Pressable onPress={() => setDs(x => (addDays(x, -1) >= today ? addDays(x, -1) : x))} style={s.step} accessibilityLabel="-1"><Text style={s.stepT}>‹</Text></Pressable>
            <Text style={s.dateT}>{new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ds + 'T12:00:00Z'))}</Text>
            <Pressable onPress={() => setDs(x => addDays(x, 1))} style={s.step} accessibilityLabel="+1"><Text style={s.stepT}>›</Text></Pressable>
          </View>
          <Pressable style={[s.go, busy && { opacity: 0.6 }]} onPress={run} disabled={busy} accessibilityRole="button">
            {busy ? <ActivityIndicator color={C.bg} /> : <Text style={s.goT}>{L.find}</Text>}
          </Pressable>
        </View>

        {busy && <Text style={s.note}>{L.searching}</Text>}
        {res && !busy && (
          <>
            <Text style={s.note}>{mode === 'live' ? L.liveOn : L.noLive}</Text>
            {!items.length && <Text style={s.empty}>{L.none}</Text>}
            <View style={s.grid}>
              {items.map((it, i) => {
                const H = A(it.hub)!, delta = dmin != null ? it.price - dmin : null, tk = ticket(it);
                return (
                  <Pressable key={i} style={s.circ} onPress={() => open(it)} accessibilityRole="button"
                    accessibilityLabel={`${cityName(H, lang)}, ${hm(it.explore, lang)} ${L.inTown}`}>
                    <Ring p={it.explore / Math.max(1, it.lay)} big={hm(it.explore, lang)} small={L.inTown} C={C} color={it.explore >= 180 ? C.ink : C.mute} />
                    {tk.k === 'mix' && <View style={s.risk}><Text style={s.riskT}>!</Text></View>}
                    <Text style={s.city}>{cityName(H, lang)}</Text>
                    <Text style={s.win}>{clock(H.tz, it.s0, lang)} → {clock(H.tz, it.s1, lang)}</Text>
                    <Text style={[s.money, delta != null && delta < 0 && { color: C.good, backgroundColor: C.goodBg }]}>
                      {delta == null ? eur(it.price, lang) : delta < 0 ? L.saved(eur(-delta, lang)) : L.extra(eur(delta, lang))}
                    </Text>
                    <Text style={s.verdict}>{L.verdict[it.vk]}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        <Pressable onPress={() => Linking.openURL('https://laygo-app.netlify.app')}><Text style={[s.note, { marginTop: 28 }]}>laygo-app.netlify.app</Text></Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = (C: Theme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  brand: { fontSize: 26, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  pill: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, minHeight: 40, justifyContent: 'center' },
  pillT: { color: C.ink, fontWeight: '700' },
  hero: { fontSize: 34, lineHeight: 38, color: C.ink, fontWeight: '400', letterSpacing: -0.8, marginBottom: 20 },
  resume: { backgroundColor: C.ink, borderRadius: 18, padding: 16, marginBottom: 16 },
  resumeT: { color: C.bg, fontWeight: '700', fontSize: 16 },
  card: { backgroundColor: C.card, borderRadius: 28, padding: 18, borderWidth: 1, borderColor: C.line },
  lab: { color: C.mute, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, fontSize: 16, fontWeight: '600', color: C.ink, backgroundColor: C.bg },
  sug: { marginTop: 6, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, overflow: 'hidden' },
  sugRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, minHeight: 46, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  sugCity: { color: C.ink, fontSize: 16, fontWeight: '600' },
  code: { color: C.mute, fontWeight: '700', fontSize: 12 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: C.line, borderRadius: 14, height: 50, backgroundColor: C.bg, marginBottom: 14 },
  step: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  stepT: { fontSize: 26, color: C.ink },
  dateT: { color: C.ink, fontSize: 16, fontWeight: '600', textTransform: 'capitalize' },
  go: { backgroundColor: C.ink, borderRadius: 999, height: 52, alignItems: 'center', justifyContent: 'center' },
  goT: { color: C.bg, fontSize: 16, fontWeight: '700' },
  note: { color: C.mute, fontSize: 13, textAlign: 'center', marginTop: 16 },
  empty: { color: C.ink, fontSize: 16, textAlign: 'center', marginTop: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  circ: { width: '48%', alignItems: 'center', backgroundColor: C.card, borderRadius: 22, paddingVertical: 16, marginBottom: 12, borderWidth: 1, borderColor: C.line },
  risk: { position: 'absolute', top: 12, right: 18, width: 22, height: 22, borderRadius: 11, backgroundColor: '#E0A100', alignItems: 'center', justifyContent: 'center' },
  riskT: { color: '#1A1300', fontWeight: '800', fontSize: 13 },
  city: { color: C.ink, fontSize: 17, fontWeight: '600', marginTop: 8 },
  win: { color: C.mute, fontSize: 12, marginTop: 2 },
  money: { marginTop: 8, fontSize: 13, fontWeight: '700', color: C.ink, backgroundColor: C.panel, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' },
  verdict: { color: C.mute, fontSize: 12, marginTop: 6 },
});
