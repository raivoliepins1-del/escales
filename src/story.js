/* LayGo story: one general, illustrated map animation for How it works. Inserted into app.js scope by build.py */
const ST = {
  fr: {
    title: 'Ce que LayGo change sur ton trajet',
    caps: ['Vol classique : escale courte, tu restes à la porte', 'LayGo trouve une escale longue dans une vraie ville, souvent moins chère', 'Tu sors explorer, la balade suit ton horloge', 'Retour avec de la marge, même destination finale', 'Résultat : même arrivée, une ville en plus, moins cher'],
    lab: { dep: 'Départ', dest: 'Destination', hub: 'Escale classique', city: 'Ville d’escale', cafe: 'Café', museum: 'Musée', park: 'Parc', station: 'Gare', wo: 'Sans', wi: 'LayGo', rDest: 'Destination', rCity: 'Ville visitée', rTown: 'Temps en ville', rGate: 'Attente à la porte', rPrice: 'Billet' },
    atGate: 'à la porte', yes: 'atteinte', replay: 'Rejouer',
    win: m => `Même destination, une ville en plus, ${m} de moins`,
    note: 'Exemple illustratif : prix et durées varient selon le trajet.'
  },
  en: {
    title: 'What LayGo changes on your trip',
    caps: ['Classic flight: short layover, you sit at the gate', 'LayGo finds a long layover in a real city, often cheaper', 'You head out, the walk follows your clock', 'Back with time to spare, same final destination', 'Result: same arrival, one more city, lower price'],
    lab: { dep: 'Departure', dest: 'Destination', hub: 'Classic layover', city: 'Layover city', cafe: 'Café', museum: 'Museum', park: 'Park', station: 'Station', wo: 'Without', wi: 'LayGo', rDest: 'Destination', rCity: 'City visited', rTown: 'Time in town', rGate: 'Waiting at the gate', rPrice: 'Ticket' },
    atGate: 'at the gate', yes: 'reached', replay: 'Replay',
    win: m => `Same destination, one more city, ${m} less`,
    note: 'Illustrative example: prices and times vary by route.'
  }
};
const stMoney = n => lang === 'en' ? `€${n}` : `${n} €`;
const stH = m => m < 1 ? (lang === 'en' ? '0h' : '0 h') : hm(m);
function storyText() {
  const s = ST[lang], box = $('#story'); if (!box) return;
  box.querySelector('.sty-t').textContent = s.title;
  box.querySelectorAll('.sty-caps li').forEach((li, i) => { li.querySelector('span').textContent = s.caps[i]; });
  box.querySelectorAll('[data-sl]').forEach(el => { el.textContent = s.lab[el.dataset.sl]; });
  box.querySelector('.sty-re').textContent = s.replay;
  box.querySelector('.sty-note').textContent = s.note;
  box.querySelector('.sc-win').textContent = s.win(stMoney(140));
  if (box._redraw) box._redraw();
}
(() => {
  const box = $('#story'); if (!box) return;
  storyText();
  const svg = box.querySelector('svg'), q = s => svg.querySelector(s);
  const mk1 = q('#sMk1'), mk2 = q('#sMk2'), r1 = q('#sR1'), r2 = q('#sR2'), walk = q('#sWalk');
  const pg = q('#sPg'), pi = q('#sPi'), gate = q('#sGate'), tagWo = q('#sTagWo'), tagWi = q('#sTagWi'), burst = q('#sBurst');
  const inC = q('#sInC'), inBg = q('#sInBg'), inRing = q('#sInRing'), inset = q('#sInset'), walker = q('#sWalker');
  const stops = [...svg.querySelectorAll('.s-stop')], caps = [...box.querySelectorAll('.sty-caps li')];
  const V = {}; box.querySelectorAll('[data-v]').forEach(el => { V[el.dataset.v] = el; });
  // timeline in ms
  const T = { g1: [900, 3000], gw: [3000, 4600], g2: [4600, 6400], i1: [7000, 9200], io: [9200, 9800], w: [9800, 14000], ic: [14000, 14500], i2: [14500, 16600], res: [16600, 20500] }, END = 21500;
  const CAP = [0, 7000, 9200, 14500, 16600];
  const WO = { price: 780, gate: 160 }, WI = { price: 640, town: 480, gate: 90 };
  let R = 125;
  const cl = f => Math.max(0, Math.min(1, f));
  const ease = f => f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
  const fr = (k, e) => cl((e - T[k][0]) / (T[k][1] - T[k][0]));
  const len = p => p._L || (p._L = p.getTotalLength());
  const at = (p, f) => { const L = len(p), a = p.getPointAtLength(L * f), b = p.getPointAtLength(Math.min(L, L * f + 1)), c = f >= 1 ? p.getPointAtLength(L - 1) : a; return { x: a.x, y: a.y, r: f >= 1 ? Math.atan2(a.y - c.y, a.x - c.x) * 180 / Math.PI : Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
  const put = (el, g, s = 1) => el.setAttribute('transform', `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.r.toFixed(1)}) scale(${s})`);
  const trail = (p, f) => { const L = len(p); p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = (L * (1 - f)).toFixed(1); };
  const op = (el, v) => { el.style.opacity = v; };
  // where each stop sits along the walk
  const stopF = stops.map(g => { const m = g.transform.baseVal.consolidate().matrix, L = len(walk); let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const p = walk.getPointAtLength(L * i / 200), d = (p.x - m.e) ** 2 + (p.y - m.f) ** 2; if (d < bd) { bd = d; best = i / 200; } } return best; });
  const last = {};
  const setV = (k, v) => { if (last[k] === v) return; const el = V[k]; el.textContent = v; if (v && last[k] === '') { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } last[k] = v; };
  let lastE = 0;
  function frame(e) {
    lastE = e;
    const ph = svg.clientWidth < 600, vb = ph ? '30 0 940 490' : '0 0 1000 520';
    if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
    R = ph ? 150 : 125;
    const s = ST[lang];
    // classic route, drawn dashed in grey
    const gA = ease(fr('g1', e)), gW = fr('gw', e), gB = ease(fr('g2', e));
    trail(mk1, gA); trail(mk2, gB);
    if (e < T.g1[0] || e >= T.g2[1] + 300) op(pg, 0);
    else { op(pg, 1); put(pg, e < T.gw[1] ? (e < T.g1[1] ? at(mk1, gA) : { ...at(mk1, 1), r: 0 }) : at(mk2, gB), .9); }
    op(tagWo, e >= T.g1[0] ? 1 : 0); tagWo.textContent = stMoney(WO.price);
    op(gate, e >= T.gw[0] ? 1 : 0); gate.classList.toggle('on', e >= T.gw[0] && e < T.gw[1]);
    gate.textContent = `${hm(Math.max(1, gW * WO.gate))} ${s.atGate}`;
    // LayGo route through the city
    const iA = ease(fr('i1', e)), iB = ease(fr('i2', e));
    trail(r1, iA); trail(r2, iB);
    if (e < T.i1[0] || e >= T.i2[1] + 300) op(pi, 0);
    else { op(pi, e >= T.io[0] && e < T.ic[1] ? 0 : 1); put(pi, e < T.i2[0] ? at(r1, iA) : at(r2, iB), 1.15); }
    op(tagWi, e >= T.i1[0] ? 1 : 0); tagWi.textContent = stMoney(WI.price);
    // city zoom
    const r = e < T.io[0] || e >= T.ic[1] ? 0 : e < T.io[1] ? R * ease(fr('io', e)) : e < T.ic[0] ? R : R * (1 - ease(fr('ic', e)));
    [inC, inBg, inRing].forEach(c => c.setAttribute('r', r.toFixed(1)));
    inset.style.display = r > .5 ? '' : 'none';
    const w = fr('w', e), walking = e >= T.w[0] && e < T.ic[0];
    if (r > .5) { const g = at(walk, w); walker.setAttribute('cx', g.x.toFixed(1)); walker.setAttribute('cy', g.y.toFixed(1)); op(walker, walking ? 1 : 0); }
    stops.forEach((g, i) => g.classList.toggle('lit', e >= T.w[0] && w >= stopF[i] - .02));
    // arrival pulse at the destination
    const pulse = [T.g2[1], T.i2[1]].map(t => (e - t) / 700).find(k => k >= 0 && k < 1);
    if (pulse !== undefined) { burst.setAttribute('r', (10 + 34 * pulse).toFixed(1)); op(burst, 1 - pulse); } else op(burst, 0);
    // scoreboard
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
    let step = 0; CAP.forEach((t, i) => { if (e >= t) step = i; });
    caps.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); });
  }
  box._redraw = () => { Object.keys(last).forEach(k => delete last[k]); frame(lastE); };
  let t0 = 0, raf = 0;
  const loop = now => { if (!t0) t0 = now; frame((now - t0) % END); raf = requestAnimationFrame(loop); };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => { if (raf) return; if (reduced()) { frame(T.res[0] + 100); return; } t0 = 0; raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  frame(0);
  try { new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? start() : stop()), { threshold: .25 }).observe(box); } catch (e) { start(); }
  box.querySelector('.sty-re').addEventListener('click', () => { stop(); Object.keys(last).forEach(k => delete last[k]); start(); });
})();
