/* LayGo story: one general, illustrated map animation for How it works. Inserted into app.js scope by build.py */
const ST = {
  fr: {
    title: 'Ce que LayGo change sur ton trajet',
    caps: ['Vol classique : escale courte, tu restes à la porte', 'LayGo trouve la meilleure escale, dans une vraie ville et souvent moins chère', 'LayGo planifie ta balade, calée sur ton horloge', 'Retour avec de la marge, même destination finale', 'Tout ton voyage planifié : même arrivée, une ville en plus, moins cher'],
    lab: { dep: 'Départ', dest: 'Destination', hub: 'Escale classique', city: 'Ville d’escale', cafe: 'Café', museum: 'Musée', park: 'Parc', station: 'Gare', wo: 'Sans', wi: 'LayGo', rDest: 'Destination', rCity: 'Ville visitée', rTown: 'Temps en ville', rGate: 'Attente à la porte', rPrice: 'Billet' },
    atGate: 'à la porte', inTown: 'en ville', yes: 'atteinte', replay: 'Rejouer',
    hc: (M, H) => [[`Vol classique · ${M(780)}`, `Escale courte : ${H(160)} d’attente à la porte, tu ne vois rien.`], [`LayGo trouve la meilleure escale · ${M(640)}`, 'Même destination, une longue escale dans une vraie ville, souvent moins chère.'], [`LayGo planifie tes ${H(480)} en ville`, 'Une balade prête : café, musée, parc, calée sur ton vol.'], [`De retour ${H(90)} avant l’embarquement`, 'Frontière et transport déjà comptés, puis tu repars.'], ['Tout ton voyage, planifié', `Vols, ville d’escale et balade : même arrivée, une ville en plus, ${M(140)} de moins.`]],
    win: m => `Même destination, une ville en plus, ${m} de moins`,
    note: 'Exemple illustratif : prix et durées varient selon le trajet.'
  },
  en: {
    title: 'What LayGo changes on your trip',
    caps: ['Classic flight: short layover, you sit at the gate', 'LayGo finds the best layover, in a real city and often cheaper', 'LayGo plans your walk, timed to your clock', 'Back with time to spare, same final destination', 'Your whole trip planned: same arrival, one more city, lower price'],
    lab: { dep: 'Departure', dest: 'Destination', hub: 'Classic layover', city: 'Layover city', cafe: 'Café', museum: 'Museum', park: 'Park', station: 'Station', wo: 'Without', wi: 'LayGo', rDest: 'Destination', rCity: 'City visited', rTown: 'Time in town', rGate: 'Waiting at the gate', rPrice: 'Ticket' },
    atGate: 'at the gate', inTown: 'in the city', yes: 'reached', replay: 'Replay',
    hc: (M, H) => [[`Classic flight · ${M(780)}`, `Short layover: ${H(160)} waiting at the gate, you see nothing.`], [`LayGo finds the best layover · ${M(640)}`, 'Same destination, a long stop in a real city, often cheaper.'], [`LayGo plans your ${H(480)} in the city`, 'A ready walk: café, museum, park, timed to your flight.'], [`Back ${H(90)} before boarding`, 'Border and transport already counted, then you fly on.'], ['Your whole trip, planned', `Flights, layover city and walk: same arrival, one more city, ${M(140)} less.`]],
    win: m => `Same destination, one more city, ${m} less`,
    note: 'Illustrative example: prices and times vary by route.'
  }
};
let ST_CUR = 'EUR';
const stMoney = n => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: ST_CUR, maximumFractionDigits: 0 }).format(n);
const stH = m => m < 1 ? (lang === 'en' ? '0h' : '0 h') : hm(m);
function storyText() {
  const s = ST[lang];
  ['#story', '#hmap'].forEach(sel => { const b = $(sel); if (b) b.querySelectorAll('[data-sl]').forEach(el => { el.textContent = s.lab[el.dataset.sl]; }); });
  const box = $('#story');
  if (box) {
    box.querySelector('.sty-t').textContent = s.title;
    box.querySelectorAll('.sty-caps li').forEach((li, i) => { li.querySelector('span').textContent = s.caps[i]; });
    box.querySelector('.sty-re').textContent = s.replay;
    box.querySelector('.sty-note').textContent = s.note;
    box.querySelector('.sc-win').textContent = s.win(stMoney(140));
  }
  [box, $('#hmap')].forEach(b => { if (b && b._redraw) b._redraw(); });
}
/* One engine, two stages: the How it works story and the hero background. Elements are found by data-s inside each stage. */
function storyMount(box, cfg) {
  if (!box) return;
  const svg = box.querySelector('svg'), q = k => box.querySelector(`[data-s="${k}"]`), op = (el, v) => { if (el) el.style.opacity = v; };
  const mk1 = q('mk1'), mk2 = q('mk2'), r1 = q('r1'), r2 = q('r2'), walk = q('walk');
  const pg = q('pg'), pi = q('pi'), gate = q('gate'), tagWo = q('tagWo'), tagWi = q('tagWi'), burst = q('burst'), townT = q('townT');
  const inC = q('inC'), inBg = q('inBg'), inRing = q('inRing'), inset = q('inset'), walker = q('walker');
  const stops = [...box.querySelectorAll('.s-stop')], caps = [...box.querySelectorAll('.sty-caps li')];
  const V = {}; box.querySelectorAll('[data-v]').forEach(el => { V[el.dataset.v] = el; });
  const T = { g1: [900, 3000], gw: [3000, 4600], g2: [4600, 6400], i1: [7000, 9200], io: [9200, 9800], w: [9800, 14000], ic: [14000, 14500], i2: [14500, 16600], res: [16600, 20500] }, END = 21500;
  const CAP = [0, 7000, 9200, 14500, 16600];
  const WO = { price: 780, gate: 160 }, WI = { price: 640, town: 480, gate: 90 };
  let R = cfg.R[0];
  const cl = f => Math.max(0, Math.min(1, f));
  const ease = f => f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
  const fr = (k, e) => cl((e - T[k][0]) / (T[k][1] - T[k][0]));
  const len = p => p._L || (p._L = p.getTotalLength());
  const at = (p, f) => { const L = len(p), a = p.getPointAtLength(L * f), b = p.getPointAtLength(Math.min(L, L * f + 1)), c = f >= 1 ? p.getPointAtLength(L - 1) : a; return { x: a.x, y: a.y, r: f >= 1 ? Math.atan2(a.y - c.y, a.x - c.x) * 180 / Math.PI : Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
  const put = (el, g, s = 1) => { if (el) el.setAttribute('transform', `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.r.toFixed(1)}) scale(${s})`); };
  const trail = (p, f) => { if (!p) return; const L = len(p); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = (L * (1 - f)).toFixed(1); };
  const stopF = walk ? stops.map(g => { const m = g.transform.baseVal.consolidate().matrix, L = len(walk); let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const p = walk.getPointAtLength(L * i / 200), d = (p.x - m.e) ** 2 + (p.y - m.f) ** 2; if (d < bd) { bd = d; best = i / 200; } } return best; }) : [];
  const last = {};
  const setV = (k, v) => { const el = V[k]; if (!el || last[k] === v) return; el.textContent = v; if (v && last[k] === '') { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } last[k] = v; };
  let lastE = 0, step = -1;
  function frame(e) {
    lastE = e;
    const s = ST[lang];
    if (cfg.vb) { const ph = svg.clientWidth < 600, vb = ph ? cfg.vb[1] : cfg.vb[0]; if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb); R = ph ? cfg.R[1] : cfg.R[0]; }
    if (cfg.fit) { const w = svg.clientWidth, h = svg.clientHeight, par = w < 600 || !h || w / h < 1.55 ? 'xMidYMid meet' : 'xMidYMid slice'; if (svg.getAttribute('preserveAspectRatio') !== par) svg.setAttribute('preserveAspectRatio', par); }
    const gA = ease(fr('g1', e)), gW = fr('gw', e), gB = ease(fr('g2', e));
    trail(mk1, gA); trail(mk2, gB);
    if (e < T.g1[0] || e >= T.g2[1] + 300) op(pg, 0);
    else { op(pg, 1); put(pg, e < T.gw[1] ? (e < T.g1[1] ? at(mk1, gA) : { ...at(mk1, 1), r: 0 }) : at(mk2, gB), cfg.plane || .9); }
    if (tagWo) { op(tagWo, e >= T.g1[0] ? 1 : 0); tagWo.textContent = stMoney(WO.price); }
    if (gate) { op(gate, e >= T.gw[0] ? 1 : 0); gate.classList.toggle('on', e >= T.gw[0] && e < T.gw[1]); gate.textContent = `${hm(Math.max(1, gW * WO.gate))} ${s.atGate}`; }
    const iA = ease(fr('i1', e)), iB = ease(fr('i2', e));
    trail(r1, iA); trail(r2, iB);
    if (e < T.i1[0] || e >= T.i2[1] + 300) op(pi, 0);
    else { op(pi, e >= T.io[0] && e < T.ic[1] ? 0 : 1); put(pi, e < T.i2[0] ? at(r1, iA) : at(r2, iB), (cfg.plane || .9) * 1.25); }
    if (tagWi) { op(tagWi, e >= T.i1[0] ? 1 : 0); tagWi.textContent = stMoney(WI.price); }
    const r = e < T.io[0] || e >= T.ic[1] ? 0 : e < T.io[1] ? R * ease(fr('io', e)) : e < T.ic[0] ? R : R * (1 - ease(fr('ic', e)));
    [inC, inBg, inRing].forEach(c => { if (c) c.setAttribute('r', r.toFixed(1)); });
    if (inset) inset.style.display = r > .5 ? '' : 'none';
    const w = fr('w', e), walking = e >= T.w[0] && e < T.ic[0];
    if (townT) { op(townT, e >= T.io[0] ? 1 : 0); townT.textContent = `${stH(w * WI.town)} ${s.inTown}`; }
    if (r > .5 && walk && walker) { const g = at(walk, w); walker.setAttribute('cx', g.x.toFixed(1)); walker.setAttribute('cy', g.y.toFixed(1)); op(walker, walking ? 1 : 0); }
    stops.forEach((g, i) => g.classList.toggle('lit', e >= T.w[0] && w >= stopF[i] - .02));
    const pulse = [T.g2[1], T.i2[1]].map(t => (e - t) / 700).find(k => k >= 0 && k < 1);
    if (burst) { if (pulse !== undefined) { burst.setAttribute('r', (10 + 34 * pulse).toFixed(1)); op(burst, 1 - pulse); } else op(burst, 0); }
    setV('price0', e >= T.g1[0] ? stMoney(WO.price) : '');
    setV('gate0', e >= T.gw[0] ? hm(Math.max(1, gW * WO.gate)) : '');
    const woDone = e >= T.g2[1];
    setV('dest0', woDone ? '✓' : ''); setV('city0', woDone ? '0' : ''); setV('town0', woDone ? stH(0) : '');
    setV('price1', e >= T.i1[0] ? stMoney(WI.price) : '');
    setV('city1', e >= T.w[0] ? '1' : '');
    setV('town1', e >= T.w[0] ? stH(w * WI.town) : '');
    setV('gate1', e >= T.i2[0] ? hm(WI.gate) : '');
    setV('dest1', e >= T.i2[1] ? '✓' : '');
    box.classList.toggle('won', e >= T.res[0]);
    let st = 0; CAP.forEach((t, i) => { if (e >= t) st = i; });
    caps.forEach((li, i) => { li.classList.toggle('on', i === st); li.classList.toggle('done', i < st); });
    if (st !== step || cfg.force) { step = st; cfg.force = false; if (cfg.onStep) cfg.onStep(st, s); }
  }
  box._redraw = () => { Object.keys(last).forEach(k => delete last[k]); cfg.force = true; frame(lastE); };
  let t0 = 0, raf = 0;
  const loop = now => { if (!t0) t0 = now; frame((now - t0) % END); raf = requestAnimationFrame(loop); };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => { if (raf) return; if (reduced()) { frame(T.res[0] + 100); return; } t0 = 0; raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  cfg.force = true; frame(0);
  try { new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? start() : stop()), { threshold: .2 }).observe(box); } catch (e) { start(); }
  const re = box.querySelector('.sty-re'); if (re) re.addEventListener('click', () => { stop(); Object.keys(last).forEach(k => delete last[k]); start(); });
}
storyText();
const storyStatic = () => { const box = $('#story'); if (!box) return; const v = { dest0: '✓', city0: '0', town0: stH(0), gate0: hm(160), price0: stMoney(780), dest1: '✓', city1: '1', town1: hm(480), gate1: hm(90), price1: stMoney(640) }; box.querySelectorAll('[data-v]').forEach(el => { el.textContent = v[el.dataset.v] || ''; }); box.classList.add('won'); };
storyStatic(); { const b = $('#story'); if (b) b._redraw = storyStatic; }
/* Hero film: the value in four beats, a real layover city each loop; after a search it replays the person's own best result. */
let HERO = null;
/* before a search the film shows a real trip, London to Bangkok on 31 January 2027, as seen on 22 December 2026 */
/* the film plays the example of the page: London to Bangkok in pounds, Paris to Tokyo in euros (prices seen on 22 December 2026) */
const HEROS = { en: { code: 'PVG', town: 725, wi: 370, wo: 667, gate: 0, gap: 0, times: ['09:00', '11:30', '14:00', '17:00'], alts: ['DEL', 'PEK', 'DOH', 'AUH', 'IST', 'HEL'] },
  fr: { code: 'WAW', town: 640, wi: 648, wo: 1277, gate: 0, gap: 0, times: ['11:00', '13:00', '15:30', '18:00'], alts: ['PVG', 'PEK', 'DOH', 'AUH', 'IST', 'HEL'] } };
const HV = {
  fr: { i1: 'Choisis où tu voles', i2: 'et découvre ce que tu peux explorer entre les deux.', i2h: 'Voici ce que tu peux explorer entre les deux.', same: '✓ Ta journée est prête', scan: n => [n ? `LayGo compare ${n} villes sur ta route` : 'LayGo passe en revue chaque ville sur la route', 'De longues escales dans de vraies villes, comparées en temps, prix et lumière du jour.'],
    gate: h => `Escale classique · ${h} à la porte`, cnt: (h, c) => `${h} à ${c}`, less: m => `${m} de moins`, more: 'une ville en plus',
    chip: { coffee: ['☕', 'Café'], food: ['🍜', 'Spécialités'], art: ['🎨', 'Musée'], arch: ['🏛️', 'Vieille ville'], nature: ['🌳', 'Parc'], shop: ['🛍️', 'Marché'], views: ['🌆', 'Point de vue'], quirky: ['🎭', 'Insolite'] },
    gateD: 'Vol direct · rien à voir en route', more2: 'pour une ville en plus',
    caps: (c, t, H, M, v) => [[`Le trajet habituel · ${M(v.wo)}`, v.gate ? `${H(v.gate)} bloqué à la porte. Tu ne vois rien.` : 'Un vol direct : tu ne vois rien en route.'], [`LayGo trouve ${c}`, t], [`${hTxt(v.town)} à ${c}, planifiées pour toi`, 'Une balade prête, calée sur ton vol et sur tes goûts.'], v.save > 0 ? [`${M(v.save)} de moins, une ville en plus`, v.gap ? 'Une ville en plus, mais sans valise en soute.' : 'Tu arrives plus tard, avec une ville en plus.'] : [`Seulement ${M(-v.save)} de plus`, `Pour ${hTxt(v.town)} à ${c}, avec ta balade prête.`]] },
  en: { i1: 'Choose where you’re flying', i2: 'and find what you can explore in between.', i2h: 'Here’s what you can explore in between.', same: '✓ Your day is planned', scan: n => [n ? `LayGo compares ${n} cities on your way` : 'LayGo checks every city on the way', 'Long layovers in real cities, compared on time, price and daylight.'],
    gate: h => `Classic layover · ${h} at the gate`, cnt: (h, c) => `${h} in ${c}`, less: m => `${m} less`, more: 'one more city',
    chip: { coffee: ['☕', 'Coffee'], food: ['🍜', 'Local food'], art: ['🎨', 'Museum'], arch: ['🏛️', 'Old town'], nature: ['🌳', 'Park'], shop: ['🛍️', 'Market'], views: ['🌆', 'Viewpoint'], quirky: ['🎭', 'Hidden gem'] },
    gateD: 'Direct flight · nothing to see on the way', more2: 'for one more city',
    caps: (c, t, H, M, v) => [[`The usual way · ${M(v.wo)}`, v.gate ? `${H(v.gate)} stuck at the gate. You see nothing.` : 'A direct flight: you see nothing on the way.'], [`LayGo finds ${c}`, t], [`${hTxt(v.town)} in ${c}, planned for you`, 'A ready walk, timed to your flight and to what you like.'], v.save > 0 ? [`${M(v.save)} less, one more city`, v.gap ? 'One more city, but no checked bag.' : 'You arrive later, with one more city behind you.'] : [`Only ${M(-v.save)} more`, `For ${hTxt(v.town)} in ${c}, with your walk ready.`]] }
};
(() => {
  const box = $('#hmap'), svg = box && box.querySelector('svg.hv'); if (!svg) return;
  const E = {}; svg.querySelectorAll('[data-h]').forEach(el => { E[el.dataset.h] = el; });
  const op = (el, v) => { if (el) el.style.opacity = v; };
  const cl = f => Math.max(0, Math.min(1, f)), ease = f => f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2, back = f => { const c = 1.7; return 1 + (c + 1) * (f - 1) ** 3 + c * (f - 1) ** 2; };
  const len = p => p._L || (p._L = p.getTotalLength());
  const at = (p, f) => { const L = len(p), a = p.getPointAtLength(L * f), b = p.getPointAtLength(Math.min(L, L * f + 1)), c = p.getPointAtLength(Math.max(0, L * f - 1)); const r = f >= 1 ? Math.atan2(a.y - c.y, a.x - c.x) : Math.atan2(b.y - a.y, b.x - a.x); return { x: a.x, y: a.y, r: r * 180 / Math.PI }; };
  const put = (el, g, sc) => el.setAttribute('transform', `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.r.toFixed(1)}) scale(${sc})`);
  const trail = (p, f) => { const L = len(p); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = (L * (1 - f)).toFixed(1); };
  const O = 2600;
  const T = { intro: [0, O], g1: [O + 500, O + 1900], gw: [O + 1900, O + 3000], g2: [O + 3000, O + 3900], l1: [O + 4200, O + 5300], win: [O + 5100, O + 5800], cnt: [O + 8200, O + 11600], l2: [O + 11800, O + 12700], fin: [O + 12900, O + 13600], out: [O + 15700, O + 16400] }, END = O + 16400;
  const LOT0 = O + 5450, DUR = [80, 90, 100, 115, 135, 160, 195, 240, 300], LAND = LOT0 + DUR.reduce((a, b) => a + b, 0);
  const CAP = [0, O, O + 4200, LAND, O + 8200, O + 12900], NUM = [0, 1, 2, 2, 3, 4], CHIP = [O + 8600, O + 9300, O + 10000, O + 10700], TIMES = ['09:30', '11:00', '13:00', '15:00'];
  const POOL = ['IST', 'HEL', 'LIS', 'ZRH', 'CPH', 'DOH', 'SIN', 'MUC', 'VIE', 'FCO', 'DXB', 'ICN', 'BCN', 'MAD', 'ARN', 'PRG', 'BUD', 'AMS', 'KEF', 'ATH'];
  const fr = (k, e) => cl((e - T[k][0]) / (T[k][1] - T[k][0]));
  let HUBS = ['AMS', 'IST', 'HEL', 'LIS', 'ZRH', 'CPH'];
  let hi = 0, H = null, step = -1, lastE = 0;
  const cityOf = v => String(v || '').replace(/\s*\([^)]*\)\s*$|,.*$/, '').trim();
  const chipW = (g, txt, anchor) => { const t = g.querySelector('text'), r = g.querySelector('rect'); t.textContent = txt; let w = 0; try { w = t.getComputedTextLength(); } catch (e) { } if (!w) w = txt.length * 13; w += 40; r.setAttribute('width', w.toFixed(0)); r.setAttribute('x', anchor === 'end' ? (-w).toFixed(0) : 0); t.setAttribute('x', (anchor === 'end' ? -w / 2 : w / 2).toFixed(0)); };
  let V = { wo: 780, wi: 640, town: 480, gate: 160, save: 140 }, TM = TIMES, LOT = [], lotI = -1;
  /* the square crop of a city photo, sharp enough for the close-up */
  const bigOf = ph => ph ? ph.u.replace(/\/500px-/, '/1000px-') : '';
  /* phones: the circle is small, so the 500 px photo is enough, and six cities are plenty for the quick shuffle */
  const small = innerWidth <= 760, circ = ph => small ? (ph ? ph.u : '') : bigOf(ph);
  const nameOf = h => lang === 'en' ? h.cityEN : (h.city || h.cityEN);
  function dress() {
    const s = HV[lang], X = HERO || HEROS[lang], code = X.code; ST_CUR = X.cur || (lang === 'fr' ? 'EUR' : 'GBP'); H = Escale.get(code);
    V = { wo: X.wo, wi: X.wi, town: X.town, gate: X.gate, save: X.wo - X.wi, gap: X.gap };
    TM = X.times || TIMES;
    const city = lang === 'en' ? H.cityEN : (H.city || H.cityEN), ph = PHOTOS[H.cityEN];
    E.img.setAttribute('href', circ(ph)); { const m = document.getElementById('hmap'); if (m) m.style.cssText = cityCss(H.c); }
    E.city.textContent = city;
    /* the lottery: the other cities on this person's route, or a mix of hubs before a search */
    let alts = (X.alts || []).filter(c => c !== code);
    if (alts.length < 5) { const pool = POOL.filter(c => c !== code && !alts.includes(c)); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } alts = alts.concat(pool); }
    LOT = alts.slice(0, small ? 6 : DUR.length).map(c => Escale.get(c)).filter(h => h && PHOTOS[h.cityEN]).map(h => ({ name: nameOf(h), u: PHOTOS[h.cityEN].u }));
    LOT.forEach(x => { const im = new Image(); im.src = x.u; }); lotI = -1;
    const fromN = cityOf($('#from') && $('#from').value), toN = cityOf($('#to') && $('#to').value);
    E.i1.textContent = fromN && toN ? `${fromN} → ${toN}` : s.i1;
    const i2 = HERO || (fromN && toN) ? s.i2h : s.i2;
    if (innerWidth <= 760) { const w = i2.split(' '), m = Math.ceil(w.length / 2); E.i2.innerHTML = `<tspan x="800" dy="0">${esc(w.slice(0, m).join(' '))}</tspan><tspan x="800" dy="44">${esc(w.slice(m).join(' '))}</tspan>`; }
    else E.i2.textContent = i2;
    E.from.textContent = cityOf($('#from') && $('#from').value) || cn(A(lang === 'fr' ? 'CDG' : 'LHR'));
    E.to.textContent = cityOf($('#to') && $('#to').value) || cn(A(lang === 'fr' ? 'HND' : 'BKK'));
    E.pWo.textContent = stMoney(V.wo); E.pWi.textContent = stMoney(V.wi);
    E.finA.textContent = (V.save > 0 ? '−' : '+') + stMoney(Math.abs(V.save)); E.finB.textContent = V.save > 0 ? s.more : s.more2;
    const lk = (typeof liked === 'function' ? liked() : []).filter(k => s.chip[k]);
    const keys = [...lk, ...['coffee', 'art', 'food', 'nature'].filter(k => !lk.includes(k))].slice(0, 4);
    const setChips = names => ['c0', 'c1', 'c2', 'c3'].forEach((k, i) => { const c = s.chip[keys[i]]; chipW(E[k], `${c[0]} ${TM[i]} ${(names && names[i]) || c[1]}`, E[k].dataset.a); });
    setChips(null);
    /* real places from the city guide, when it answers in time */
    const my = hi;
    setTimeout(() => {
      if (typeof guideLoad !== 'function') return;
      guideLoad(code).then(d => {
        if (!d || d === 'err' || my !== hi || lastE > CHIP[0] - 200) return;
        const used = new Set(), short = n => n.length > 19 ? n.slice(0, 18).replace(/\s+\S*$/, '') + '…' : n;
        const pool = d.sights.filter(x => x.km == null || x.km <= 9);
        const names = keys.map(k => { if (!GCAT[k]) return null; const x = pool.find(y => !used.has(y.n) && GCAT[k].test(y.n)); if (!x) return null; used.add(x.n); return short(x.n); });
        setChips(names);
      });
      
    }, 0);
    const cp = s.caps(city, lang === 'en' ? H.stEN : H.st, hm, stMoney, V);
    box._caps = [null, cp[0], s.scan((X.alts || []).length + 1), cp[1], cp[2], cp[3]];
    step = -1;
  }
  const CAM = { d: [[0, 0, 1600, 440], [420, 28, 760, 334]], p: [[120, 0, 1360, 440], [330, 20, 940, 420]] };
  let Z = 0;
  const camera = e => {
    const z = ease(cl((e - (LAND - 300)) / 1100)) * (1 - ease(cl((e - (T.fin[0] - 200)) / 1000))); Z = z;
    let [a, b] = CAM[innerWidth <= 760 ? 'p' : 'd'];
    if (innerWidth > 760) { const bw = svg.clientWidth || 1, bh = svg.clientHeight || 1, Wt = Math.min(1600, 334 * bw / bh); b = [800 - Wt / 2, 23, Wt, 334]; }
    const v = a.map((x, i) => (x + (b[i] - x) * z).toFixed(1)).join(' ');
    if (svg.getAttribute('viewBox') !== v) svg.setAttribute('viewBox', v);
  };
  function frame(e) {
    lastE = e; const s = HV[lang]; camera(e);
    op(E.all, e < T.out[0] ? Math.min(1, e / 350) : 1 - fr('out', e));
    /* opening card */
    const a1 = ease(cl((e - 250) / 500)) * (1 - cl((e - (O - 450)) / 400)), a2 = ease(cl((e - 650) / 500)) * (1 - cl((e - (O - 400)) / 400));
    op(E.i1, a1); op(E.i2, a2);
    E.i1.setAttribute('transform', `translate(0 ${((1 - ease(cl((e - 250) / 500))) * 14).toFixed(1)})`);
    E.i2.setAttribute('transform', `translate(0 ${((1 - ease(cl((e - 650) / 500))) * 14).toFixed(1)})`);
    [E.ra, E.rb].forEach((c, i) => { const k = ((e + i * 450) % 1300) / 1300, on = e < O - 200; c.setAttribute('r', (12 + 30 * k).toFixed(1)); op(c, on ? (1 - k) * .7 : 0); });
    op(E.usual, cl((e - T.g1[0] + 500) / 500));
    op(E.lands, .55 + .45 * cl((e - T.g1[0] + 500) / 600));
    /* beat 1: the usual way */
    const g1 = ease(fr('g1', e)), g2 = ease(fr('g2', e)), gw = fr('gw', e);
    const gp = V.gate > 0 ? (e < T.gw[0] ? .5 * g1 : e < T.gw[1] ? .5 : .5 + .5 * g2) : (e < T.gw[0] ? .5 * g1 : e < T.gw[1] ? .5 + .2 * fr('gw', e) : .7 + .3 * g2);
    if (e >= T.g1[0] && e < T.g2[1] + 200) { op(E.pg, 1); const g = at(E.usual, Math.min(gp, 1)); if (V.gate > 0 && e >= T.gw[0] && e < T.gw[1]) g.r = 0; put(E.pg, g, 1.25); } else op(E.pg, 0);
    op(E.pWo, e >= T.g1[0] ? 1 : 0);
    const waits = V.gate > 0;
    op(E.gate, waits ? cl((e - T.g1[0] + 300) / 400) : 0);
    E.gate.setAttribute('r', (10 + (waits && e >= T.gw[0] && e < T.gw[1] ? 4 * Math.sin(e / 160) ** 2 : 0)).toFixed(1));
    op(E.gateT, e >= T.gw[0] ? 1 : 0); E.gateT.textContent = waits ? s.gate(hm(Math.max(1, Math.round(gw * V.gate)))) : s.gateD;
    /* beat 2: LayGo finds a city */
    const l1 = ease(fr('l1', e)), l2 = ease(fr('l2', e));
    trail(E.l1, l1); trail(E.l2, l2);
    if (e >= T.l1[0] && e < T.l1[1]) { op(E.pi, 1); put(E.pi, at(E.l1, l1), 1.5); }
    else if (e >= T.l2[0] && e < T.l2[1] + 200) { op(E.pi, 1); put(E.pi, at(E.l2, l2), 1.5); } else op(E.pi, 0);
    op(E.pWi, e >= LAND ? cl((e - LAND) / 300) : 0);
    let tick = 0; if (e >= LOT0 && e < LAND) { let acc = LOT0; for (let i = 0; i < DUR.length; i++) { if (e < acc + DUR[i]) { tick = 1 - (e - acc) / DUR[i]; break; } acc += DUR[i]; } }
    const R = 140 * back(fr('win', e)) + 5 * tick * tick;
    [E.clip, E.ringbg, E.ring].forEach(c => c.setAttribute('r', Math.max(0, R).toFixed(1)));
    op(E.city, cl((e - T.win[0] - 350) / 250) * (1 - cl((e - T.fin[0]) / 300)));
    let li = -1; if (e >= LOT0 && e < LAND && LOT.length) { let acc = LOT0; for (let i = 0; i < DUR.length; i++) { acc += DUR[i]; if (e < acc) { li = i % LOT.length; break; } } }
    if (li !== lotI) { lotI = li; const x = li >= 0 ? LOT[li] : null; E.img.setAttribute('href', x ? x.u : circ(PHOTOS[H.cityEN])); E.city.textContent = x ? x.name : nameOf(H); }
    const spin = e >= LOT0 && e < LAND ? 1 - (e - LOT0) / (LAND - LOT0) : 0;
    E.blur.setAttribute('stdDeviation', `0 ${(spin * 7).toFixed(2)}`);
    E.img.setAttribute('y', (60 - (li >= 0 ? 18 * spin * (1 - cl(((e - LOT0) % 120) / 120)) : 0)).toFixed(1));
    const pop = cl((e - LAND) / 650);
    E.pop.setAttribute('r', (140 + 46 * ease(pop)).toFixed(1)); op(E.pop, e >= LAND ? (1 - pop) * .9 : 0);
    E.ring.style.strokeWidth = (5 + (e >= LAND ? 5 * (1 - pop) : 0)).toFixed(2);
    /* beat 3: planned for you */
    const showCnt = e >= T.cnt[0];
    op(E.cnt, showCnt ? cl((e - T.cnt[0]) / 300) : 0);
    if (showCnt) { const t = E.cnt.querySelector('text'), r = E.cnt.querySelector('rect'), m = Math.round(V.town / 5) * 5;   /* the real value from the start: a running count showed nonsense such as 5 min in Amsterdam */
      const txt = s.cnt(hTxt(m), lang === 'en' ? H.cityEN : (H.city || H.cityEN)); if (t.textContent !== txt) { t.textContent = txt; let w = 0; try { w = t.getComputedTextLength(); } catch (x) { } w = (w || txt.length * 13) + 44; r.setAttribute('width', w.toFixed(0)); r.setAttribute('x', (-w / 2).toFixed(0)); } }
    ['c0', 'c1', 'c2', 'c3'].forEach((k, i) => { const g = E[k], f = cl((e - CHIP[i]) / 380), sc = f ? back(f) : 0; g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${Math.max(0, sc).toFixed(3)})`); op(g, f ? 1 : 0); });
    /* beat 4: cheaper, one more city */
    const fin = ease(fr('fin', e));
    op(E.fin, fin); op(E.dim, fin * .45);
    E.same.textContent = s.same; op(E.same, fin);
    const bump = 1 + .18 * Math.sin(Math.PI * cl((e - T.fin[0]) / 700));
    E.pWi.setAttribute('transform', `translate(300 206) scale(${bump.toFixed(3)}) translate(-300 -206)`);
    op(E.strike, fin); E.strike.setAttribute('x2', (458 + 94 * fin).toFixed(1));
    /* the close-up hides the usual route, the ending brings it back */
    [E.usual, E.gate, E.gateT, E.pWo].forEach(el => { const o = parseFloat(el.style.opacity || '1'); op(el, (isNaN(o) ? 1 : o) * (1 - Z)); });
    const pulse = [T.g2[1], T.l2[1]].map(t => (e - t) / 700).find(k => k >= 0 && k < 1);
    if (pulse !== undefined) { E.burst.setAttribute('r', (12 + 34 * pulse).toFixed(1)); op(E.burst, 1 - pulse); } else op(E.burst, 0);
    let st = 0; CAP.forEach((t, i) => { if (e >= t) st = i; });
    if (st !== step) { step = st; const c = $('#hcap .hcx'), h = box._caps[st]; if (c) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } if (c) c.innerHTML = h ? `<span class="ht">${HERO ? '' : `<i class="hex">${lang === 'en' ? 'Example' : 'Exemple'}</i>`}<b>${NUM[st]}/4</b>${esc(h[0])}</span><span class="hd">${esc(h[1])}</span>` : '<span class="ht">&nbsp;</span>'; }
  }
  box._redraw = () => { pkEnd(false); dress(); frame(lastE); if (box._pLab) box._pLab(); };
  box._route = hs => { const ok = hs.filter(c => Escale.get(c) && PHOTOS[Escale.get(c).cityEN]); HUBS = ok.length ? ok : ['AMS', 'IST', 'HEL', 'LIS', 'ZRH', 'CPH']; if (!HERO) { hi = 0; if (raf) { loopN = 0; t0 = performance.now(); } dress(); if (!raf) frame(0); } };
  box._replay = () => { pkEnd(false); dress(); if (raf) { t0 = performance.now() - loopN * END; } else frame(0); };
  let t0 = 0, raf = 0, loopN = -1;
  const loop = now => { if (!t0) t0 = now; const el = Math.max(0, now - t0), n = Math.floor(el / END); if (n !== loopN) { loopN = n; hi = n; dress(); } frame(el % END); raf = requestAnimationFrame(loop); };
  /* a click on the city in the circle shows another sight: the film waits, then goes on by itself */
  let pk = null, pkT = 0;
  const pkName = (n, sub) => { E.city.textContent = n; E.city.style.fontSize = ''; let w = 0; try { w = E.city.getComputedTextLength(); } catch (e) { } if (w > 236) E.city.style.fontSize = Math.max(19, 44 * 236 / w).toFixed(1) + 'px'; E.more.textContent = sub || ''; };
  const pkEnd = go => { clearTimeout(pkT); if (!pk) return; pk = null; lotI = -2; pkName(nameOf(H)); if (go && !paused && vis) { t0 = performance.now() - lastE - loopN * END; if (!raf && !reduced()) raf = requestAnimationFrame(loop); } if (!raf) frame(lastE); };
  const inCity = () => lastE >= LAND && lastE < T.fin[0] - 100;
  E.hit.addEventListener('click', async () => {
    if (!inCity() || (pk && pk.ld)) return; const code = H.c; if (!pk) { stop(); pk = { i: 0 }; } clearTimeout(pkT); pk.ld = true; const me = pk;
    const ph = PHOTOS[H.cityEN], all = [{ n: nameOf(H), u: bigOf(ph) }, ...sgList(await guideLoad(code)).map(s => ({ n: s.n, u: gim(s.img), u2: s.img }))]; let ok = false, i = me.i;
    for (let n = 0; n < all.length && !ok; n++) { i = (i + 1) % all.length; ok = await sgImg(all[i].u); if (!ok && all[i].u2) { all[i].u = all[i].u2; ok = await sgImg(all[i].u); } }
    if (pk !== me) return; me.ld = false; if (ok && all.length > 1) { me.i = i; E.img.setAttribute('href', all[i].u); pkName(all[i].n, `${i + 1}/${all.length} ›`); }
    pkT = setTimeout(() => pkEnd(true), 6000);
  });
  E.hit.addEventListener('pointermove', () => { const y = inCity(); E.hit.style.cursor = y ? 'pointer' : ''; if (pk) return; E.more.textContent = y ? SGT[lang].tip + ' ›' : ''; if (y) guideLoad(H.c); });
  E.hit.addEventListener('pointerleave', () => { if (!pk) E.more.textContent = ''; });
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => { if (raf || pk) return; if (reduced()) { dress(); frame(O + 13900); return; } t0 = 0; loopN = -1; raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  let paused = false, pausedAt = 0, vis = false;
  const pb = $('#hvPause');
  const pLab = () => { if (!pb) return; const en = lang === 'en'; pb.setAttribute('aria-label', paused ? (en ? 'Play the animation' : 'Lancer l’animation') : (en ? 'Pause the animation' : 'Mettre l’animation en pause')); pb.classList.toggle('on', paused); };
  if (pb) pb.addEventListener('click', () => { pkEnd(false); paused = !paused; if (paused) { pausedAt = lastE; stop(); } else if (vis) { t0 = performance.now() - pausedAt - loopN * END; raf = requestAnimationFrame(loop); } pLab(); });
  box._pLab = pLab;
  const phone = () => innerWidth <= 760;
  const home = $('.herov'), next = $('#down');   /* its place on wide screens; on phones body.html has already moved it */
  const vb = () => {
    camera(lastE);
    if (box.closest('#howDlg')) return;
    const pitch = $('.herov .pitch');
    if (phone() && pitch && box.previousElementSibling !== pitch) pitch.after(box);
    else if (!phone() && box.parentNode !== home) home.insertBefore(box, next);
  };
  vb(); addEventListener('resize', vb);
  dress(); frame(0);
  try { new IntersectionObserver(es => es.forEach(x => { vis = x.isIntersecting; if (vis && !paused) start(); else stop(); }), { threshold: .15 }).observe(box); } catch (e) { start(); }
  pLab();
})();

(() => {
  const hero = $('.herov'), hm = $('#hmap'); if (!hero || !hm) return;
  const vis = el => el && el.offsetParent !== null && getComputedStyle(el).display !== 'none';
  const fit = () => {
    const svg = hm.querySelector('svg'); if (!svg) return;
    if (innerWidth <= 760) { hero.style.removeProperty('--mt'); hero.style.removeProperty('--mb'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); return; }
    const hr = hero.getBoundingClientRect();
    let top = 0; for (const s of ['.herov .hero', '.herov .pitch']) { const e = $(s); if (vis(e)) top = Math.max(top, e.getBoundingClientRect().bottom - hr.top); }
    const cap = $('#hcap'), st = $('.herov .stage');
    const lowEl = vis(cap) && cap.textContent ? cap : st;
    const bot = hr.bottom - lowEl.getBoundingClientRect().top;
    hero.style.setProperty('--mt', Math.max(0, top - 6) + 'px');
    hero.style.setProperty('--mb', Math.max(0, bot - 6) + 'px');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(fit));
  [hero, $('.herov .hero'), $('.herov .pitch'), $('.herov .stage'), $('#hcap')].forEach(e => e && ro.observe(e));
  new MutationObserver(() => { fit(); setTimeout(fit, 700); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', fit); fit(); setTimeout(fit, 400);
})();
