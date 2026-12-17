/* LayGo Live: the layover on the day. One screen: what to do now, when to leave, and a plan that
   shrinks itself when the first flight is late. Opened from a layover, shareable as a link (?live=…).
   Inserted into app.js scope by build.py */
const LVT = {
  fr: {
    title: 'LayGo Live', back: '← Retour', share: 'Copier le lien', shared: 'Lien copié ✓', ics: 'Ajouter au calendrier', home: 'Me ramener à l’aéroport ↗',
    preview: d => `Aperçu : ton escale est le ${d}. Fais glisser pour voir ta journée.`, previewAt: 'Heure simulée', live: 'En direct',
    late: 'Premier vol en retard ?', onTime: 'À l’heure', lateBy: m => `+${m} min`,
    adj: (m, l) => l ? `Plan ajusté pour ${m} min de retard : ${l} retiré${l.includes(',') ? 's' : ''}, le déjeuner reste.` : `${m} min de retard : tout tient encore, juste plus tard.`,
    tooShort: 'Avec ce retard, sortir n’en vaut plus la peine : reste côté aéroport et profite d’un bon café.',
    s: {
      pre: (ap, tm) => `Atterrissage à ${ap} à ${tm}`, preS: c => `Dans ${c}. Ton plan est prêt.`,
      toTown: h => `Direction le centre`, toTownS: (h, tm) => `${h}. Ton plan commence à ${tm}.`,
      town: c => `Quitte le centre dans ${c}`, townS: tm => `Au plus tard à ${tm}.`,
      now: (n, tm) => `Maintenant : ${n}, jusqu’à ${tm}`, next: (n, tm, mv) => `Ensuite : ${n} à ${tm} · ${mv}`,
      back: tm => `Repars maintenant`, backS: (ap, tm) => `Tu seras à ${ap} vers ${tm}.`,
      gate: (f, tm) => `À l’aéroport : vol ${f} à ${tm}`, gateS: 'Garde un œil sur les écrans pour ta porte.',
      done: c => `Bon vol vers ${c} ✈`, doneS: 'Ta ville en plus est dans la poche.'
    },
    seg: ['Vers le centre', 'En ville', 'Retour', 'Aéroport'], leaveBy: tm => `Quitte le centre à ${tm}`, at: (ap, tm) => `Sois à ${ap} à ${tm}`,
    plan: 'Ton plan', icsA: c => `LayGo : explorer ${c}`, icsB: (c, ap) => `Quitter ${c} pour ${ap}`, load: 'Préparation de ton plan…', noGuide: 'Guide indisponible : tes horaires restent justes.'
  },
  en: {
    title: 'LayGo Live', back: '← Back', share: 'Copy link', shared: 'Link copied ✓', ics: 'Add to calendar', home: 'Get me back to the airport ↗',
    preview: d => `Preview: your layover is on ${d}. Slide to see your day.`, previewAt: 'Simulated time', live: 'Live',
    late: 'First flight late?', onTime: 'On time', lateBy: m => `+${m} min`,
    adj: (m, l) => l ? `Plan adjusted for a ${m} min delay: dropped ${l}, lunch kept.` : `${m} min late: everything still fits, just later.`,
    tooShort: 'With this delay, going into town is no longer worth it: stay airside and enjoy a good coffee.',
    s: {
      pre: (ap, tm) => `Landing at ${ap} at ${tm}`, preS: c => `In ${c}. Your plan is ready.`,
      toTown: h => `Head to the centre`, toTownS: (h, tm) => `${h}. Your plan starts at ${tm}.`,
      town: c => `Leave the centre in ${c}`, townS: tm => `By ${tm} at the latest.`,
      now: (n, tm) => `Now: ${n}, until ${tm}`, next: (n, tm, mv) => `Next: ${n} at ${tm} · ${mv}`,
      back: tm => `Head back now`, backS: (ap, tm) => `You will be at ${ap} around ${tm}.`,
      gate: (f, tm) => `At the airport: flight ${f} at ${tm}`, gateS: 'Watch the screens for your gate.',
      done: c => `Have a good flight to ${c} ✈`, doneS: 'One more city in the bag.'
    },
    seg: ['To the centre', 'In town', 'Back', 'Airport'], leaveBy: tm => `Leave the centre at ${tm}`, at: (ap, tm) => `Be at ${ap} by ${tm}`,
    plan: 'Your plan', icsA: c => `LayGo: explore ${c}`, icsB: (c, ap) => `Leave ${c} for ${ap}`, load: 'Getting your plan ready…', noGuide: 'Guide unavailable: your times are still right.'
  }
};
let LIVE = null;
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const lvPack = it => ({ h: it.hub, s0: it.s0, s1: it.s1, tr: it.tr, buf: it.buf, ex: it.exit, c: it.city, e: it.explore, p: it.price, b: it.book || '', d: it.D ? it.D.c : last && last.D ? last.D.c : '', m: it.mode || '', l: it.legs.map(l => ({ a: l.a, b: l.b, dep: l.dep, arr: l.arr, car: l.car, fn: l.fn || '', dur: l.dur })) });
const lvItem = P => ({ hub: P.h, s0: P.s0, s1: P.s1, tr: P.tr, buf: P.buf, exit: P.ex, city: P.c, explore: P.e, price: P.p, book: P.b, legs: P.l, dest: P.d, days: [], mode: P.m || null });
const lvURL = it => `${location.origin}${location.pathname}?live=${b64e(JSON.stringify(lvPack(it)))}#${lang}`;

function openLive(it, fromLink) {
  const H = A(it.hub); if (!H) return;
  const now = Date.now(), lv = it.legs[1].dep;
  const inWindow = now > it.legs[0].dep - 6 * 36e5 && now < lv + 36e5;
  LIVE = { it, H, delay: 0, clock: inWindow ? null : it.s0 + 100 * 60000, d: null, map: null, mapKey: '', url: lvURL(it) };
  let el = document.getElementById('lgLive');
  if (!el) { el = document.createElement('div'); el.id = 'lgLive'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); el.addEventListener('click', liveClick); el.addEventListener('input', liveInput); }
  el.style.cssText = cityCss(H.c); el.hidden = false; document.body.classList.add('liveon');
  if (!fromLink) { try { history.pushState({ lg: 'live' }, '', LIVE.url.replace(location.origin, '')); } catch (e) { } }
  liveRender();
  guideLoad(H.c).then(d => { if (LIVE && LIVE.H === H) { LIVE.d = d; liveRender(); } });
  clearInterval(LIVE.tick); LIVE.tick = setInterval(() => { if (LIVE && LIVE.clock == null) liveRender(); }, 30000);
  const x = el.querySelector('.lv-back'); if (x) x.focus({ preventScroll: true });
}
function closeLive(fromPop) {
  const el = document.getElementById('lgLive'); if (!el || el.hidden) return;
  if (LIVE) { clearInterval(LIVE.tick); if (LIVE.map) { try { LIVE.map.remove(); } catch (e) { } } }
  LIVE = null; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('liveon');
  if (!fromPop) { if (history.state && history.state.lg === 'live') history.back(); else { try { history.replaceState(null, '', location.pathname + '#' + lang); } catch (e) { } } }
}
addEventListener('popstate', () => { if (LIVE && !(history.state && history.state.lg === 'live')) closeLive(true); });

function livePlan(delay) {
  const { it, H, d } = LIVE; if (!d || d === 'err' || d instanceof Promise) return null;
  const x = { ...it, s0: it.s0 + delay * 60000, city: it.city - delay };
  if (x.city < 50) return { short: true, x, steps: [] };
  try { const P = gPlan(d, x, H); return { x, ...P }; } catch (e) { return null; }
}
function liveRender() {
  const el = document.getElementById('lgLive'); if (!el || !LIVE) return;
  const X = LVT[lang], S = X.s, { it, H } = LIVE, tz = H.tz, l1 = it.legs[0], l2 = it.legs[1], dl = LIVE.delay * 60000;
  const arr = l1.arr + dl, s0 = it.s0 + dl, s1 = it.s1, bA = s1 + it.tr * 60000, dep = l2.dep;
  const now = LIVE.clock != null ? LIVE.clock : Date.now(), tt = ms => t(tz, ms), cd = ms => hm(Math.max(0, Math.round(ms / 60000)));
  const P = livePlan(LIVE.delay), P0 = LIVE.delay ? livePlan(0) : null, gone = P && P0 ? P0.steps.filter(s => s.type === 'sight' && !P.steps.some(q => q.type === 'sight' && q.s.n === s.s.n)).map(s => s.s.n) : [];
  const g = GL[lang], mvT = (m, k) => k <= 1.5 ? g.walk(hm(m)) : g.transit(hm(m));
  const short = P && P.short;
  /* where are we in the day */
  let ph, big, sub, cur = -1, urgent = false;
  if (now < arr) { ph = 'pre'; big = S.pre(l1.b, tt(arr)); sub = S.preS(cd(arr - now)); }
  else if (short && now < dep) { ph = 'gate'; big = S.gate(`${l2.car} ${l2.fn}`.trim(), tt(dep)); sub = X.tooShort; }
  else if (now < s0) { ph = 'to'; big = S.toTown(); sub = S.toTownS(tmBy(it), tt(s0)); }
  else if (now < s1) {
    ph = 'town'; urgent = s1 - now < 30 * 60000; big = S.town(cd(s1 - now)); sub = S.townS(tt(s1));
    if (P && P.steps) { cur = P.steps.findIndex(s => now >= s.arrive && now < s.leave); const nx = P.steps.find(s => s.arrive > now);
      const nm = s => s.type === 'meal' ? (s.place ? g.mealAt[s.kind](s.place.n) : s.near ? g.mealNear[s.kind](s.near) : g.meals[s.kind]) : s.s.n;
      if (cur >= 0) sub = S.now(nm(P.steps[cur]), tt(P.steps[cur].leave)) + (nx ? '. ' + S.next(nm(nx), tt(nx.arrive), mvT(nx.mv || 5, nx.k != null ? nx.k : nx.mk || 1)) : '');
      else if (nx) sub = S.next(nm(nx), tt(nx.arrive), mvT(nx.mv || 5, nx.k != null ? nx.k : nx.mk || 1)); }
  }
  else if (now < bA) { ph = 'back'; urgent = true; big = S.back(); sub = S.backS(l2.a, tt(bA)); }
  else if (now < dep) { ph = 'gate'; big = S.gate(`${l2.car} ${l2.fn}`.trim(), tt(dep)); sub = S.gateS; }
  else { ph = 'done'; big = S.done(it.dest ? cn(A(it.dest) || { city: it.dest, cityEN: it.dest }) : ''); sub = S.doneS; }
  /* the day as one bar */
  const a0 = arr, a1 = dep, W = a1 - a0, pc = v => Math.max(0, Math.min(100, (v - a0) / W * 100));
  const segs = short ? [[a0, a1, 3]] : [[a0, s0, 0], [s0, s1, 1], [s1, bA, 2], [bA, a1, 3]];
  const bar = `<div class="lv-bar" role="img" aria-label="${esc(X.seg.join(', '))}">${segs.map(([a, b, k]) => `<i class="k${k}" style="flex:${Math.max(1, b - a)} 1 0">${(b - a) / W > .14 ? `<span>${esc(X.seg[k])}</span>` : ''}</i>`).join('')}${now >= a0 && now <= a1 ? `<b class="lv-now" style="left:${pc(now)}%"></b>` : ''}</div>
    <div class="lv-ticks"><span>${tt(a0)} ${esc(l1.b)}</span>${short ? '' : `<span class="m">${tt(s0)} → ${tt(s1)}</span>`}<span>${tt(a1)} ✈</span></div>`;
  const preview = LIVE.clock != null;
  const dateL = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(it.s0));
  const KEY = P && P.steps && P.steps.length ? gHeroes(P) : [];
  const rows = !P ? `<p class="lv-note">${esc(LIVE.d === 'err' ? X.noGuide : X.load)}</p>` : short ? '' : `<ol class="lv-plan">${P.steps.map((s, i) => {
      const name = s.type === 'meal' ? (s.place ? g.mealAt[s.kind](s.place.n) : s.near ? g.mealNear[s.kind](s.near) : g.meals[s.kind]) : s.s.n;
      const st = (now >= s.leave ? 'done' : i === cur ? 'cur' : '') + (s.type === 'meal' ? ' meal' : KEY.includes(s.s.n) ? ' key' : '');
      const ll = s.type === 'meal' ? s.place : s.s, q = ll ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ll.n)}%20${(+ll.lat).toFixed(5)}%2C${(+ll.lon).toFixed(5)}` : '';
      const pic = s.type !== 'meal' && KEY.includes(s.s.n) && s.s.img ? `<span class="lk-im"><img src="${esc(gim(s.s.img))}" alt="" loading="lazy" referrerpolicy="no-referrer"><em>★ ${esc(g.must)}</em></span>` : '';
      return `<li class="${st}"><span class="lt">${tt(s.arrive)}</span><span class="ld"></span><div>${pic}<b>${q ? `<a href="${esc(q)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : esc(name)}</b><small>${s.type === 'meal' ? esc(g.stay(hm(s.dur))) : esc(mvT(s.mv, s.k)) + ' · ' + esc(g.stay(hm(s.v)))}</small></div></li>`; }).join('')}
      <li class="end"><span class="lt">${tt(s1)}</span><span class="ld"></span><div><b>${esc(X.leaveBy(tt(s1)))}</b><small>${esc(X.at(l2.a, tt(bA)))}</small></div></li></ol>`;
  const apLL = `${(+H.lat).toFixed(5)},${(+H.lon).toFixed(5)}`;
  el.innerHTML = `<div class="lv-in">
   <div class="lv-top"><button type="button" class="lv-back" data-lv="close">${esc(X.back)}</button><span class="lv-brand">${LOGO} <em>${esc(preview ? X.previewAt : X.live)}</em></span><button type="button" class="lv-sh" data-lv="share">${esc(X.share)}</button></div>
   <div class="lv-head"><span class="lv-city">${esc(cn(H))} · ${esc(dateL)} · ${esc(PXL().local(cn(H)))} (${tzGmt(tz, now)})</span>
    <div class="lv-card ${ph}${urgent ? ' urgent' : ''}"><span class="lv-clock">${tt(now)}</span><h2>${esc(big)}</h2><p>${esc(sub)}</p>${bar}</div></div>
   <div class="lv-acts"><a class="lv-go" href="https://www.google.com/maps/dir/?api=1&destination=${apLL}&travelmode=transit" target="_blank" rel="noopener noreferrer">${esc(X.home)}</a><button type="button" data-lv="ics">${esc(X.ics)}</button></div>
   <div class="lv-ctl">
    <div class="lv-late"><span>${esc(X.late)}</span><div class="seg2" role="group" aria-label="${esc(X.late)}">${[0, 30, 60, 90].map(m => `<button type="button" data-lvdelay="${m}" aria-pressed="${LIVE.delay === m}">${esc(m ? X.lateBy(m) : X.onTime)}</button>`).join('')}</div></div>
    ${LIVE.delay ? `<p class="lv-adj">${esc(short ? X.tooShort : X.adj(LIVE.delay, gone.join(', ')))}</p>` : ''}
    ${preview ? `<label class="lv-sim"><span>${esc(X.preview(dateL))}</span><input type="range" id="lvSim" min="${l1.arr - 30 * 60000}" max="${dep}" step="${5 * 60000}" value="${now}"></label>` : ''}
   </div>
   ${short ? '' : `<div class="lv-map" id="lvMap"></div>`}
   <section class="lv-pl"><h3>${esc(X.plan)}</h3>${P && !short && P.steps ? `<div class="gp-pace" role="group" aria-label="${esc(g.paceA)}">${Object.keys(GPACE).map(k => `<button type="button" data-gpace="${k}" aria-pressed="${(GPACE[wp.pace] ? wp.pace : 'normal') === k}">${esc(L.paces[k])}</button>`).join('')}</div>` : ''}${rows}</section>
  </div>`;
  /* map of the stops, kept between redraws */
  const mp = el.querySelector('#lvMap');
  if (mp && P && P.steps) {
    const stops = P.steps.map(s => s.type === 'meal' ? s.place : s.s).filter(Boolean).map(s => ({ lat: s.lat, lon: s.lon, nom: s.n }));
    const key = stops.map(s => s.nom).join('|') + lang;
    if (LIVE.mapBox && LIVE.mapKey === key) mp.replaceWith(LIVE.mapBox);
    else { if (LIVE.map) { try { LIVE.map.remove(); } catch (e) { } LIVE.map = null; } LIVE.mapKey = key; LIVE.mapBox = mp; const me = LIVE;
      leaflet().then(() => { if (LIVE !== me || !mp.isConnected) return; try { me.map = drawMap(mp, H, stops); } catch (e) { mp.remove(); } }).catch(() => mp.remove()); }
  }
}
function liveClick(e) {
  const b = e.target.closest('button'); if (!b || !LIVE) return;
  if (b.dataset.lvdelay != null) { LIVE.delay = +b.dataset.lvdelay; liveRender(); return; }
  const k = b.dataset.lv;
  if (k === 'close') closeLive();
  else if (k === 'share') { const ok = () => { b.textContent = LVT[lang].shared; setTimeout(() => { if (b.isConnected) b.textContent = LVT[lang].share; }, 1800); }; try { navigator.clipboard.writeText(LIVE.url).then(ok, () => prompt('', LIVE.url)); } catch (er) { prompt('', LIVE.url); } }
  else if (k === 'ics') liveICS();
}
function liveInput(e) { if (e.target.id === 'lvSim' && LIVE) { LIVE.clock = +e.target.value; liveRender(); const r = document.getElementById('lvSim'); if (r) r.focus(); } }
function liveICS() {
  const { it, H } = LIVE, X = LVT[lang], l2 = it.legs[1], s0 = it.s0 + LIVE.delay * 60000;
  const z = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), st = z(Date.now());
  const ev = (id, a, b, sum, al) => ['BEGIN:VEVENT', `UID:${id}-${it.s0}@laygo`, `DTSTAMP:${st}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:${sum}`, `DESCRIPTION:${LIVE.url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, `TRIGGER:-PT${al}M`, 'END:VALARM', 'END:VEVENT'];
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LayGo//Live//EN', ...ev('town', s0, it.s1, X.icsA(cn(H)), 10), ...ev('back', it.s1, it.s1 + it.tr * 60000, X.icsB(cn(H), l2.a), 20), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `laygo-${(H.cityEN || 'layover').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && LIVE) closeLive(); });
/* a shared Live link opens straight on the day view */
(() => { try { const q = new URLSearchParams(location.search).get('live'); if (!q) return; const it = lvItem(JSON.parse(b64d(q))); if (A(it.hub) && it.legs && it.legs.length === 2) setTimeout(() => openLive(it, true), 60); } catch (e) { } })();
