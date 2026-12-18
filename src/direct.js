/* ---------- a direct flight on one leg, and one booking for the whole return trip ----------
   Each leg is chosen on its own: a layover city (st.sel) or a direct flight (st.dir). Once both are chosen, the server asks
   Kiwi.com for that exact pair, so the trip is paid in one go. Inserted into app.js scope by build.py */
const DRT = {
  fr: { sub: 'Choisis un vol direct si tu ne veux pas d’escale sur ce trajet', noD: 'Pas de vol direct ce jour‑là : voici les trajets les plus rapides', fail: 'La recherche des vols directs n’a pas répondu. Relance la recherche pour les voir.',
    pick: 'Choisir', on: 'Choisi ✓', book: 'Réserver ↗', via: (c, h) => `1 arrêt à ${c}, ${h}`, dir: 'vol direct', fast: 'trajet rapide', chosen: h => `Vol direct, ${h}`, chosenF: h => `Trajet rapide, ${h}`,
    pickO: 'Choisir pour l’aller', pickR: 'Choisir pour le retour', leg: 'Choisis chaque trajet, puis réserve l’aller-retour en une fois.',
    load: p => `${p} au total. On cherche le prix en une seule réservation…`, ok: p => `${p} l’aller-retour, en une seule réservation`, less: p => `${p} de moins qu’en deux réservations`, more: p => `${p} de plus qu’en deux réservations`,
    go: 'Réserver l’aller-retour ↗', none: 'Kiwi.com ne vend pas ces deux vols en une seule réservation.', err: 'Kiwi.com ne répond pas : impossible de vérifier la réservation unique.', retry: 'Réessayer', two: 'En deux réservations :', out: p => `Aller ${p} ↗`, ret: p => `Retour ${p} ↗`,
    near: 'Le même aller, en une seule réservation, avec ce retour :', opts: 'Autres options', bag: 'Petit sac seulement', fine: 'Prix fixé par Kiwi.com. LayGo peut toucher une commission.', sLine: (k, ds, o, d, x, p) => `${k} ${ds} · ${o} → ${d} : ${x}, ${p}` },
  en: { sub: 'Pick a direct flight if you don’t want a layover on this leg', noD: 'No direct flight that day: here are the fastest trips', fail: 'The direct flight search did not answer. Search again to see them.',
    pick: 'Choose', on: 'Chosen ✓', book: 'Book ↗', via: (c, h) => `1 stop in ${c}, ${h}`, dir: 'direct flight', fast: 'fast trip', chosen: h => `Direct flight, ${h}`, chosenF: h => `Fast trip, ${h}`,
    pickO: 'Choose for the way out', pickR: 'Choose for the way back', leg: 'Choose each leg, then book the round trip in one go.',
    load: p => `${p} in total. Looking for the price as one booking…`, ok: p => `${p} for the round trip, one booking`, less: p => `${p} less than two bookings`, more: p => `${p} more than two bookings`,
    go: 'Book the round trip ↗', none: 'Kiwi.com does not sell these two flights as one booking.', err: 'Kiwi.com is not answering, so we could not check the single booking.', retry: 'Try again', two: 'As two bookings:', out: p => `Outbound ${p} ↗`, ret: p => `Return ${p} ↗`,
    near: 'The same outbound as one booking, with this return:', opts: 'Other options', bag: 'Small bag only', fine: 'Price set by Kiwi.com. LayGo may earn a commission.', sLine: (k, ds, o, d, x, p) => `${k} ${ds} · ${o} → ${d}: ${x}, ${p}` }
};
const DR = () => DRT[lang];
/* up to three direct flights, each once at its lowest price; the fastest one stop trips when there is none */
function drList(r) {
  const by = {}; r.direct.slice().sort((a, b) => a.price - b.price).forEach(x => { const k = x.legs[0].fn + x.legs[0].dep; by[k] = by[k] || x; });
  const d = Object.values(by).sort((a, b) => a.price - b.price).slice(0, 3); return d.length ? d : (r.quick || []).slice(0, 2);
}
const drSay = x => x.legs.length > 1 ? DR().chosenF(nb(hm(x.dur))) : DR().chosen(nb(hm(x.dur)));
function drRow(r, x, i) {
  const l = x.legs[0], z = x.legs[x.legs.length - 1], f = x.legs.length > 1, on = r.st.dir === x, X = DR(), when = `${t(r.O.tz, l.dep)} → ${t(r.D.tz, z.arr)}${plus(r.D.tz, z.arr, r.ds)}`, say = `${f ? X.fast : L.uDirect}, ${alNames(x)}, ${eur(x.price)}`;
  const act = !r.live || r.test ? '' : trips.ret ? `<button type="button" class="dr-b" data-dir="${i}" aria-pressed="${on}" aria-label="${esc(`${X.pick} : ${say}`)}">${esc(on ? X.on : X.pick)}</button>` : x.book ? `<a class="dr-b" href="${esc(tagBook(x.book))}" target="_blank" rel="${bookRel}" aria-label="${esc(`${X.book} ${say}`)}">${esc(X.book)}</a>` : '';
  return `<div class="urow dr${on ? ' on' : ''}"><span class="alp">${f ? alPair(x) : alLogo(l)}</span><div class="ui"><b>${esc(f ? X.via(cn(A(x.hub)), nb(hm(x.lay))) : L.uDirect)} · ${hm(x.dur)}</b><small>${when} · ${esc(alNames(x))}</small></div><span class="up">${eur(x.price)}</span>${act}</div>`;
}
function usualHtml(r, shortRow) {
  const X = DR(), d = drList(r), fast = d.length && d[0].legs.length > 1; if (!d.length && !shortRow && !r.directFailed) return '';
  return `<section class="usual" aria-label="${esc(L.usualH)}"><div class="uh"><h3>${esc(L.usualH)}</h3><span>${esc(r.directFailed ? X.fail : fast ? X.noD : d.length && trips.ret && r.live ? X.sub : L.usualS)}</span></div><div class="urows">${d.map((x, i) => drRow(r, x, i)).join('')}${fast ? '' : shortRow}</div></section>`;
}
/* choose or drop a direct flight for the leg on screen */
function drPick(i) {
  const r = trips[cur], x = drList(r)[i]; if (!x) return; const on = r.st.dir !== x;
  r.st.dir = on ? x : null; if (on) { r.st.sel = null; if (r.two && r.two.r) r.two.r.st.sel = null; }
  drNext(on);
}
/* after a choice: on to the other leg when it is still open */
function drNext(on) {
  const o = cur === 'out' ? 'ret' : 'out', go = on && trips.ret && !picks().some(p => p.k === o); if (go) cur = o;
  render(); dock(); if (go) { $('#res').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); const b = document.querySelector(`.trip [data-trip="${cur}"]`); if (b) b.focus({ preventScroll: true }); }
}
/* from the city window of a return trip: keep this city for this leg */
function drCity(id) {
  const was = trips[cur].st; was.dir = null; state.sel = id; closeDet(); setTimeout(() => drNext(true), calm() ? 60 : 320);
}

/* ---------- the pair as one booking ---------- */
const PAIR = {}; let pairKey = '';
const drLocal = (tz, ms) => (Escale.localDate(tz, ms) + t(tz, ms)).replace(/\D/g, '');
function drSpec(p) {
  const L_ = p.it.trip ? p.it.trip.legs : p.it.legs, tz = (code, end) => (A(code) || end).tz;
  return L_.map((l, i) => [l.fn.replace(/\s/g, '').toUpperCase(), l.a, l.b, drLocal(i ? tz(l.a, p.x.O) : p.x.O.tz, l.dep), drLocal(i < L_.length - 1 ? tz(l.b, p.x.D) : p.x.D.tz, l.arr)].join('.')).join(',');
}
async function pairLoad(key) {
  const P = PAIR[key] = { st: 'load' };
  try {
    const x = await fetch('/api/flights?' + key), j = x.ok ? await x.json() : null; if (!j) throw new Error(String(x.status));
    const ok = v => v && typeof v.bookingUrl === 'string' && v.bookingUrl.startsWith('https://') && v.price > 0;
    P.exact = ok(j.exact) ? j.exact : null; P.near = (j.near || []).filter(ok); P.st = P.exact ? 'ok' : 'none';
  } catch (e) { P.st = 'err'; }
  if (pairKey === key) dock();
}
/* on a phone the extra lines fold away, so the bar stays short */
const drMore = h => `<details class="dk"${matchMedia('(max-width:640px)').matches ? '' : ' open'}><summary>${esc(DR().opts)}</summary>${h}</details>`;
/* the help bubble sits above the bar, whatever its height */
new ResizeObserver(() => document.body.style.setProperty('--dockh', $('#dock').offsetHeight + 'px')).observe($('#dock'));
/* fills the booking part of the bar at the bottom; p = the two choices */
function drDock(p) {
  const go = $('#bookTrip'), box = $('#dockX'), X = DR(); go.hidden = true; box.innerHTML = ''; pairKey = '';
  if (!trips.ret || p.length < 2 || !p.every(q => q.x.live && !q.x.test && q.it.book)) return;
  const sum = p[0].it.price + p[1].it.price, links = `<span>${esc(X.two)}</span> ${p.map((q, i) => `<a href="${esc(tagBook(q.it.book))}" target="_blank" rel="${bookRel}">${esc(i ? X.ret(eur(q.it.price)) : X.out(eur(q.it.price)))}</a>`).join(' ')}`;
  if (mcp || CUR !== 'EUR' || (api && api.provider === 'duffel')) { box.innerHTML = `<p>${links}</p>`; return; }
  const key = pairKey = `from=${trips.out.O.c}&to=${trips.out.D.c}&date=${trips.out.ds}&ret=${trips.ret.ds}&o=${drSpec(p[0])}&r=${drSpec(p[1])}`;
  if (!PAIR[key]) pairLoad(key); const P = PAIR[key];
  if (P.st === 'load') { $('#dockS').textContent = nb(X.load(eur(sum))); return; }
  if (P.st === 'ok') {
    const e = P.exact, price = Math.round(e.price), d = price - sum, bg = e.baggage;
    $('#dockS').textContent = nb([X.ok(eur(price)), d ? (d < 0 ? X.less(eur(-d)) : X.more(eur(d))) : '', bg && !bg.cabinBag && !bg.checkedBag ? X.bag : ''].filter(Boolean).join(' · '));
    go.href = tagBook(e.bookingUrl); go.rel = bookRel; go.textContent = X.go; go.hidden = false; box.innerHTML = (d > 0 ? drMore(`<p>${links}</p>`) : '') + `<small>${esc(X.fine)}</small>`; return;
  }
  $('#dockS').textContent = nb(`${eur(sum)} ${L.dRT}`);
  const near = (P.near || []).map(v => { const S = v.inbound.segments, a = S[0], b = S[S.length - 1]; return `<a href="${esc(tagBook(v.bookingUrl))}" target="_blank" rel="${bookRel}">${esc(`${String(a.departureTime).slice(11, 16)} ${a.from} → ${String(b.arrivalTime).slice(11, 16)} ${b.to}, ${eur(Math.round(v.price))} ↗`)}</a>`; }).join(' ');
  box.innerHTML = `<p>${esc(P.st === 'err' ? X.err : X.none)}${P.st === 'err' ? ` <button type="button" class="ghost" id="pairAgain">${esc(X.retry)}</button>` : ''}</p>${drMore(`${near ? `<p><span>${esc(X.near)}</span> ${near}</p>` : ''}<p>${links}</p>`)}<small>${esc(X.fine)}</small>`;
}
$('#dockX').addEventListener('click', e => { if (e.target.id === 'pairAgain' && pairKey) { delete PAIR[pairKey]; dock(); } });

/* ---------- partner links: plain links, no script ---------- */
const PTL = /*@partners*/;
const PTT = {
  fr: { tag: 'Lien partenaire', bags: 'Trop chargé ? Trouve une consigne à bagages ↗', ride: 'Réserver un transfert à l’avance ↗', esim: 'Voir les eSIM de voyage ↗' },
  en: { tag: 'Partner link', bags: 'Too much to carry? Find luggage storage ↗', ride: 'Book a transfer ahead ↗', esim: 'See travel eSIMs ↗' }
};
const ptLink = k => `<a class="pt-l" href="${PTL[k]}" target="_blank" rel="sponsored noopener">${esc(PTT[lang][k])}</a> <small class="pt-t">(${esc(PTT[lang].tag)})</small>`;
