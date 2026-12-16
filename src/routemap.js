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
  if (bar) { bar.innerHTML = rBar(r, r.items[id], dmin); bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash'); }
}
let rWasVert = rVert();
addEventListener('resize', () => { const v = rVert(); if (v !== rWasVert) { rWasVert = v; if (trips.out && view === 'list') show(); } });

/* ---------- popup ---------- */
let mEnter = false, mFrom = null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function openDet(id, from) { mFrom = from || null; mEnter = !document.querySelector('.modal'); state.det = id; render(); try { if (!history.state || history.state.lg !== 'det') history.pushState({ lg: 'det' }, ''); } catch (e) { } const x = document.querySelector('.modal .x'); if (x) x.focus({ preventScroll: true }); }
function closeDet() { try { if (history.state && history.state.lg === 'det') { history.back(); return; } } catch (e) { } closeDetNow(); }
function closeDetNow() {
  const m = document.querySelector('.modal'); if (!m || m.classList.contains('leave')) return;
  const done = () => { state.det = null; render(); const f = mFrom && document.querySelector(`[data-det="${mFrom}"],[data-rsel="${mFrom}"]`); if (f) f.focus({ preventScroll: true }); };
  if (calm()) { done(); return; }
  m.classList.add('leave'); setTimeout(done, 200);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && state && state.det != null && view === 'list' && document.querySelector('.modal')) { const c = document.querySelector('.cal:not([hidden]),.sug:not([hidden])'); if (!c) closeDet(); } });
