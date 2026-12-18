/* ---------- the time bar ----------
   Every part opens with its own details: hover or keyboard on a computer, a tap on a phone. Used for one layover and for whole trips. */
const BX = {
  fr: { hint: 'Passe la souris sur une partie pour voir le détail', hintT: 'Touche une partie pour voir le détail', fly: (a, b) => `${a} → ${b}`, dep: 'Décollage', arr: 'Atterrissage', air: 'Compagnie', dur: 'Durée', num: n => `vol ${n}`, zone: 'Décalage horaire',
    exitH: 'Sortir de l’aéroport', exit1: 'Suis « Sortie »', exit1s: 'Descends de l’avion et va vers la frontière.', exit2: 'Frontière', exit3: 'Voyage léger', exit3s: 'Laisse ton bagage cabine à la consigne si tu veux les mains libres.', exit4: 'Reprends ta valise', exit4s: 'Les billets sont séparés : récupère ton bagage avant de sortir.',
    toH: (c, k) => `Vers le centre ${k}`, backH: k => `Retour à l’aéroport ${k}`, price: 'Prix', one: 'aller simple, estimé', line: 'Ligne', go: 'Départ', map: 'Voir la carte du trajet', tip: 'Bon à savoir', tkt: 'Prends le billet retour en même temps, tu gagnes du temps au retour.', latest: 'Dernier départ', latestS: c => `Quitte le centre ${deV(c)} à cette heure au plus tard.`,
    safeH: 'De retour à l’aéroport, sans stress', s1: 'Sécurité', s1s: 'Compte 20 à 40 minutes aux heures chargées.', s2: 'Porte', s2s: 'Elle ferme souvent 20 minutes avant le départ.', s3: 'Ton vol', s3s: c => `Direction ${c}.`, s0: 'Enregistrement', s0s: 'Billets séparés : réenregistre ton bagage en arrivant.',
    inH: (h, c) => `${h} en ville à ${c}`, in1: 'Tu y es à', in2: 'Tu repars à', in3: 'À voir', in3s: 'Les lieux et le plan sont juste en dessous.', stayH: c => `Tu restes à l’aéroport ${deV(c)}`, stay1: 'Attente', stay1s: 'Trop court pour sortir sans risque.', see: 'Explorer cette escale', 
    fullH: (d, n) => `Ton trajet jusqu’à ${d}, de bout en bout`, fullS: 'D’abord tout le voyage. Ensuite, explore chaque escale.', kP: 'Prix du trajet complet', kD: 'Durée totale', kT: 'Temps en ville', kTs: 'sur les deux escales', kB: 'Billets', sep: 'Séparés', one1: 'Un seul billet', sepS: 'bagage à réenregistrer', oneS: 'la compagnie te replace si elle est en retard', dirT: h => `le direct prend ${h}`, noDir: 'pas de vol direct ce jour‑là',
    expH: 'Explore tes deux escales', expS: 'Choisis une ville : son plan, ses lieux et ses restos s’affichent en dessous.', aria: s => `Trajet : ${s}` },
  en: { hint: 'Hover over any part to see its details', hintT: 'Tap any part to see its details', fly: (a, b) => `${a} → ${b}`, dep: 'Take‑off', arr: 'Landing', air: 'Airline', dur: 'Length', num: n => `flight ${n}`, zone: 'Time difference',
    exitH: 'Getting out of the airport', exit1: 'Follow “Exit”', exit1s: 'Leave the plane and head for the border.', exit2: 'Border', exit3: 'Travel light', exit3s: 'Drop your cabin bag at left luggage to have your hands free.', exit4: 'Collect your bag', exit4s: 'Separate tickets: pick up your suitcase before you leave.',
    toH: (c, k) => `To central ${c} ${k}`, backH: k => `Back to the airport ${k}`, price: 'Price', one: 'one way, estimated', line: 'Line', go: 'Leaves', map: 'See the ride on the map', tip: 'Good to know', tkt: 'Buy the return ticket now, it saves time on the way back.', latest: 'Latest departure', latestS: c => `Leave central ${c} by this time at the latest.`,
    safeH: 'Back at the airport, no stress', s1: 'Security', s1s: 'Allow 20 to 40 minutes at busy times.', s2: 'Gate', s2s: 'It often closes 20 minutes before departure.', s3: 'Your flight', s3s: c => `To ${c}.`, s0: 'Check in', s0s: 'Separate tickets: check your bag in again when you arrive.',
    inH: (h, c) => `${h} in town in ${c}`, in1: 'You arrive at', in2: 'You leave at', in3: 'What to see', in3s: 'Sights and the plan are right below.', stayH: c => `You stay at the airport in ${c}`, stay1: 'Wait', stay1s: 'Too short to go out safely.', see: 'Explore this layover',
    fullH: (d, n) => `Your trip to ${d}, end to end`, fullS: 'The whole journey first. Then explore each layover.', kP: 'Price of the whole trip', kD: 'Total journey', kT: 'Time in town', kTs: 'over both layovers', kB: 'Tickets', sep: 'Separate', one1: 'One ticket', sepS: 'check your bag in again', oneS: 'the airline rebooks you if it runs late', dirT: h => `the direct flight takes ${h}`, noDir: 'no direct flight that day',
    expH: 'Explore your two layovers', expS: 'Pick a city: its plan, sights and food show up below.', aria: s => `Trip: ${s}` }
};
const BXL = () => BX[lang];
const barIco = k => `<svg class="tb-i" viewBox="0 0 24 24" aria-hidden="true">${TBI[k]}</svg>`;
/* one part of the bar: share of the total, what shows when closed, what shows when open */
const barSeg = (cls, share, txt, panel, aria, st = '') => `<div class="${cls}" style="flex-grow:${Math.max(share * 100, .6).toFixed(2)};${st}" tabindex="0" role="group" aria-label="${esc(nb(aria))}">${txt}${panel}</div>`;
const barTile = (h, s, big) => `<span class="tb-f"><small>${esc(h)}</small><b>${big ? esc(big).replace(/&lt;(\/?)sup&gt;/g, '<$1sup>') : ''}</b>${s ? `<em>${esc(s)}</em>` : ''}</span>`;
const barPanel = (title, when, body, img, extra = '') => `<span class="tb-p${img ? ' ph' : ''}"${img ? ` style="background-image:linear-gradient(rgba(6,8,14,.62),rgba(6,8,14,.8)),url('${esc(img)}')"` : ''}><span class="tb-gh"><b>${esc(title)}</b><small>${when}</small></span><span class="tb-fs">${body}</span>${extra}</span>`;
const cityPh = a => { const p = a && PHOTOS[a.cityEN]; return p ? p.u : ''; };
/* a flight: A and B are the airports with their time zones */
function barFly(l, A_, B_, share, ds) {
  const x = BXL(), tA = t(A_.tz, l.dep) + plus(A_.tz, l.dep, ds), tB = t(B_.tz, l.arr) + plus(B_.tz, l.arr, ds);
  return barSeg('s-f', share, `${alLogo(l, 'sm')}${barIco('fly')}<span class="tb-t"><b>${hm(l.dur)}</b><small>${esc(l.car)}</small></span>`,
    barPanel(x.fly(cn(A_), cn(B_)), hm(l.dur), barTile(x.dep, `${l.a} · ${PXL().local(cn(A_))}`, tA) + barTile(x.arr, `${l.b} · ${PXL().local(cn(B_))}`, tB) + `<span class="tb-f"><small>${esc(x.air)}</small><b>${alLogo(l)}</b><em>${esc(l.car)}${l.fn ? ' · ' + esc(x.num(l.fn)) : ''}</em></span>` + barTile(x.zone, '', tzSay(tzGap(B_.tz, A_.tz, l.arr), cn(A_))), cityPh(B_)),
    `${cn(A_)} → ${cn(B_)}, ${tA} → ${tB}, ${l.car}, ${hm(l.dur)}`.replace(/<[^>]+>/g, ' '));
}
/* a stay, split into its steps; tot is the length of the whole bar in ms */
function barStay(it, tot, pass) {
  const x = BXL(), H = A(it.hub), tz = H.tz, [l1, l2] = it.legs, r2 = (a, b) => `${t(tz, a)} → ${t(tz, b)}`, sep = it.trip && it.trip.sep;
  if (!it.city) return barSeg('s-a', (l2.dep - l1.arr) / tot, barIco('exit'), barPanel(x.stayH(cn(H)), r2(l1.arr, l2.dep), barTile(x.stay1, x.stay1s, hm(it.lay)), ''), `${x.stayH(cn(H))}, ${hm(it.lay)}`);
  const k = it.mode || tmKey(it) || 'bus', o = tmOpts(it), v = o && o.list.find(y => y.k === k), by = PXL().by[k], xA = l1.arr + it.exit * 6e4, bA = it.s1 + it.tr * 6e4, tr = it.tr * 6e4;
  const pr = v && v.p != null ? barTile(x.price, `${x.one}, ${PXL().per[k]}`, `≈ ${eur(v.p)}`) : '', ln = v && v.n ? barTile(x.line, '', v.n) : '';
  const map = `<button type="button" class="tb-b" data-jump="#tmSec">${esc(x.map)}</button>`;
  return barSeg('s-a', it.exit * 6e4 / tot, barIco('exit'), barPanel(x.exitH, `${r2(l1.arr, xA)} · ${hm(it.exit)}`, barTile('1', x.exit1s, x.exit1) + barTile('2', entryText(it, H, pass), x.exit2) + (sep ? barTile('3', x.exit4s, x.exit4) : barTile('3', x.exit3s, x.exit3)), ''), `${x.exitH}, ${r2(l1.arr, xA)}`)
    + barSeg('s-t k-' + k, tr / tot, barIco(k), barPanel(x.toH(cn(H), by), `${r2(xA, it.s0)} · ${hm(it.tr)}`, ln + pr + barTile(x.tip, x.tkt), '', map), `${x.toH(cn(H), by)}, ${r2(xA, it.s0)}`)
    + barSeg('s-c', (it.s1 - it.s0) / tot, `${barIco('city')}<span class="tb-t"><b>${hm(it.city)}</b><small>${esc(L.segCity)}</small></span>`, `<span class="tb-go" id="tbGo">${barCity(it, H)}</span>`, `${x.inH(hm(it.city), cn(H))}, ${r2(it.s0, it.s1)}`, cityPh(H) ? `background-image:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.68)),url('${esc(cityPh(H))}');${cityCss(H.c)}` : cityCss(H.c))
    + barSeg('s-t k-' + k, tr / tot, barIco(k), barPanel(x.backH(by), `${r2(it.s1, bA)} · ${hm(it.tr)}`, barTile(x.latest, x.latestS(cn(H)), t(tz, it.s1)) + ln + pr + barTile(x.tip, PXL().d[k]), '', map), `${x.backH(by)}, ${r2(it.s1, bA)}`)
    + barSeg('s-a', it.buf * 6e4 / tot, barIco('safe'), barPanel(x.safeH, `${r2(bA, l2.dep)} · ${hm(it.buf)}`, (sep ? barTile('', x.s0s, x.s0) : '') + barTile('', x.s1s, x.s1) + barTile('', x.s2s, x.s2) + barTile(x.s3, x.s3s(cn(it.D || last.D)), t(tz, l2.dep)), ''), `${x.safeH}, ${r2(bA, l2.dep)}`);
}
const barCity = (it, H, btn = '') => { const x = BXL(); return `<span class="tb-gh"><b>${esc(x.inH(hm(it.city), cn(H)))}</b><small>${t(H.tz, it.s0)} → ${t(H.tz, it.s1)}</small></span><span class="tb-fs">${barTile(x.in1, PXL().local(cn(H)), t(H.tz, it.s0))}${barTile(x.in2, PXL().local(cn(H)), t(H.tz, it.s1))}${btn ? '' : barTile(x.in3, x.in3s)}</span>${btn}`; };
const barHint = () => `<p class="tb-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4.500a5.500 5.500 0 0 1-5.500 5.500h-.8a5 5 0 0 1-3.900-1.900L4.600 14.800a1.500 1.500 0 0 1 2.300-1.900L9 15"/></svg>${esc(matchMedia('(hover:none)').matches ? BXL().hintT : BXL().hint)}</p>`;

/* ---------- a whole trip with two layovers: everything from end to end, before the choice of a city ---------- */
function twFull(it) {
  const x = BXL(), w = TW(), tp = it.trip, r = last, O = r.O, D = r.D, P = [tp.stays[0].O || O, ...tp.stays.map(s => A(s.hub)), tp.stays[1].D || D], tot = tp.legs[2].arr - tp.legs[0].dep, ds = r.ds, ws = tp.stays.map(withMode);
  const dir = r.direct.length ? r.direct.slice().sort((a, b) => a.price - b.price)[0] : null, d = dir ? tp.price - dir.price : null, dDur = dir ? Math.min(...r.direct.map(y => y.dur || (y.arr - y.dep) / 6e4).filter(n => n > 0)) : null;
  const stay = (s, i) => {
    const H = P[i + 1], raw = tp.stays[i], lay = raw.legs[1].dep - raw.legs[0].arr, town = s.explore >= 45, ph = cityPh(H), btn = `<button type="button" class="tb-b twb" data-det="${r.items.indexOf(raw)}" data-go="1">${esc(x.see)} →</button>`;
    return barSeg('s-c', lay / tot, `<span class="tb-n">${i + 1}</span><span class="tb-t"><b>${esc(cn(H))}</b><small>${esc(town ? w.town(hm(s.explore)) : w.no)}</small></span>`,
      town ? `<span class="tb-p">${barCity(s, H, btn)}</span>` : barPanel(x.stayH(cn(H)), hm(raw.lay), barTile(x.stay1, x.stay1s, hm(raw.lay)), '', btn), `${cn(H)}, ${town ? w.town(hm(s.explore)) : w.no}`, ph ? `background-image:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.66)),url('${esc(ph)}');${cityCss(H.c)}` : cityCss(H.c));
  };
  const track = barFly(tp.legs[0], P[0], P[1], tp.legs[0].dur * 6e4 / tot, ds) + stay(ws[0], 0) + barFly(tp.legs[1], P[1], P[2], tp.legs[1].dur * 6e4 / tot, ds) + stay(ws[1], 1) + barFly(tp.legs[2], P[2], P[3], tp.legs[2].dur * 6e4 / tot, ds);
  const tk = (i, a, b) => `<div><b>${a ? `<span>${a}</span>` : ''}${a && b ? '<i aria-hidden="true">→</i>' : ''}${b ? `<span>${b}</span>` : ''}</b><em>${esc(cn(P[i]))}</em><small>${esc(i === 0 ? tp.legs[0].a : i === 3 ? tp.legs[2].b : PXL().local(cn(P[i])))}</small></div>`;
  const T = (i, ms) => t(P[i].tz, ms) + plus(P[i].tz, ms, ds), town = ws.reduce((n, s) => n + (s.explore >= 45 ? s.explore : 0), 0);
  const cmp = d === null ? x.noDir : d < 0 ? w.less0(eur(-d)) : d > 0 ? w.more0(eur(d)) : w.same0;
  return `<section class="twf" aria-label="${esc(x.fullH(cn(D)))}"><div class="twf-h"><h3>${esc(x.fullH(cn(D)))}</h3><p>${esc(x.fullS)}</p></div>
   <div class="twf-k"><div class="${d !== null && d < 0 ? 'good' : ''}"><small>${esc(x.kP)}</small><b>${eur(tp.price)}</b><em>${esc(cmp)}${bagGap(tp, dir) ? ', ' + esc(FRX().noHold('direct')) : ''}</em></div><div><small>${esc(x.kD)}</small><b>${hm(tp.dur)}</b><em>${esc(dDur ? x.dirT(hm(dDur)) : '')}</em></div><div><small>${esc(x.kT)}</small><b>${hm(town)}</b><em>${esc(x.kTs)}</em></div><div><small>${esc(x.kB)}</small><b>${esc(tp.sep ? x.sep : x.one1)}</b><em>${esc(tp.sep ? x.sepS : x.oneS)}</em><em>${esc(bagSay(tp.bag))}</em></div></div>
   <div class="tl"><div class="track xb full" role="group" aria-label="${esc(x.aria(P.map(cn).join(', ')))}">${track}</div><div class="ticks t4">${tk(0, '', T(0, tp.legs[0].dep))}${tk(1, T(1, tp.legs[0].arr), T(1, tp.legs[1].dep))}${tk(2, T(2, tp.legs[1].arr), T(2, tp.legs[2].dep))}${tk(3, T(3, tp.legs[2].arr), '')}</div>${barHint()}</div>
   ${twTimes(it)}
   <div class="twf-h twx"><h3>${esc(x.expH)}</h3><p>${esc(x.expS)}</p></div>${twTabs(it)}</section>`;
}

/* ---------- opening and closing ---------- */
(() => {
  let tm = 0, ptr = 'mouse';
  /* a short pause before the bar opens, so the whole trip can be read first; shorter between two parts of an open bar, none with reduced motion */
  const pause = open => calm() ? 0 : open ? 260 : 480;
  const set = (tr, s) => { if (!tr) return; hideTip(); tr.classList.toggle('tgo', !!s); for (const c of tr.children) c.classList.toggle('on', c === s); if (!s) tr.querySelectorAll('.tb-go.one').forEach(g => { g.classList.remove('one'); g.querySelectorAll('.sel').forEach(y => y.classList.remove('sel')); }); };
  const segOf = e => { const s = e.target.closest && e.target.closest('.track.xb>div'); return s || null; };
  document.addEventListener('pointerdown', e => { ptr = e.pointerType || 'mouse'; }, true);
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return; const s = segOf(e), open = document.querySelector('.track.xb.tgo');
    clearTimeout(tm);
    if (s) { if (!s.classList.contains('on')) tm = setTimeout(() => { if (open && open !== s.parentNode) set(open, null); set(s.parentNode, s); }, pause(open === s.parentNode)); }
    else if (open && !(open.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))) tm = setTimeout(() => set(open, null), 160);
  });
  document.addEventListener('click', e => {
    const s = segOf(e); if (ptr === 'touch') clearTimeout(tm); if (!s) { if (ptr === 'touch') set(document.querySelector('.track.xb.tgo'), null); return; }
    if (e.target.closest('button')) return; const tr = s.parentNode, shut = s.classList.contains('on');
    if (ptr !== 'touch') { if (!shut) { clearTimeout(tm); tm = setTimeout(() => set(tr, s), pause(tr.classList.contains('tgo'))); } return; }
    if (shut) { set(tr, null); return; }
    tm = setTimeout(() => { set(tr, s); setTimeout(() => { if (tr.classList.contains('tgo')) tr.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' }); }, calm() ? 0 : 720); }, pause(tr.classList.contains('tgo')));
  });
  document.addEventListener('focusin', e => { const s = segOf(e); if (s && e.target === s && s.matches(':focus-visible')) set(s.parentNode, s); });
  document.addEventListener('focusout', e => { const s = segOf(e); if (s && s.matches('.on') && !(e.relatedTarget && s.parentNode.contains(e.relatedTarget)) && !s.parentNode.matches(':hover') && ptr !== 'touch') set(s.parentNode, null); });
})();
