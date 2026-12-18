/* ---------- trips with two layovers ----------
   They are searched after the first results and live next to them: trips[k].two = { st, on, r }, where r has the same
   shape as a normal result (one item per stay), so the city window, the plan, the map and LayGo Live work unchanged. */
const TWT = {
  fr: { one: '1 escale', two: '2 escales', from: p => `dès ${p}`, less: p => `${p} de moins`, load: 'Recherche en cours…', none: 'Aucun trajet ce jour‑là', err: 'Recherche indisponible, réessayer', aria: 'Nombre d’escales',
    h: (n, d) => `${n} trajet${n > 1 ? 's' : ''} vers ${d} avec deux villes`, noFit: h => `Aucun trajet avec ${h} dans chaque ville`, p: h => `Au moins ${h} dans chaque ville, un seul prix pour tout le trajet.`,
    note: 'Ces trajets sont souvent en billets séparés. À chaque escale, tu récupères ton bagage et tu refais l’enregistrement. Ta correspondance n’est pas protégée : si tu rates un vol, la compagnie suivante n’a pas à te replacer. Vérifie aussi les bagages inclus.',
    no: 'trop court pour sortir', night: c => `🌙 Nuit à ${c}`, sep: 'Billets séparés', one1: 'Un seul billet', total: h => `${h} de trajet`, less1: p => `${p} de moins qu’avec 1 escale`, more1: p => `${p} de plus qu’avec 1 escale`, same1: 'même prix qu’avec 1 escale', less0: p => `${p} de moins que le direct`, more0: p => `${p} de plus que le direct`, same0: 'même prix que le direct', noD: 'pas de vol direct ce jour‑là', dirP: p => `Vol direct : ${p}`,
    tab: (i, h) => `Escale ${i} · ${h}`, town: h => `${h} en ville`, bag: 'Billets séparés : récupère ton bagage, passe la frontière et réenregistre‑le pour le vol suivant.',
    sepT: 'Ce trajet réunit plusieurs réservations. Tu récupères ton bagage et tu refais l’enregistrement à chaque escale, et tu dois avoir le droit d’entrer dans chaque pays. Si un vol a du retard, la compagnie suivante n’a pas à te replacer. Kiwi.com propose une option payante, la Kiwi.com Guarantee : lis ses conditions avant de la prendre.',
    bb: (p, t) => `${p} pour tout le trajet · ${t.stays.map(s => cn(A(s.hub))).join(' + ')}`, via: c => `Aucun trajet à deux escales ne passe par ${c} ce jour‑là.`, more: n => `Voir ${n} autre${n > 1 ? 's' : ''} trajet${n > 1 ? 's' : ''}`, times: 'Choisis ton horaire', ar: (a, b, p) => `${a} puis ${b}, ${p}` },
  en: { one: '1 layover', two: '2 layovers', from: p => `from ${p}`, less: p => `${p} less`, load: 'Searching…', none: 'No trips that day', err: 'Search unavailable, try again', aria: 'Number of layovers',
    h: (n, d) => `${n} trip${n > 1 ? 's' : ''} to ${d} with two cities`, noFit: h => `No trip with ${h} in each city`, p: h => `At least ${h} in each city, one price for the whole trip.`,
    note: 'These trips are often on separate tickets. At each stop you collect your bag and check in again. Your connection is not protected: if you miss a flight, the next airline does not have to rebook you. Check which bags are included too.',
    no: 'too short to go out', night: c => `🌙 Night in ${c}`, sep: 'Separate tickets', one1: 'One ticket', total: h => `${h} journey`, less1: p => `${p} less than 1 layover`, more1: p => `${p} more than 1 layover`, same1: 'same price as 1 layover', less0: p => `${p} less than direct`, more0: p => `${p} more than direct`, same0: 'same price as direct', noD: 'no direct flight that day', dirP: p => `Direct flight: ${p}`,
    tab: (i, h) => `Layover ${i} · ${h}`, town: h => `${h} in town`, bag: 'Separate tickets: collect your bag, go through border control and check it in again for the next flight.',
    sepT: 'This trip is made of several bookings. You collect your bag and check in again at each stop, and you need the right to enter each country. If a flight is late, the next airline does not have to rebook you. Kiwi.com sells an optional extra, the Kiwi.com Guarantee: read its terms before you add it.',
    bb: (p, t) => `${p} for the whole trip · ${t.stays.map(s => cn(A(s.hub))).join(' + ')}`, via: c => `No two layover trip goes through ${c} that day.`, more: n => `See ${n} more trip${n > 1 ? 's' : ''}`, times: 'Pick your time', ar: (a, b, p) => `${a} then ${b}, ${p}` }
};
const TW = () => TWT[lang];
const twAct = x => x && x.two && x.two.on ? x.two.r : x;
const twOneIt = r => { const min = $('#min').value * 60, via = $('#via').value || null; return cheapest(r.items.filter(i => i.explore >= min && (night || !i.overnight) && (!via || i.hub === via))); };
const twOne = r => { const i = twOneIt(r); return i ? i.price : null; };
/* the cheaper fare leaves out the checked bag the direct flight includes: say so next to the saving */
const twBag = (r, i) => i && bagGap(i, cheapest(r.direct)) ? ' · ' + esc(FRX().noHold2) : '';
/* both cities need the minimum time in town, as with one layover */
const twFit = r => { const min = $('#min').value * 60, via = $('#via').value || null; return r.trips.filter(t => ($('#short').checked || t.stays.every(s => s.explore >= min)) && (!via || t.stays.some(s => s.hub === via))); };
async function twFetch(r) {
  const O = r.O, D = r.D, ds = r.ds;
  if (!mcp) { const x = await fetch(`/api/flights?from=${O.c}&to=${D.c}&date=${ds}&stops=2`); if (!x.ok) throw new Error(String(x.status)); return (await x.json()).conn || []; }
  const q = { flyFrom: O.cityEN, flyTo: D.cityEN, departureDate: dmy(ds), adults: 1, currency: 'EUR', locale: lang, max_sector_stopovers: 2, allow_diff_airport_connection: false, stopover_from: 5, stopover_to: 24 };
  const all = await Promise.allSettled([[0, 9], [9, 14], [14, 23]].map(([a, b]) => kiwiRetry({ ...q, allow_self_transfer: true, sort: 'price', dtime_from: a, dtime_to: b })).concat(kiwiRetry({ ...q, allow_self_transfer: false, sort: 'duration' })));
  const ok = all.filter(x => x.status === 'fulfilled'); if (!ok.length) throw all[0].reason; return ok.flatMap(x => x.value.list);
}
/* runs once the first results are on screen; only the switch changes when it is done */
async function twLoad(r) {
  if (!r || !r.live || r.test) return; const T = r.two = { st: 'load', on: false, r: null }; twPaint(r);
  try {
    const list = await twFetch(r), x = Escale.fromReal2(r.O.c, r.D.c, apKeep(list, r.only || []), r.direct, opts());
    Object.assign(x, { ds: r.ds, only: r.only, pass: r.pass, strip: [], at: r.at, cur: r.cur, one: r, st: { sort: sort0(), hub: null, sel: null, shown: 8, open: null, det: null } });
    T.r = x; T.st = x.trips.length ? 'ok' : 'none';
  } catch (e) { T.st = 'err'; }
  twPaint(r);
}
const twPaint = r => { if (view !== 'list' || trips[cur] !== r) return; const p = document.querySelector('#res .twph'); if (p) p.innerHTML = twSwitch(r); };
function twSwitch(r) {
  const T = r.two, x = TW(); if (!T) return '';
  const dm = r.direct && r.direct.length ? Math.min(...r.direct.map(y => y.price)) : null, vs = p => p && dm ? ` · ${p < dm ? `<em>${esc(x.less0(eur(dm - p)))}</em>` : esc(p > dm ? x.more0(eur(p - dm)) : x.same0)}` : '';
  const p1 = twOne(r), F = T.st === 'ok' ? twFit(T.r) : [], p2 = F.length ? Math.min(...F.map(t => t.price)) : null;
  const s2 = T.st === 'load' ? esc(x.load) : T.st === 'none' ? esc(x.none)  : T.st === 'err' ? esc(x.err) : p2 === null ? esc(x.noFit(hm($('#min').value * 60))) : `${esc(x.from(eur(p2)))}${vs(p2)}${twBag(r, cheapest(F))}`;
  return `<div class="tw" role="group" aria-label="${esc(x.aria)}"><button type="button" data-two="1" aria-pressed="${!T.on}"><b>${esc(x.one)}</b><small>${p1 ? esc(x.from(eur(p1))) + vs(p1) + twBag(r, twOneIt(r)) : '–'}</small></button><button type="button" data-two="2" aria-pressed="${!!T.on}"${p2 !== null || T.on || T.st === 'err' ? '' : ' disabled'}><b>${esc(x.two)}</b><small aria-live="polite">${s2}</small></button></div>`;
}
function twSet(on) {
  const r = trips[cur], T = r && r.two; if (!T) return; if (on && T.st === 'err') { twLoad(r); return; } if (T.on === on || (on && T.st !== 'ok')) return;
  T.on = on; animNext = true; render(); dock(); const b = document.querySelector(`.tw [data-two="${on ? 2 : 1}"]`); if (b) b.focus({ preventScroll: true });
}
const twKey = t => t.stays.map(s => s.hub).join('+');
function renderTwo(base) {
  const r = last = base.two.r, x = TW(), D = r.D, via = $('#via').value || null, all = twFit(r); state = r.st;
  const ls = t => t.stays.reduce((n, s) => n + lscore(s), 0) - (t.sep ? 10 : 0);
  const sc = t => t.score + t.stays.reduce((n, s) => n + likeB(s.hub), 0), by = {};
  all.slice().sort((a, b) => a.price - b.price || sc(b) - sc(a)).forEach(t => (by[twKey(t)] = by[twKey(t)] || []).push(t));
  /* one line per pair of cities, cheapest first */
  const list = Object.values(by).map(g => g[0]).sort(sort0() === 'best' ? (a, b) => ls(b) - ls(a) || a.price - b.price : (a, b) => a.price - b.price || sc(b) - sc(a)), p1 = twOne(base);
  const shown = list.slice(0, state.shown), anim = animNext; animNext = false; prevR = null;
  const dref = cheapest(r.direct), dmin = dref ? dref.price : null;
  const row = (t, i) => {
    const P = [r.O, ...t.stays.map(s => A(s.hub)), r.D], d = dmin === null ? (p1 === null ? null : t.price - p1) : t.price - dmin, nAlt = by[twKey(t)].length - 1;
    /* compared with the direct flight; only when there is none that day, with one layover */
    const cmp = d === null ? '' : dmin !== null ? (d < 0 ? x.less0(eur(-d)) : d > 0 ? x.more0(eur(d)) : x.same0) : d < 0 ? x.less1(eur(-d)) : d > 0 ? x.more1(eur(d)) : x.same1;
    const cars = [...new Set(t.legs.map(l => l.car).filter(Boolean))], logos = t.legs.filter((l, k) => t.legs.findIndex(m => alCode(m) === alCode(l)) === k);
    const pic = H => { const ph = PHOTOS[H.cityEN]; return `<span>${ph ? `<img src="${esc(ph.u)}" alt="" loading="lazy" decoding="async">` : ''}</span>`; };
    const ws = t.stays.map(withMode);
    return `<div class="rwx rwx2" style="--i:${i}"><button class="rw rw2" data-det="${r.items.indexOf(t.stays[0])}" aria-label="${esc(nb(x.ar(cn(P[1]), cn(P[2]), eur(t.price)) + (t.sep ? ', ' + x.sep : '')))}"><span class="rw-ph">${pic(P[1])}${pic(P[2])}</span><span class="rw-in"><span class="rw-m"><span class="tw-c">${ws.map((s, k) => `<span style="${cityCss(s.hub)}"><i>${k + 1}</i><b>${esc(cn(P[k + 1]))}</b>${s.explore >= 45 ? `<em${s.overnight ? ` title="${esc(x.night(cn(P[k + 1])))}"` : ''}>${s.overnight ? '🌙 ' : ''}${esc(x.town(hm(s.explore)))}</em>` : `<em class="no">${esc(x.no)}</em>`}</span>`).join('')}</span><span class="rw-a"><span class="rw-al">${logos.map(l => alLogo(l, 'sm')).join('')}</span><small>${esc(cars.join(' + '))}</small><small class="rw-b">${esc(bagSay(t.bag))}</small>${nAlt > 0 ? `<em class="rw-n">${esc(PXL().moreN(nAlt))}</em>` : ''}</span><span class="rw-p"><b>${eur(t.price)}</b>${cmp ? `<small class="${d < 0 && !bagGap(t, dref) ? 'save' : ''}">${esc(cmp)}</small>` : ''}${fairHtml(t, dref)}</span></span>
     <span class="rw-x" aria-hidden="true"><span class="rw-xi"><span class="rw-ls">${t.legs.map((l, k) => `<span class="rw-l">${alLogo(l, 'sm')}<span><b>${tAt(P[k], l.dep, r.ds)} ${esc(l.a)} → ${tAt(P[k + 1], l.arr, r.ds)} ${esc(l.b)}</b><small>${esc(l.car + (l.fn ? ' ' + l.fn : ''))} · ${hm(l.dur)}</small></span></span>`).join('')}</span><span class="rw-f"><em>${esc(t.sep ? '! ' + x.sep : '✓ ' + x.one1)}</em>${t.stays.filter(s => s.overnight).map(s => `<em>${esc(x.night(cn(A(s.hub))))}</em>`).join('')}<em>${esc(x.total(hm(t.dur)))}</em><strong>${esc(PXL().open)} →</strong></span></span></span></span></button>${t.stays.map((s, k) => PHOTOS[A(s.hub).cityEN] ? sgBtn(s.hub, k) : '').join('')}</div>`;
  };
  const det = state.det != null && r.items[state.det] ? withMode(r.items[state.det]) : null; DETC = det ? { it: det, alts: [] } : null;
  $('#res').innerHTML = `${tripTabs()}<div class="head${anim ? ' anim' : ''}"><button class="shr" data-share>${esc(L.share)}</button><h2>${esc(x.h(list.length, cn(D)))}</h2><p>${esc(nb(x.p(hm($('#min').value * 60))) + ' ' + FRX().sub[sort0()])}</p><p class="tw-d">${dmin !== null ? `✈ <b>${esc(x.dirP(eur(dmin)))}</b>` : esc(x.noD)}</p></div>
   <div class="twph">${twSwitch(base)}</div>
   ${shown.some(t => t.sep) ? `<p class="tw-n"><i aria-hidden="true">!</i><span>${esc(x.note)}</span></p>` : ''}
   <div class="lkph"></div>
   ${list.length ? sortHtml() + rankHtml() : ''}
   ${list.length ? `<div class="rows${anim ? ' anim' : ''}">${shown.map(row).join('')}</div>${credits(shown.flatMap(t => t.stays))}` : `<div class="empty none">${esc(via ? x.via(cn(A(via))) : x.noFit(hm($('#min').value * 60)))}</div>`}
   ${list.length > state.shown ? `<button class="more" data-more>${esc(x.more(list.length - state.shown))}</button>` : ''}
   ${det ? detHtml(det, []) : ''}`;
  { const ph = $('#res .lkph'), lk = document.getElementById('likes'); if (ph && lk) ph.replaceWith(lk); }
  detMount(det);
}
const tAt = (a, ms, ds) => `${t(a.tz, ms)}${plus(a.tz, ms, ds)}`;
/* in the city window: one button per city of the trip */
function twTabs(it) {
  if (!it.trip) return ''; const r = last, x = TW();
  return `<div class="tw-t" role="group" aria-label="${esc(x.two)}">${it.trip.stays.map((s, i) => { const H = A(s.hub), ph = PHOTOS[H.cityEN], w = withMode(s); return `<button type="button" data-det="${r.items.indexOf(s)}" class="twb" aria-pressed="${s === rawIt(it)}" style="${cityCss(s.hub)}">${ph ? `<img src="${esc(ph.u)}" alt="">` : ''}<span><b>${esc(cn(H))}</b><small>${esc(x.tab(i + 1, w.explore >= 45 ? x.town(hm(w.explore)) : x.no))}</small></span></button>`; }).join('')}</div>`;
}
/* other departures through the same two cities */
function twTimes(it) {
  const r = last, x = TW(), k = twKey(it.trip), all = r.trips.filter(t => twKey(t) === k && (t === it.trip || twFit(r).includes(t))).sort((a, b) => a.legs[0].dep - b.legs[0].dep || a.legs[2].arr - b.legs[2].arr); if (all.length < 2) return '';
  const low = Math.min(...all.map(y => y.price));
  return `<section class="ot"><div class="ot-h"><h4>${esc(x.times)}</h4><span>${esc(PXL().timesN(all.length))}</span></div><div class="ot-r">${all.map(y => { const on = y === it.trip; return `<button type="button" class="ot-b" ${on ? 'aria-pressed="true"' : `aria-pressed="false" data-det="${r.items.indexOf(y.stays[it.si])}"`}><b>${tAt(r.O, y.legs[0].dep, r.ds)} → ${tAt(r.D, y.legs[2].arr, r.ds)}</b><span>${y.stays.map(s => `${s.hub} ${hm(withMode(s).explore)}`).join(' · ')}</span><span class="ot-p${y.price === low && all.some(z => z.price > low) ? ' low' : ''}">${eur(y.price)}</span><small>${esc([...new Set(y.legs.map(l => l.car).filter(Boolean))].join(' + '))}</small></button>`; }).join('')}</div></section>`;
}
/* another city of the same trip: the window stays open and moves to that city */
function twGo(v) {
  if (state.det !== v) { state.det = v; render(); }
  const p = document.querySelector('.mpanel'), h = p && p.querySelector('.twx'); if (!h) return;
  h.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); const b = p.querySelector('.tw-t [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true });
}
