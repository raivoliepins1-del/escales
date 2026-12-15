import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { A, API, localDate, ticket } from '@/lib/escale';
import { useLang, hm, clock, eur, cityName } from '@/lib/i18n';
import { useTheme, type Theme } from '@/lib/theme';
import { loadTrip, saveTrip, takePending, timeline, phaseAt, layout, type Trip, type Stop } from '@/lib/trip';
import { askPermission, scheduleTrip, cancelAll, notifyNow, demoAlerts } from '@/lib/notify';
import { Ring } from '@/components/Ring';

export default function TripScreen() {
  const C = useTheme(), s = styles(C), { lang, L, toggle } = useLang();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const [t, setT] = useState<Trip | null>(null);
  const [offset, setOffset] = useState(0), [tick, setTick] = useState(Date.now());
  const [msg, setMsg] = useState(''), [walkBusy, setWalkBusy] = useState(false), [walkErr, setWalkErr] = useState('');

  useEffect(() => { if (preview) setT(takePending()); else loadTrip().then(setT); }, [preview]);
  useEffect(() => { const id = setInterval(() => setTick(Date.now()), 15000); return () => clearInterval(id); }, []);

  const T = useMemo(() => (t ? timeline(t) : null), [t]);
  if (!t || !T) return <SafeAreaView style={s.page}><ActivityIndicator style={{ marginTop: 80 }} color={C.ink} /></SafeAreaView>;

  const H = A(t.it.hub)!, tz = H.tz, [l1, l2] = t.it.legs, now = tick + offset, cur = phaseAt(T.phases, now);
  const tk = ticket(t.it), city = cityName(H, lang), entry = lang === 'en' ? H.entTEN : H.entT;
  const target = cur.k === 'before' ? l1.dep : T.goes && now < T.s1 ? T.s1 : T.dep2;
  const left = (target - now) / 60000;

  const update = async (n: Trip, announce?: [string, string]) => {
    setT(n); if (n.started) { await saveTrip(n); await scheduleTrip(n, lang); if (announce) await notifyNow(announce[0], announce[1]); }
  };
  const delay = (k: 'd1' | 'd2', m: number) => {
    const n = { ...t, [k]: m } as Trip, nt = timeline(n);
    update(n, m ? L.n.delay(m, clock(tz, nt.goes ? nt.s1 : nt.dep2, lang)) as [string, string] : undefined);
  };
  const start = async () => {
    const ok = await askPermission();
    const n = { ...t, started: true }; setT(n); await saveTrip(n);
    const k = ok ? await scheduleTrip(n, lang) : 0;
    setMsg(ok || Platform.OS === 'web' ? `${L.starting} (${k})` : L.notifOff);
    router.setParams({ preview: undefined });
  };
  const stop = async () => { await cancelAll(); await saveTrip(null); router.replace('/'); };
  const nextPhase = () => { const nx = T.phases.find(p => p.a > now + 1000); setOffset(nx ? nx.a - tick + 60000 : 0); };

  async function genWalk() {
    if (!T || T.city < 70) return;
    setWalkBusy(true); setWalkErr('');
    try {
      const body = { lang, hub: H.c, day: localDate(tz, T.s0), s0: clock(tz, T.s0, 'fr'), s1: clock(tz, T.s1, 'fr'), avail: Math.min(1440, Math.round(T.city) - 10),
        days: t!.it.days.slice(0, 3).map(([a, b]) => [clock(tz, a, 'fr'), clock(tz, b, 'fr')]), ints: ['must', 'food'], pace: 'normal', budget: 'mid', bag: true };
      const r = await fetch(`${API}/api/walk`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json(); const m = String(j.text || '').match(/\{[\s\S]*\}/);
      const plan = m ? JSON.parse(m[0]) : null;
      if (!plan || !Array.isArray(plan.etapes) || !plan.etapes.length) throw new Error('format');
      const etapes: Stop[] = plan.etapes.slice(0, 8).filter((e: Stop) => e && e.nom).map((e: Stop) => ({ nom: String(e.nom).slice(0, 80), type: String(e.type || '').slice(0, 20), duree: Math.min(240, Math.max(10, +e.duree || 30)), trajet_avant: { minutes: Math.min(60, Math.max(0, +(e.trajet_avant?.minutes || 0))), mode: String(e.trajet_avant?.mode || '').slice(0, 30) }, pourquoi: String(e.pourquoi || '').slice(0, 220), conseil: String(e.conseil || '').slice(0, 160) }));
      const n = { ...t!, plan: { titre: String(plan.titre || '').slice(0, 90), etapes } }; setT(n); if (n.started) saveTrip(n);
    } catch { setWalkErr(L.walkErr); }
    setWalkBusy(false);
  }

  const stops = t.plan && T.goes ? layout(t.plan.etapes, T.s0, T.s1) : [];
  const status = (m: number) => <Text style={[s.chip, m ? { color: C.warn, backgroundColor: C.warnBg } : { color: C.good, backgroundColor: C.goodBg }]}>{m ? L.delayed(m) : L.onTime}</Text>;

  return (
    <SafeAreaView style={s.page} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>
        <View style={s.nav}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.pill} accessibilityRole="button"><Text style={s.pillT}>‹ {L.back}</Text></Pressable>
          <Text style={s.navT}>{L.myTrip}</Text>
          <Pressable onPress={toggle} style={s.pill} accessibilityRole="button"><Text style={s.pillT}>{L.lang}</Text></Pressable>
        </View>

        <Text style={s.city}>{city}</Text>
        <Text style={s.sub}>{cityName(A(t.o), lang)} → {cityName(A(t.d), lang)} · {eur(t.it.price, lang)}</Text>

        <View style={s.hero}>
          <Ring p={T.city / Math.max(1, t.it.lay + (t.d2 - t.d1))} big={hm(T.city, lang)} small={L.inTown} size={124} C={C} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={s.heroLab}>{cur.k === 'done' ? L.phases.done : `${L.nowPhase} · ${L.phases[cur.k]}`}</Text>
            {cur.k !== 'done' && cur.k !== 'fly2' && <>
              <Text style={s.heroBig}>{left > 48 * 60 ? L.days(Math.round(left / 1440)) : hm(left, lang)}</Text>
              <Text style={s.heroSub}>{cur.k === 'before' ? `${L.departIn} · ${l1.car} ${l1.fn || ''}` : T.goes && now < T.s1 ? L.leaveAt(clock(tz, T.s1, lang)) : `${l2.car} ${l2.fn || ''} · ${clock(tz, T.dep2, lang)}`}</Text>
            </>}
          </View>
        </View>
        {!T.goes && <Text style={[s.alert, { color: C.warn, backgroundColor: C.warnBg }]}>{L.tooShort}</Text>}
        {tk.k === 'mix' && <Text style={[s.alert, { color: C.warn, backgroundColor: C.warnBg }]}>! {L.tkMixLong}</Text>}
        {entry ? <Text style={s.entry}><Text style={{ fontWeight: '700' }}>{L.entry} · </Text>{entry}</Text> : null}

        {!t.started
          ? <Pressable style={s.go} onPress={start} accessibilityRole="button"><Text style={s.goT}>{L.start}</Text></Pressable>
          : msg ? <Text style={s.note}>{msg}</Text> : null}
        {!!t.it.book && !t.started && <Pressable onPress={() => Linking.openURL(t.it.book!)} style={s.ghost}><Text style={s.ghostT}>{L.book} ↗</Text></Pressable>}

        <Text style={s.h2}>{L.status} <Text style={s.tag}>{L.simulated}</Text></Text>
        <View style={s.card}>
          <View style={s.row}><Text style={s.rowT}>{l1.car} {l1.fn} · {l1.a} → {l1.b}</Text>{status(t.d1)}</View>
          <View style={s.row}><Text style={s.rowT}>{l2.car} {l2.fn} · {l2.a} → {l2.b}</Text>{status(t.d2)}</View>
          <View style={s.btns}>
            <Pressable style={s.small} onPress={() => delay('d1', 45)}><Text style={s.smallT}>{L.simDelay1}</Text></Pressable>
            <Pressable style={s.small} onPress={() => delay('d2', 30)}><Text style={s.smallT}>{L.simDelay2}</Text></Pressable>
            {(t.d1 || t.d2) ? <Pressable style={s.small} onPress={() => update({ ...t, d1: 0, d2: 0 })}><Text style={s.smallT}>{L.simReset}</Text></Pressable> : null}
          </View>
        </View>

        <Text style={s.h2}>{L.stepsT}</Text>
        <View style={s.card}>
          {T.phases.map((p, i) => {
            const on = i === cur.i, past = i < cur.i;
            return (
              <View key={p.k} style={[s.ph, on && { backgroundColor: C.panel }]}>
                <View style={s.phHead}>
                  <View style={[s.dot, { backgroundColor: past || on ? C.ink : C.line }]} />
                  <Text style={[s.phT, past && { color: C.mute }]}>{L.phases[p.k]}</Text>
                  <Text style={s.phTime}>{clock(tz, p.a, lang)}</Text>
                </View>
                {on && L.steps[p.k].map((x, j) => <Text key={j} style={s.step}>• {x}</Text>)}
                {p.k === 'city' && stops.map((st, j) => (
                  <View key={j} style={s.stop}>
                    <Text style={s.stopTime}>{clock(tz, st.a, lang)}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={s.stopN}>{st.e.nom}</Text>
                      {!!st.e.pourquoi && on && <Text style={s.stopP}>{st.e.pourquoi}</Text>}
                    </View>
                  </View>
                ))}
              </View>
            );
          })}
          {T.goes && T.city >= 70 && (
            <Pressable style={[s.ghost, { marginTop: 12 }]} onPress={genWalk} disabled={walkBusy}>
              {walkBusy ? <Text style={s.ghostT}>{L.walkBusy}</Text> : <Text style={s.ghostT}>{L.walkGen}</Text>}
            </Pressable>
          )}
          {!!walkErr && <Text style={s.note}>{walkErr}</Text>}
        </View>

        <Text style={s.h2}>{L.demo}</Text>
        <View style={s.card}>
          <Text style={s.step}>{L.demoHint}</Text>
          <View style={s.btns}>
            <Pressable style={s.small} onPress={nextPhase}><Text style={s.smallT}>{L.phases[T.phases.find(p => p.a > now + 1000)?.k || 'done']} ›</Text></Pressable>
            <Pressable style={s.small} onPress={() => setOffset(0)}><Text style={s.smallT}>{L.nowPhase}</Text></Pressable>
            <Pressable style={s.small} onPress={() => demoAlerts(t, lang)}><Text style={s.smallT}>{L.testAlerts}</Text></Pressable>
          </View>
        </View>

        {t.started && <Pressable style={[s.ghost, { marginTop: 24 }]} onPress={stop}><Text style={[s.ghostT, { color: C.bad }]}>{L.stop}</Text></Pressable>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = (C: Theme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  navT: { color: C.ink, fontWeight: '700', fontSize: 16 },
  pill: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  pillT: { color: C.ink, fontWeight: '700' },
  city: { color: C.ink, fontSize: 36, fontWeight: '700', letterSpacing: -0.8 },
  sub: { color: C.mute, fontSize: 14, marginTop: 2, marginBottom: 16 },
  hero: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 26, padding: 16, borderWidth: 1, borderColor: C.line },
  heroLab: { color: C.mute, fontSize: 13, fontWeight: '600' },
  heroBig: { color: C.ink, fontSize: 34, fontWeight: '700', marginTop: 2 },
  heroSub: { color: C.ink, fontSize: 14, marginTop: 2 },
  alert: { marginTop: 12, borderRadius: 14, padding: 12, fontSize: 14, lineHeight: 20, overflow: 'hidden' },
  entry: { color: C.ink, fontSize: 14, marginTop: 12, lineHeight: 20 },
  go: { backgroundColor: C.ink, borderRadius: 999, height: 54, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  goT: { color: C.bg, fontSize: 17, fontWeight: '700' },
  ghost: { borderWidth: 1, borderColor: C.line, borderRadius: 999, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingHorizontal: 16 },
  ghostT: { color: C.ink, fontSize: 15, fontWeight: '700' },
  note: { color: C.mute, fontSize: 13, textAlign: 'center', marginTop: 10 },
  h2: { color: C.ink, fontSize: 20, fontWeight: '700', marginTop: 28, marginBottom: 10 },
  tag: { color: C.mute, fontSize: 12, fontWeight: '600' },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 14, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, gap: 8 },
  rowT: { color: C.ink, fontSize: 14, flex: 1 },
  chip: { fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  small: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  smallT: { color: C.ink, fontSize: 13, fontWeight: '600' },
  ph: { borderRadius: 14, padding: 10 },
  phHead: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  phT: { color: C.ink, fontSize: 15, fontWeight: '600', flex: 1 },
  phTime: { color: C.mute, fontSize: 13, fontVariant: ['tabular-nums'] },
  step: { color: C.ink, fontSize: 14, lineHeight: 20, marginTop: 6, marginLeft: 20 },
  stop: { flexDirection: 'row', marginTop: 8, marginLeft: 20 },
  stopTime: { color: C.mute, width: 52, fontSize: 13, fontVariant: ['tabular-nums'] },
  stopN: { color: C.ink, fontSize: 14, fontWeight: '600' },
  stopP: { color: C.mute, fontSize: 13, lineHeight: 18, marginTop: 2 },
});
