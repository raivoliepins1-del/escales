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
const stMoney = n => lang === 'en' ? `€${n}` : `${n} €`;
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
storyMount($('#story'), { R: [125, 150], vb: ['0 0 1000 520', '30 0 940 490'] });
storyMount($('#hmap'), { R: [150, 150], vb: ['0 300 1600 600', '330 300 940 560'], plane: 1.5, onStep: (st, s) => { const c = $('#hcap'); if (c) { const h = s.hc(stMoney, hm)[st]; c.innerHTML = `<span class="ht"><b>${st + 1}/5</b>${esc(h[0])}</span><span class="hd">${esc(h[1])}</span>`; } } });

(() => {
  const hero = $('.herov'), hm = $('#hmap'); if (!hero || !hm) return;
  const vis = el => el && el.offsetParent !== null && getComputedStyle(el).display !== 'none';
  const fit = () => {
    const svg = hm.querySelector('svg'); if (!svg) return;
    if (innerWidth <= 760) { hero.style.removeProperty('--mt'); hero.style.removeProperty('--mb'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return; }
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
