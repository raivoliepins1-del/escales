/* LayGo route map: origin → layover cities → destination, plus the popup. Inserted into app.js scope by build.py */
const RM = {
  fr: { n: ['', 'Un chemin', 'Deux chemins', 'Trois chemins', 'Quatre chemins', 'Cinq chemins'], to: d => `vers ${d}.`, q: 'Lequel passe par ta ville ?', inC: 'Arrive en ville', outC: 'Quitte le centre à', margin: 'Marge', border: 'Frontière', see: 'Voir cette escale', all: 'Toutes les escales', noTown: 'Reste à l’aéroport', mapAria: 'Carte des escales possibles' },
  en: { n: ['', 'One way', 'Two ways', 'Three ways', 'Four ways', 'Five ways'], to: d => `to ${d}.`, q: 'Which one goes through your city?', inC: 'In town at', outC: 'Leave the centre at', margin: 'Margin', border: 'Border', see: 'See this layover', all: 'All layovers', noTown: 'Stay at the airport', mapAria: 'Map of possible layovers' }
};
const RCOL = ['#4c6ef5', '#e8590c', '#2f9e44', '#ae3ec9', '#1098ad'];
const rVert = () => window.innerWidth < 700;
function routePicks(list) { const seen = new Set(), out = []; for (const it of list) { if (seen.has(it.hub)) continue; seen.add(it.hub); out.push(it); if (out.length === 5) break; } return out; }
function rGeo(n, vert) {
  const W = vert ? 400 : 1000, H = vert ? 440 : 520;
  const O = vert ? [W / 2, 48] : [110, H / 2], D = vert ? [W / 2, H - 48] : [W - 110, H / 2];
  const gap = vert ? Math.min(100, (W - 40) / n) : Math.min(110, (H - 60) / n);
  const pos = Array.from({ length: n }, (_, i) => vert ? [W / 2 + (i - (n - 1) / 2) * gap, H / 2] : [W / 2, H / 2 + (i - (n - 1) / 2) * gap]);
  return { W, H, O, D, pos };
}
function rPath(a, h, b, vert) {
  if (vert) return `M${a[0]},${a[1]} C${a[0]},${a[1] + (h[1] - a[1]) * .5} ${h[0]},${h[1] - (h[1] - a[1]) * .35} ${h[0]},${h[1]} C${h[0]},${h[1] + (b[1] - h[1]) * .35} ${b[0]},${b[1] - (b[1] - h[1]) * .5} ${b[0]},${b[1]}`;
  return `M${a[0]},${a[1]} C${a[0] + (h[0] - a[0]) * .5},${a[1]} ${h[0] - (h[0] - a[0]) * .35},${h[1]} ${h[0]},${h[1]} C${h[0] + (b[0] - h[0]) * .35},${h[1]} ${b[0] - (b[0] - h[0]) * .5},${b[1]} ${b[0]},${b[1]}`;
}
function rBar(r, it, dmin) {
  const x = RM[lang], H = A(it.hub), tz = H.tz, delta = dmin ? it.price - dmin : null, goes = it.city > 0;
  return `<div class="rb"><span>${x.inC}</span><b>${goes ? t(tz, it.s0) : '–'}</b></div>
   <div class="rb"><span>${x.outC}</span><b>${goes ? t(tz, it.s1) : '–'}</b></div>
   <div class="rb"><span>${x.margin}</span><b>${hm(it.buf)}</b></div>
   <div class="rb wide"><span>${x.border}</span><em>${esc(entryText(it, H, r.pass))}</em></div>
   <div class="rp"><strong>${eur(it.price)}</strong>${delta != null ? `<small class="${delta < 0 ? 'save' : ''}">${delta < 0 ? esc(L.cSaved(eur(-delta))) : esc(L.cExtra(eur(delta)))}</small>` : ''}</div>
   <button class="rgo" data-det="${r.items.indexOf(it)}">${x.see}</button>`;
}
function routeMap(r, list, dmin, anim) {
  const P = routePicks(list); if (!P.length) return '';
  const ids = P.map(it => r.items.indexOf(it));
  if (!ids.includes(state.rsel)) state.rsel = ids[0];
  const vert = rVert(), g = rGeo(P.length, vert), x = RM[lang], O = r.O, D = r.D;
  const pct = ([a, b]) => `left:${(a / g.W * 100).toFixed(3)}%;top:${(b / g.H * 100).toFixed(3)}%`;
  const l1 = P[0].legs[0];
  const nodes = P.map((it, i) => {
    const H = A(it.hub), ph = PHOTOS[H.cityEN];
    return `<button class="rnode${ids[i] === state.rsel ? ' sel' : ''}" data-rsel="${ids[i]}" style="${pct(g.pos[i])};--c:${RCOL[i]};--i:${i}" aria-pressed="${ids[i] === state.rsel}" aria-label="${esc(nb(`${cn(H)}, ${it.city > 0 ? hm(it.explore) + ' ' + L.cTown : x.noTown}`))}">
      <span class="rdot"${ph ? ` style="background-image:url('${esc(ph.u)}')"` : ''}>${ph ? '' : esc(H.c)}</span>
      <span class="rlab"><b>${esc(cn(H))}</b><small>${it.city > 0 ? (vert ? hm(it.explore) : `${hm(it.explore)} ${L.cTown}`) : x.noTown}</small></span></button>`;
  }).join('');
  const sel = r.items[state.rsel];
  return `<section class="rmap${anim ? ' anim' : ''}${vert ? ' vert' : ''}" aria-label="${esc(x.mapAria)}">
   <div class="rchips" role="group" aria-label="${esc(x.mapAria)}">${P.map((it, i) => { const H = A(it.hub), ph = PHOTOS[H.cityEN]; return `<button class="rchip${ids[i] === state.rsel ? ' sel' : ''}" data-rsel="${ids[i]}" style="--c:${RCOL[i]};--i:${i}" aria-pressed="${ids[i] === state.rsel}"><span class="rcd"${ph ? ` style="background-image:url('${esc(ph.u)}')"` : ''}>${ph ? '' : esc(H.c)}</span><span><b>${esc(cn(H))}</b><small>${it.city > 0 ? hm(it.explore) + ' ' + L.cTown : x.noTown}</small></span></button>`; }).join('')}</div>
   <div id="fmapPh"></div>
   <div class="rbar" aria-live="polite">${rBar(r, sel, dmin)}</div>
  </section>`;
}
/** Changes the highlighted route in place, so the sizes and colours animate instead of the page redrawing. */
function rSelect(id) {
  const r = last; if (!r || !r.items[id]) return;
  state.rsel = id;
  document.querySelectorAll('[data-rsel]').forEach(n => { const on = +n.dataset.rsel === id; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on); });
  document.querySelectorAll('.rpath').forEach(p => p.classList.toggle('sel', +p.dataset.rp === id));
  const dmin = r.direct.length ? Math.min(...r.direct.map(x => x.price)) : null, bar = document.querySelector('.rbar');
  if (FM && FM.m) FM.set(r.items[id]);
  if (bar) { bar.innerHTML = rBar(r, r.items[id], dmin); bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash'); }
}
let rWasVert = rVert();
addEventListener('resize', () => { const v = rVert(); if (v !== rWasVert) { rWasVert = v; if (trips.out && view === 'list') show(); } });

/* ---------- popup ---------- */
let mEnter = false, mFrom = null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function openDet(id, from) { mFrom = from || null; mEnter = true; state.det = id; render(); const x = document.querySelector('.modal .x'); if (x) x.focus({ preventScroll: true }); }
function closeDet() {
  const m = document.querySelector('.modal'); if (!m || m.classList.contains('leave')) return;
  const done = () => { state.det = null; render(); const f = mFrom && document.querySelector(`[data-det="${mFrom}"],[data-rsel="${mFrom}"]`); if (f) f.focus({ preventScroll: true }); };
  if (calm()) { done(); return; }
  m.classList.add('leave'); setTimeout(done, 200);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && state && state.det != null && view === 'list' && document.querySelector('.modal')) { const c = document.querySelector('.cal:not([hidden]),.sug:not([hidden])'); if (!c) closeDet(); } });

/* ---------- flight animation map under the route map ---------- */
const FX = {
  fr: { fly: c => `En vol vers ${c}`, stop: (c, h) => `Escale à ${c} · ${h} en ville`, air: c => `Escale à ${c} · à l’aéroport`, land: c => `Arrivée à ${c}`, aria: 'Animation du trajet en avion' },
  en: { fly: c => `Flying to ${c}`, stop: (c, h) => `Layover in ${c} · ${h} in town`, air: c => `Layover in ${c} · at the airport`, land: c => `Landing in ${c}`, aria: 'Animated flight route' }
};
function gcArc(a, b, n = 72) {
  const R = Math.PI / 180, la1 = a[0] * R, lo1 = a[1] * R, la2 = b[0] * R, lo2 = b[1] * R;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2));
  if (!d) return [a, b];
  const out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A_ = Math.sin((1 - f) * d) / Math.sin(d), B_ = Math.sin(f * d) / Math.sin(d);
    const x = A_ * Math.cos(la1) * Math.cos(lo1) + B_ * Math.cos(la2) * Math.cos(lo2), y = A_ * Math.cos(la1) * Math.sin(lo1) + B_ * Math.cos(la2) * Math.sin(lo2), z = A_ * Math.sin(la1) + B_ * Math.sin(la2);
    out.push([Math.atan2(z, Math.hypot(x, y)) / R, Math.atan2(y, x) / R]);
  }
  for (let i = 1; i < out.length; i++) { while (out[i][1] - out.at(i - 1)[1] > 180) out[i][1] -= 360; while (out[i][1] - out.at(i - 1)[1] < -180) out[i][1] += 360; }
  return out;
}
function routePts(O, H, D) {
  const a = gcArc([O.lat, O.lon], [H.lat, H.lon]), b = gcArc([H.lat, H.lon], [D.lat, D.lon]);
  const shift = Math.round((a.at(-1)[1] - b[0][1]) / 360) * 360; b.forEach(p => { p[1] += shift; });
  return { a, b };
}
let FM = null;
function flightMount(ph, r, it) {
  if (!ph) return;
  const key = r.O.c + r.D.c + r.ds;
  if (FM && FM.key === key) { ph.replaceWith(FM.box); if (FM.m) { FM.set(it); } return; }
  if (FM) FM.stop();
  const box = document.createElement('figure'); box.className = 'fmapw';
  box.innerHTML = `<div class="fmap" role="img" aria-label="${esc(FX[lang].aria)}"></div><figcaption class="fov" aria-live="off"><span class="fr"></span><b class="fs"></b><i class="fbar"><i></i></i></figcaption>`;
  ph.replaceWith(box);
  const rec = FM = { key, box, m: null, raf: 0, stop() { cancelAnimationFrame(this.raf); if (this.m) try { this.m.remove(); } catch (e) { } }, set() { } };
  leaflet().then(W => {
    if (FM !== rec) return;
    const el = box.querySelector('.fmap'), dark = isDark(el), ink = getComputedStyle(el).color;
    const m = rec.m = W.map(el, { zoomControl: false, attributionControl: true, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false, tap: false, zoomSnap: .25 });
    m.attributionControl.setPrefix(false);
    let bad = 0; const base = `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${dark ? 'Dark' : 'Light'}_Gray_`;
    W.tileLayer(base + 'Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 10, attribution: 'Tiles © Esri · © OpenStreetMap, HERE, Garmin' }).on('tileerror', () => { if (++bad === 2) el.classList.add('notiles'); }).addTo(m);
    const ghost = W.polyline([], { color: ink, weight: 3, opacity: .45, dashArray: '2 9', lineCap: 'round' }).addTo(m);
    const prog = W.polyline([], { color: ink, weight: 5, opacity: .95, lineCap: 'round' }).addTo(m);
    const dot = (cls, html) => W.marker([0, 0], { icon: W.divIcon({ className: 'fpin ' + cls, html, iconSize: null }), keyboard: false, interactive: false }).addTo(m);
    const pO = dot('fo', '<i></i>'), pH = dot('fh', '<i></i><span></span>'), pD = dot('fd', '<i></i>');
    const plane = dot('fplane', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0v4.7l-8 5v2l8-2.5v5.2l-2 1.5V21l3.5-1 3.5 1v-1.3l-2-1.5V13z" fill="currentColor"/></svg>');
    const ovR = box.querySelector('.fr'), ovS = box.querySelector('.fs'), ovB = box.querySelector('.fbar i');
    let pts = null, cur = null, t0 = 0, phase = '';
    const T1 = 3600, T2 = 1700, T3 = 3600, T4 = 1400, TT = T1 + T2 + T3 + T4;
    rec.set = item => {
      cur = item; const H = A(item.hub), O = r.O, D = r.D, l1 = item.legs[0], l2 = item.legs[1];
      pts = routePts(O, H, D); const all = [...pts.a, ...pts.b];
      ghost.setLatLngs(all); prog.setLatLngs([]);
      pO.setLatLng(pts.a[0]); pH.setLatLng(pts.a.at(-1)); pD.setLatLng(pts.b.at(-1));
      pH.getElement() && (pH.getElement().querySelector('span').textContent = cn(H));
      rec.fit = () => { m.invalidateSize(); const ov = box.querySelector('.fov'), oh = ov && getComputedStyle(ov).position === 'absolute' ? ov.offsetHeight + 24 : 20; m.fitBounds(W.latLngBounds(all), { paddingTopLeft: [box.clientWidth < 700 ? 22 : 70, oh + 20], paddingBottomRight: [box.clientWidth < 700 ? 56 : 90, box.clientWidth < 700 ? 30 : 50], maxZoom: 6, animate: false }); };
      rec.fit(); setTimeout(rec.fit, 350);
      ovR.innerHTML = `${esc(O.c)} <small>${t(O.tz, l1.dep)}</small> → ${esc(H.c)} <small>${t(H.tz, l1.arr)}–${t(H.tz, l2.dep)}</small> → ${esc(D.c)} <small>${t(D.tz, l2.arr)}${plus(D.tz, l2.arr, r.ds)}</small>`;
      t0 = performance.now(); phase = '';
      if (calm()) { prog.setLatLngs(all); plane.setLatLng(pts.b.at(-1)); ovS.textContent = item.city > 0 ? FX[lang].stop(cn(H), hm(item.explore)) : FX[lang].air(cn(H)); ovB.style.width = '100%'; }
    };
    const along = (line, f) => { const k = Math.min(line.length - 1, f * (line.length - 1)), i = Math.floor(k), u = k - i, p = line[i], q = line[Math.min(i + 1, line.length - 1)]; return { at: [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], done: line.slice(0, i + 1), p, q }; };
    const turn = (p, q) => { const a = m.latLngToLayerPoint(p), b = m.latLngToLayerPoint(q); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90; };
    const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    const say = (k, txt) => { if (phase !== k) { phase = k; ovS.textContent = txt; ovS.classList.remove('in'); void ovS.offsetWidth; ovS.classList.add('in'); } };
    const step = now => {
      rec.raf = requestAnimationFrame(step);
      if (!pts || calm() || !box.isConnected) return;
      const e = (now - t0) % TT, H = A(cur.hub), D = r.D, pe = plane.getElement();
      let at, ang;
      if (e < T1) { const g = along(pts.a, ease(e / T1)); at = g.at; ang = turn(g.p, g.q); prog.setLatLngs([...g.done, g.at]); say('f1', FX[lang].fly(cn(H))); }
      else if (e < T1 + T2) { at = pts.a.at(-1); ang = turn(pts.b[0], pts.b[1]); prog.setLatLngs(pts.a); say('st', cur.city > 0 ? FX[lang].stop(cn(H), hm(cur.explore)) : FX[lang].air(cn(H))); }
      else if (e < T1 + T2 + T3) { const g = along(pts.b, ease((e - T1 - T2) / T3)); at = g.at; ang = turn(g.p, g.q); prog.setLatLngs([...pts.a, ...g.done, g.at]); say('f2', FX[lang].fly(cn(D))); }
      else { at = pts.b.at(-1); ang = null; prog.setLatLngs([...pts.a, ...pts.b]); say('ld', FX[lang].land(cn(D))); }
      plane.setLatLng(at); if (pe && ang != null) pe.style.setProperty('--a', ang + 'deg');
      box.classList.toggle('atstop', e >= T1 && e < T1 + T2);
      ovB.style.width = (e / TT * 100).toFixed(1) + '%';
    };
    rec.set(it); rec.raf = requestAnimationFrame(step);
    try { let w0 = box.clientWidth; new ResizeObserver(() => { if (box.clientWidth !== w0 && rec.fit) { w0 = box.clientWidth; rec.fit(); } }).observe(box); } catch (e) { }
  }).catch(() => { box.remove(); if (FM === rec) FM = null; });
}
