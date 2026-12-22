const Escale = (() => {
  const RAD = Math.PI / 180;
  let AP = [], BY = {};
  const NIGHT_HUBS = ['DOH', 'DXB', 'AUH', 'IST', 'SIN', 'HKG', 'BKK', 'KUL', 'DEL', 'ADD', 'ICN', 'TPE', 'PVG'];
  const CAR_F = { 'Qatar Airways': .9, 'Emirates': .92, 'Etihad': .9, 'Turkish Airlines': .88, 'Icelandair': .92, 'TAP Air Portugal': .93, 'airBaltic': .9, 'British Airways': 1.08, 'Swiss': 1.1, 'Lufthansa': 1.03, 'Finnair': .96, 'Aer Lingus': .95, 'Ethiopian Airlines': .9, 'Copa Airlines': .95 };

  function init(list) { AP = list; BY = {}; list.forEach(a => BY[a.c] = a); }
  const get = c => BY[c];
  const metro = a => a.city.split(' ')[0];

  // two city centres are split by water nobody can walk across: the Huangpu in Shanghai, the harbour in Hong Kong. Same rule in blog.py (bank)
  const bank = (la, lo) => la > 31.15 && la < 31.3 && lo > 121.4 && lo < 121.56 ? (la < 31.247 && lo > 121.494 ? 'pudong' : 'puxi') : la > 22.26 && la < 22.35 && lo > 114.12 && lo < 114.25 ? (la > 22.2925 ? 'kowloon' : 'island') : '';
  function km(a, b) {
    const dLa = (b.lat - a.lat) * RAD, dLo = (b.lon - a.lon) * RAD;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLo / 2) ** 2;
    const k = 6371 * 2 * Math.asin(Math.sqrt(h)), x = k < 2.3 && bank(+a.lat, +a.lon), y = x && bank(+b.lat, +b.lon);
    return y && x !== y ? 2.3 : k;   // further than any walk the planner allows, so it plans a ride
  }

  function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

  // time zones
  const FC = {};
  function parts(tz, ms) {
    const f = FC[tz] || (FC[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' }));
    const o = {}; for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value; return o;
  }
  function offMin(tz, ms) { const o = parts(tz, ms); const m = Math.floor(ms / 60000) * 60000; return (Date.UTC(+o.year, o.month - 1, +o.day, (+o.hour) % 24, +o.minute) - m) / 60000; }
  function localToUtc(tz, ds, mins) {
    const [y, m, d] = ds.split('-').map(Number);
    const g = Date.UTC(y, m - 1, d, 0, mins); const o1 = offMin(tz, g); let u = g - o1 * 60000;
    const o2 = offMin(tz, u); if (o2 !== o1) u = g - o2 * 60000; return u;
  }
  function addDays(ds, n) { const [y, m, d] = ds.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); }
  function localDate(tz, ms) { const o = parts(tz, ms); return `${o.year}-${String(o.month).padStart(2, '0')}-${String(o.day).padStart(2, '0')}`; }

  // sun (after SunCalc)
  const J1970 = 2440588, J2000 = 2451545, e = RAD * 23.4397, J0 = 0.0009;
  const toDays = ms => ms / 86400000 - 0.5 + J1970 - J2000;
  const fromJ = j => (j + 0.5 - J1970) * 86400000;
  const meanAnom = d => RAD * (357.5291 + 0.98560028 * d);
  const eclLong = M => { const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)); return M + C + RAD * 102.9372 + Math.PI; };
  function sun(ms, lat, lon) {
    const lw = RAD * -lon, phi = RAD * lat, d = toDays(ms);
    const n = Math.round(d - J0 - lw / (2 * Math.PI)), ds = J0 + lw / (2 * Math.PI) + n;
    const M = meanAnom(ds), L = eclLong(M), dec = Math.asin(Math.sin(e) * Math.sin(L));
    const noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    const c = (Math.sin(-0.833 * RAD) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    if (c > 1) return null; if (c < -1) return { rise: fromJ(noon) - 43200000, set: fromJ(noon) + 43200000 };
    const w = Math.acos(c), a = J0 + (w + lw) / (2 * Math.PI) + n;
    const set = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), rise = noon - (set - noon);
    return { rise: fromJ(rise), set: fromJ(set) };
  }
  function dayIntervals(a, b, lat, lon) {
    const out = []; if (b <= a) return out;
    for (let t = a - 86400000; t < b + 86400000; t += 86400000) {
      const s = sun(t, lat, lon); if (!s) continue;
      const x = Math.max(a, s.rise), y = Math.min(b, s.set);
      if (y > x && !out.some(([p, q]) => Math.abs(p - x) < 60000)) out.push([x, y]);
    }
    return out.sort((p, q) => p[0] - q[0]);
  }
  const daylight = (a, b, lat, lon) => Math.min(dayIntervals(a, b, lat, lon).reduce((n, [x, y]) => n + y - x, 0), b - a) / 60000;

  // schedules (simulated on a real network)
  const EAST = ['JP', 'KR', 'CN', 'TW', 'HK'];
  function legMinutes(a, b) {
    const k = km(a, b); const dl = ((b.lon - a.lon + 540) % 360) - 180;
    // European flights to East Asia avoid Russian airspace: longer routes
    const detour = ((a.reg === 'EU' && EAST.includes(b.cc)) || (b.reg === 'EU' && EAST.includes(a.cc))) ? 1.17 : 1;
    return Math.round((k / 830 * 60 + 30) * (dl < 0 ? 1.08 : 0.95) * detour / 5) * 5;
  }
  // minutes of a window that fall in waking hours (07:00 to 23:00 local) and whether it spans the small hours
  function awake(a, b, tz) {
    let tot = 0, night = false;
    for (let t = a; t < b; t += 5 * 60000) {
      const h = +parts(tz, t).hour;
      if (h >= 7 && h < 23) tot += Math.min(5, (b - t) / 60000); else if (h >= 1 && h < 5) night = true;
    }
    return { tot: Math.round(tot), night };
  }
  function windowFor(a, b, k) {
    if (NIGHT_HUBS.includes(a.c) && k > 3000) return [30, 1425];
    if (a.reg === 'NA' && b.reg === 'EU') return [990, 1380];
    if (a.reg === 'EU' && b.reg === 'NA') return [570, 1110];
    if (a.reg === 'LA' && b.reg === 'EU') return [900, 1410];
    if (a.reg === 'EU' && (b.reg === 'AS' || b.reg === 'OC') && k > 6000) return [660, 1410];
    return [370, 1350];
  }
  function schedule(a, b, ds, car) {
    const k = km(a, b), r = rng(hash(a.c + b.c + ds + car));
    const big = a.sz + b.sz >= 9;
    const n = k < 1200 ? (big ? 5 : 4) : k < 3000 ? (big ? 4 : 3) : k < 7000 ? (big ? 3 : 2) : (big ? 2 : 1);
    const [w0, w1] = windowFor(a, b, k), slot = (w1 - w0) / n, dur = legMinutes(a, b), out = [];
    for (let i = 0; i < n; i++) {
      const m = Math.round((w0 + slot * i + r() * slot * 0.8) / 5) * 5;
      const dep = localToUtc(a.tz, ds, m);
      out.push({ a: a.c, b: b.c, dep, arr: dep + dur * 60000, dur, km: Math.round(k), car });
    }
    return out;
  }
  const base = k => k < 1500 ? 45 + 0.09 * k : k < 4000 ? 80 + 0.07 * k : 170 + 0.055 * k;
  function weekdayF(tz, ms) { const w = parts(tz, ms).weekday; return (w === 'Fri' || w === 'Sun') ? 1.06 : (w === 'Tue' || w === 'Wed') ? .95 : 1; }

  function evalPair(O, h, D, l1, l2, price, opt = {}) {
    const serene = opt.serene ? 30 : 0, eu = opt.passport !== 'other';
    const lay = (l2.dep - l1.arr) / 60000;
    const exit = (O.sch && h.sch) ? 20 : (h.ex || 40), tr = h.tr || 45;
    const buf = ((h.sch && D.sch) ? 75 : D.cc === 'US' ? 130 : 100) + serene;
    const ent = opt.ents ? opt.ents[h.c] || 'check' : eu ? (h.ent || 'check') : 'check';
    const city = Math.max(0, lay - exit - 2 * tr - buf);
    const s0 = l1.arr + (exit + tr) * 60000, s1 = s0 + city * 60000;
    const day = city > 0 ? Math.round(daylight(s0, s1, h.lat, h.lon)) : 0;
    const aw = city > 0 ? awake(s0, s1, h.tz) : { tot: 0, night: false };
    return { hub: h.c, legs: [l1, l2], lay, exit, tr, buf, city, explore: aw.tot, overnight: aw.night, day, days: city > 0 ? dayIntervals(s0, s1, h.lat, h.lon) : [], s0, s1, ent, price, dur: (l2.arr - l1.dep) / 60000 };
  }
  function finish(O, D, items, direct, viaNote, trim = true) {
    if (!items.length && !direct.length) return { O, D, items: [], direct, hubs: [], viaNote };
    const all = [...items, ...direct];
    const fastest = all.reduce((p, x) => x.dur < p.dur ? x : p);
    const cheapest = all.reduce((p, x) => x.price < p.price ? x : p);
    for (const it of items) {
      const dr = it.explore ? Math.min(1, it.day / it.explore) : 0, x0 = it.explore / 60;
      const val = 10 * Math.min(x0, 5) + 5 * Math.min(Math.max(x0 - 5, 0), 3) + Math.max(x0 - 8, 0);
      it.extra = it.dur - fastest.dur;
      it.wasted = Math.max(0, it.extra - it.explore);
      it.dark = it.explore >= 60 && dr < .35;
      it.stop = get(it.hub).stop;
      it.stopK = it.stop ? 'hub' : null;
      if (it.hub === 'IST') { it.stopK = it.lay >= 20 * 60 ? 'ist20' : it.lay >= 6 * 60 ? 'ist6' : null; it.stop = it.stopK; }
      it.score = val * (.6 + .4 * dr) + (get(it.hub).ap || 0) + (it.stop ? 4 : 0) - (it.overnight ? 10 : 0) - it.wasted / 60 * 2.5 - (it.price - cheapest.price) / 18 - (it.ent === 'doc' ? 2 : it.ent === 'check' ? 4 : 0);
      const x = it.explore;
      it.vk = x >= 300 ? 'great' : x >= 180 ? 'express' : x >= 90 ? 'coffee' : 'stay';
    }
    let kept = items;
    if (trim) {
      // keep the 3 best per hub + its quickest connection
      const byHub = {};
      items.forEach(it => (byHub[it.hub] = byHub[it.hub] || []).push(it));
      kept = [];
      for (const k in byHub) {
        const arr = byHub[k].sort((x, y) => y.score - x.score);
        const pick = new Set(arr.slice(0, 3));
        pick.add(arr.reduce((p, x) => x.dur < p.dur ? x : p));
        kept.push(...pick);
      }
    }
    return { O, D, items: kept, direct, fastest, cheapest, hubs: [...new Set(kept.map(i => i.hub))], viaNote };
  }

  // real itineraries (Kiwi.com search-flight payload) -> Escale items
  function isoUtc(tz, iso) { const [d, t] = String(iso).split('T'); const [hh, mm] = (t || '0:0').split(':').map(Number); return localToUtc(tz, d, hh * 60 + mm); }
  function fromReal(oc, dc, conn, dirs, opt = {}) {
    const O = get(oc), D = get(dc); if (!O || !D) return null;
    const same = (a, X, city) => a ? metro(a) === metro(X) : String(city || '').toLowerCase() === X.cityEN.toLowerCase();
    const apOf = (code, X) => { const a = get(code); return a && metro(a) === metro(X) ? a : X; };
    const leg = (s, A, B) => { const dep = isoUtc(A.tz, s.departureTime), arr = isoUtc(B.tz, s.arrivalTime); return { a: String(s.from), b: String(s.to), dep, arr, dur: Math.round((arr - dep) / 60000), km: Math.round(km(A, B)), car: String(s.carrierName || s.carrier || ''), fn: String(s.flightNumber || '') }; };
    const items = [], skipped = new Set(), seen = new Set();
    for (const it of conn || []) {
      const ob = it && it.outbound; if (!ob || !Array.isArray(ob.segments) || ob.segments.length !== 2) continue;
      const [a, b] = ob.segments; if (a.to !== b.from) continue;
      const key = a.flightNumber + a.departureTime + b.flightNumber + b.departureTime; if (seen.has(key)) continue; seen.add(key);
      const h = get(a.to);
      if (!h || !h.tz) { skipped.add(String(a.to)); continue; }
      if (metro(h) === metro(O) || metro(h) === metro(D)) continue;
      if (!same(get(a.from), O, a.fromCity) || !same(get(b.to), D, b.toCity)) continue;
      const l1 = leg(a, apOf(a.from, O), h), l2 = leg(b, h, apOf(b.to, D));
      if (!(l2.dep > l1.arr) || !isFinite(l1.dep) || !isFinite(l2.arr)) continue;
      const x = evalPair(O, h, D, l1, l2, Math.round(+it.price || 0), opt);
      x.book = typeof it.bookingUrl === 'string' && it.bookingUrl.startsWith('https://') ? it.bookingUrl : null;
      x.real = true; x.bag = it.baggage || null; items.push(x);
    }
    const direct = [];
    for (const it of dirs || []) {
      const ob = it && it.outbound; if (!ob || !Array.isArray(ob.segments) || ob.segments.length !== 1) continue;
      const s = ob.segments[0]; if (!same(get(s.from), O, s.fromCity) || !same(get(s.to), D, s.toCity)) continue;
      const l = leg(s, apOf(s.from, O), apOf(s.to, D)); if (!isFinite(l.dep)) continue;
      direct.push({ legs: [l], dur: l.dur, price: Math.round(+it.price || 0), real: true, bag: it.baggage || null, book: typeof it.bookingUrl === 'string' && it.bookingUrl.startsWith('https://') ? it.bookingUrl : null });
    }
    /* no direct flight that day: the fastest one stop trips, kept apart because they are not layovers to visit */
    const quick = [], qs = new Set();
    for (const it of opt.quick || []) {
      const S = it && it.outbound && it.outbound.segments; if (!Array.isArray(S) || S.length !== 2 || S[0].to !== S[1].from) continue;
      const h = get(S[0].to), [a, b] = S; if (!h || !h.tz || !same(get(a.from), O, a.fromCity) || !same(get(b.to), D, b.toCity)) continue;
      const legs = [leg(a, apOf(a.from, O), h), leg(b, h, apOf(b.to, D))], k = legs.map(l => l.fn + l.dep).join(); if (qs.has(k) || !(legs[1].dep > legs[0].arr)) continue; qs.add(k);
      quick.push({ legs, hub: h.c, lay: (legs[1].dep - legs[0].arr) / 60000, dur: (legs[1].arr - legs[0].dep) / 60000, price: Math.round(+it.price || 0), real: true, bag: it.baggage || null, book: typeof it.bookingUrl === 'string' && it.bookingUrl.startsWith('https://') ? it.bookingUrl : null });
    }
    const r = finish(O, D, items, direct, null, false);
    r.quick = quick.sort((a, b) => a.dur - b.dur);
    r.live = true; r.skipped = [...skipped];
    return r;
  }

  /* Trips with two layovers. Each stay becomes a normal item (so the city page works for it as it is), tied to its trip:
     item.trip = { legs, stays, price, book, sep }, item.O and item.D = where its two flights start and end. */
  function fromReal2(oc, dc, list, direct, opt = {}) {
    const O = get(oc), D = get(dc); if (!O || !D) return null;
    const same = (a, X, city) => a ? metro(a) === metro(X) : String(city || '').toLowerCase() === X.cityEN.toLowerCase();
    const apOf = (code, X) => { const a = get(code); return a && metro(a) === metro(X) ? a : X; };
    const leg = (s, A, B) => { const dep = isoUtc(A.tz, s.departureTime), arr = isoUtc(B.tz, s.arrivalTime); return { a: String(s.from), b: String(s.to), dep, arr, dur: Math.round((arr - dep) / 60000), km: Math.round(km(A, B)), car: String(s.carrierName || s.carrier || ''), fn: String(s.flightNumber || '') }; };
    const trips = [], seen = new Set();
    for (const it of list || []) {
      const S = it && it.outbound && it.outbound.segments; if (!Array.isArray(S) || S.length !== 3) continue;
      const [a, b, c] = S; if (a.to !== b.from || b.to !== c.from) continue;
      const h1 = get(a.to), h2 = get(b.to); if (!h1 || !h2 || !h1.tz || !h2.tz) continue;
      const m = [O, h1, h2, D].map(metro); if (new Set(m).size !== 4) continue;
      if (!same(get(a.from), O, a.fromCity) || !same(get(c.to), D, c.toCity)) continue;
      const O1 = apOf(a.from, O), D1 = apOf(c.to, D), legs = [leg(a, O1, h1), leg(b, h1, h2), leg(c, h2, D1)];
      if (!legs.every(l => isFinite(l.dep) && isFinite(l.arr)) || !(legs[1].dep > legs[0].arr) || !(legs[2].dep > legs[1].arr)) continue;
      const price = Math.round(+it.price || 0); if (!price) continue;
      const key = legs.map(l => l.fn + l.dep).join('|'); if (seen.has(key)) continue; seen.add(key);
      /* the search id lists one code per ticket: more than one means separate bookings, so more time is kept at the airport */
      const sep = new Set(String(it.id || '').split('|').map(p => p.replace(/_\d+$/, ''))).size > 1, op = sep ? { ...opt, serene: true } : opt;
      const book = typeof it.bookingUrl === 'string' && it.bookingUrl.startsWith('https://') ? it.bookingUrl : null;
      const bg = it.baggage, tp = { legs, price, book, sep, bag: bg || null, small: !!bg && !bg.cabinBag && !bg.checkedBag, dur: (legs[2].arr - legs[0].dep) / 60000 };
      tp.stays = [evalPair(O1, h1, h2, legs[0], legs[1], price, op), evalPair(h1, h2, D1, legs[1], legs[2], price, op)];
      tp.stays.forEach((x, i) => Object.assign(x, { trip: tp, si: i, O: i ? h1 : O1, D: i ? D1 : h2, dur: tp.dur, book, real: true }));
      tp.town = tp.stays[0].explore + tp.stays[1].explore;
      if (Math.max(...tp.stays.map(x => x.explore)) >= 90) trips.push(tp);
    }
    const r = finish(O, D, trips.flatMap(t => t.stays), direct || [], null, false);
    trips.forEach(t => { t.score = t.stays[0].score + t.stays[1].score - (t.stays.some(x => x.explore < 60) ? 12 : 0) + (t.sep ? 0 : 6); });
    r.trips = trips; r.live = true; r.skipped = [];
    return r;
  }

  function search(oc, dc, ds, opt = {}) {
    const O = get(oc), D = get(dc); if (!O || !D || O === D) return null;
    const kOD = km(O, D), maxR = kOD > 5000 ? 1.3 : 1.4;
    const cand = AP.filter(h => h.car && h !== O && h !== D && metro(h) !== metro(O) && metro(h) !== metro(D) && h.cov.includes(O.reg) && h.cov.includes(D.reg))
      .map(h => ({ h, k1: km(O, h), k2: km(h, D) })).filter(x => x.k1 > 250 && x.k2 > 250);
    const hubs = cand.filter(x => (x.k1 + x.k2) / kOD <= maxR).sort((x, y) => (x.k1 + x.k2) - (y.k1 + y.k2)).slice(0, 10);
    let viaNote = null;
    if (opt.via && !hubs.some(x => x.h.c === opt.via)) {
      const V = get(opt.via), x = cand.find(x => x.h.c === opt.via);
      if (!V) viaNote = null;
      else if (metro(V) === metro(O) || metro(V) === metro(D)) viaNote = { code: 'same', hub: V.c };
      else if (!x) viaNote = { code: 'nocar', hub: V.c, car: V.car };
      else if ((x.k1 + x.k2) / kOD > 1.8) viaNote = { code: 'detour', hub: V.c, pct: Math.round(((x.k1 + x.k2) / kOD - 1) * 100) };
      else hubs.push(x);
    }

    const items = [];
    for (const { h } of hubs) {
      const L1 = schedule(O, h, ds, h.car);
      const L2 = [...schedule(h, D, ds, h.car), ...schedule(h, D, addDays(ds, 1), h.car), ...schedule(h, D, addDays(ds, 2), h.car)];
      const mct = (O.sch && h.sch && D.sch) ? 50 : 75;
      for (const l1 of L1) for (const l2 of L2) {
        const lay = (l2.dep - l1.arr) / 60000; if (lay < mct || lay > 24 * 60) continue;
        const r = rng(hash(l1.a + l1.dep + l2.dep));
        const layF = lay >= 360 ? .88 : lay >= 180 ? .95 : 1;
        const price = Math.round((base(km(O, h)) + base(km(h, D))) * .82 * (CAR_F[h.car] || 1) * layF * weekdayF(O.tz, l1.dep) * (.9 + r() * .22));
        items.push(evalPair(O, h, D, l1, l2, price, opt));
      }
    }
    // direct baseline
    let direct = [];
    const hs = (O.car && O.cov.includes(D.reg)) ? O : (D.car && D.cov.includes(O.reg)) ? D : null;
    const dc_ = hs && hs.car, ot = hs === O ? D : O;
    // a long haul direct needs a big airport at the far end; a foreign carrier rarely serves secondary cities
    const hasDirect = hs && kOD < 10500 && hs.sz >= 4 && (kOD < 4000 ? ot.sz >= 3 : (ot.sz >= 5 || (hs === O && hs.sz >= 5 && ot.sz >= 4)));
    if (hasDirect) {
      direct = schedule(O, D, ds, dc_).map(l => ({ legs: [l], dur: l.dur, price: Math.round(base(kOD) * 1.12 * weekdayF(O.tz, l.dep) * (.92 + rng(hash(l.a + l.dep))() * .2)) }));
    }
    return finish(O, D, items, direct, viaNote);
  }

  function scan(oc, dc, ds, opt, n = 3) {
    const out = [];
    for (let i = -n; i <= n; i++) {
      const d = addDays(ds, i), r = search(oc, dc, d, opt);
      out.push({ d, r });
    }
    return out;
  }
  return { init, get, search, scan, fromReal, fromReal2, km, parts, localDate, addDays, sun, list: () => AP };
})();
if (typeof module !== 'undefined') module.exports = Escale;
