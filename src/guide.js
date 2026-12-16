/* LayGo city guide: top sights and practical tips (Wikivoyage, via /api/guide). Inserted into app.js scope by build.py */
const GL = {
  fr: {
    h: c => `Découvrir ${c}`, see: 'À voir', tips: 'Infos pratiques',
    planT: h => `Un plan prêt pour tes ${h} en ville`, planS: 'Le guide IA compose un parcours avec ces lieux, calé sur ton horloge et la météo.', planB: 'Préparer mon plan →',
    km: k => k < 1 ? 'en plein centre' : `à ${String(k).replace('.', ',')} km du centre`, load: 'Chargement du guide…',
    none: 'Le guide de la ville s’affiche sur laygo-app.netlify.app.', noSights: 'Pas encore de lieux repérés pour cette ville.',
    en: 'en anglais', cred: 'Textes : Wikivoyage (CC BY-SA). Photos : Wikimedia Commons.', src: 'Guide complet ↗',
    tip: { air: 'Aéroport → centre', time: 'À ton heure', money: 'Argent', safe: 'Sécurité', net: 'Internet', bag: 'Bagages' },
    airC: h => `Compte environ ${h} en transports jusqu’au centre.`,
    early: (a, b) => `En ville de ${a} à ${b}. Tu arrives tôt : beaucoup de musées ouvrent vers 9 h ou 10 h, commence par une balade, un marché ou un petit déjeuner.`,
    late: (a, b) => `En ville de ${a} à ${b}. Ta visite tombe le soir : vise les quartiers animés, les marchés de nuit et les points de vue éclairés.`,
    day: (a, b) => `En ville de ${a} à ${b}, en pleine journée : la plupart des sites et musées sont ouverts.`,
    leave: tm => ` Repars du centre à ${tm} au plus tard.`,
    maps: 'Ouvrir dans Maps ↗',
    readyT: 'Ton plan prêt, sans formulaire', readyS: h => `Calé sur tes ${h} en ville, avec les lieux les plus aimés et proches les uns des autres.`, readyL: (h, l) => `Calé sur tes ${h} en ville et sur tes goûts : ${l}.`, custom: 'Personnaliser avec l’IA →', route: 'Itinéraire dans Maps ↗',
    start: 'Arrivée dans le centre', meals: { lunch: 'Déjeuner : goûte un plat local dans le coin', dinner: 'Dîner : goûte un plat local dans le coin', coffee: 'Pause café ou snack local' }, end: 'Repars vers l’aéroport', walk: m => `🚶 ${m} à pied`, transit: m => `🚇 ${m} en transports`, stay: m => `${m} sur place`, free: m => `⏳ ${m} de marge en plus`, noPlan: 'Pas assez de temps pour un vrai parcours : profite d’un café près de la gare.'
  },
  en: {
    h: c => `Discover ${c}`, see: 'Top sights', tips: 'Practical tips',
    planT: h => `A ready plan for your ${h} in town`, planS: 'The AI guide builds a route with these places, set to your clock and the weather.', planB: 'Plan my hours →',
    km: k => k < 1 ? 'right in the centre' : `${k} km from the centre`, load: 'Loading the guide…',
    none: 'The city guide shows on laygo-app.netlify.app.', noSights: 'No places listed for this city yet.',
    en: 'in English', cred: 'Text: Wikivoyage (CC BY-SA). Photos: Wikimedia Commons.', src: 'Full guide ↗',
    tip: { air: 'Airport → centre', time: 'At your time', money: 'Money', safe: 'Safety', net: 'Internet', bag: 'Luggage' },
    airC: h => `Allow about ${h} by public transport to the centre.`,
    early: (a, b) => `In town from ${a} to ${b}. You arrive early: many museums open around 9 or 10, so start with a walk, a market or breakfast.`,
    late: (a, b) => `In town from ${a} to ${b}. Your visit falls in the evening: aim for lively areas, night markets and lit up viewpoints.`,
    day: (a, b) => `In town from ${a} to ${b}, in full daytime: most sights and museums are open.`,
    leave: tm => ` Leave the centre by ${tm} at the latest.`,
    maps: 'Open in Maps ↗',
    readyT: 'Your ready plan, no form to fill', readyS: h => `Set to your ${h} in town, with the best loved places close to each other.`, readyL: (h, l) => `Set to your ${h} in town and what you like: ${l}.`, custom: 'Personalise with AI →', route: 'Route in Maps ↗',
    start: 'Arrive in the centre', meals: { lunch: 'Lunch: try a local dish nearby', dinner: 'Dinner: try a local dish nearby', coffee: 'Coffee or a local snack' }, end: 'Head back to the airport', walk: m => `🚶 ${m} walk`, transit: m => `🚇 ${m} by public transport`, stay: m => `${m} there`, free: m => `⏳ ${m} of extra margin`, noPlan: 'Not enough time for a real route: enjoy a coffee near the station.'
  }
};
Object.assign(GL.fr, { must: 'Incontournable', from: p => `dès ${p}`, fc: 'Annulation gratuite', tkL: 'Billets et visites',
  tzLayH: 'Escales clés en main', tzLayS: 'Prise en charge et retour à l’aéroport inclus, calés sur ta correspondance.', tzToursH: h => `Visites guidées qui tiennent dans tes ${h}`, tzToursH2: 'Ou rejoins une visite guidée en ville', tzToursS: 'Bien notées, assez courtes pour ton temps en ville.',
  tzTr: p => `Pas envie des transports ? Transfert privé depuis l’aéroport dès ${p}`, gygS: c => `Plus d’activités à ${c} sur GetYourGuide`, gygAll: 'Tout voir sur GetYourGuide ↗', tzLoad: 'Recherche de visites qui tiennent dans ton escale…',
  tzFine: 'Prix par personne, relevés aujourd’hui chez nos partenaires ; le prix final s’affiche sur leur site. LayGo peut toucher une commission, sans frais pour toi.' });
Object.assign(GL.en, { must: 'Must see', from: p => `from ${p}`, fc: 'Free cancellation', tkL: 'Tickets & tours',
  tzLayH: 'Ready-made layover tours', tzLayS: 'Airport pickup and drop-off included, timed around your connection.', tzToursH: h => `Guided tours that fit your ${h}`, tzToursH2: 'Or join a guided tour in town', tzToursS: 'Well rated and short enough for your time in town.',
  tzTr: p => `Rather skip public transport? Private airport transfer from ${p}`, gygS: c => `More ${c} activities on GetYourGuide`, gygAll: 'See all on GetYourGuide ↗', tzLoad: 'Finding tours that fit your layover…',
  tzFine: 'Prices per person, checked today with our partners; the final price shows on their site. LayGo may earn a commission, at no extra cost to you.' });
Object.assign(GL.fr, { mealAt: { lunch: n => `Déjeuner : ${n}`, dinner: n => `Dîner : ${n}`, coffee: n => `Pause : ${n}` }, mealNear: { lunch: n => `Déjeuner dans le coin de ${n}`, dinner: n => `Dîner dans le coin de ${n}`, coffee: n => `Café près de ${n}` }, skip: 'Retirer', restore: n => `Remettre ${n} ${n > 1 ? 'étapes retirées' : 'étape retirée'}`, paceA: 'Rythme', live: 'LayGo Live' });
Object.assign(GL.en, { mealAt: { lunch: n => `Lunch: ${n}`, dinner: n => `Dinner: ${n}`, coffee: n => `Break: ${n}` }, mealNear: { lunch: n => `Lunch near ${n}`, dinner: n => `Dinner near ${n}`, coffee: n => `Coffee near ${n}` }, skip: 'Skip', restore: n => `Bring back ${n} skipped ${n === 1 ? 'stop' : 'stops'}`, paceA: 'Pace', live: 'LayGo Live' });
/* how much a plan holds, by pace: relaxed days keep 3 stops and one museum */
const GPACE = { slow: { k: 1.25, max: 3, mus: 1 }, normal: { k: 1, max: 5, mus: 1 }, brisk: { k: .85, max: 8, mus: 2 } };
const gSkipL = c => ((wp.skip || {})[c] || []);
/* drop dated sentences ("As of Sept 2021…") from the practical tips */
const gFresh = v => (String(v).match(/[^.!?]+[.!?]*\s*/g) || []).filter(x => !/\b(as of|since|until|en|depuis|jusqu)\b[^.]{0,24}\b(19\d\d|20[01]\d|202[0-3])\b/i.test(x)).join('').trim();
let GM = null;
const GI = {
  air: '<path d="M2 16l20-6-20-6 3 6zM5 10h9"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v0M18 15v0"/>',
  safe: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  net: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 20v1M15 20v1"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const GD = {};
const gKey = c => c + '|' + lang;
function guideLoad(code) {
  const k = gKey(code), v = GD[k];
  if (v) return v instanceof Promise ? v : Promise.resolve(v);
  if (!/^https?:$/.test(location.protocol)) { GD[k] = 'err'; return Promise.resolve('err'); }
  const p = fetch(`/api/guide?hub=${encodeURIComponent(code)}&lang=${lang}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined })
    .then(r => r.ok ? r.json() : 'err').catch(() => 'err').then(d => { GD[k] = d && d.sights ? d : 'err'; return GD[k]; });
  GD[k] = p; return p;
}
const gCap = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;
const gIco = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GI[k] || GI.pin}</svg>`;
/* Instant plan: the guide's best loved sights, ordered so each next one is close, timed to the layover. No AI, no form. */
const gVisit = s => /museum|musée|museo|gallery|galerie|palace|palais|castle|château|fort|cité interdite|forbidden city/i.test(s.n) ? 75 : /park|parc|garden|jardin|market|marché|souk|bazaar|square|place|street|rue|quarter|quartier|bridge|pont/i.test(s.n) ? 40 : 45;
const gKind = s => ((s.n || '').toLowerCase().match(/tower|museum|church|cathedral|temple|palace|gallery|mosque|basilica|shrine|market|park|garden|musée|museo|église|cathédrale|tour |palais|jardin|marché/) || [null])[0];
/* lunch should taste of the city: favour traditional places, skip chains and generic food */
const gEatGood = /tradition|typical|typique|local|classic|classique|famous|célèbre|institution|authentic|authentique|historic|histori|since 1|depuis 1|old.?town|home.?cook|grandmother|specialit|spécialit|schnitzel|tapas|trattoria|osteria|taverna|brasserie|bistro|beisl|izakaya|ramen|dim sum|street food|market|meyhane|lokanta|kebab|pho|dumpling/i;
const gEatBad = /generic|chain|fast.?food|franchise|international|hotel restaurant|food court|michelin|gourmet|fine dining/i;
const gMove = k => k <= 1.5 ? Math.max(5, Math.round(k / 4.5 * 60)) : Math.round(10 + k * 3.2);
/* sight photos go through Netlify's image cache, so Wikimedia sees one request per photo, not one per visitor */
const gim = u => u && /^https:\/\/(commons|upload)\.wikimedia\.org\//.test(u) ? `${IMG0}/.netlify/images?url=${encodeURIComponent(u)}&w=480&q=72` : u;
const gErr = (i, f) => i.addEventListener('error', () => { if (i.dataset.fbd === '1' && !i._fb2) { i._fb2 = 1; return; } f(); });
const gWd = a => new RegExp(a.split('|').map(x => (x.replace(/\(.*$/, '').replace(/s\?$/, '').length <= 3 ? '(?:^|[^\\p{L}])' : '') + x).join('|'), 'iu');
const GCAT = {
  art: gWd('museum|musée|museo|museu|gallery|galerie|galleria|kunst|arts?(?!\\p{L})|pinacoth|louvre|modern'),
  arch: gWd('cathedral|cathédrale|catedral|duomo|basilica|basilique|church|église|iglesia|chapel|mosque|mosquée|temple|palace|palais|palacio|castle|château|castell|tower|tour(?!\\p{L})|torre|bridge|pont|abbey|abbaye|synagogue|hall(?!\\p{L})|opera|opéra|old town|vieille ville|monument|fort(?!\\p{L})'),
  nature: gWd('park|parc|parque|garden|jardin|jardim|botanic|lake|lac(?!\\p{L})|beach|plage|playa|river|rivière|forest|forêt|hill|colline|mount|mont(?!\\p{L})|island|île|zoo|aquarium'),
  shop: gWd('market|marché|mercado|bazaar|bazar|souk|shopping|mall|street|rue(?!\\p{L})|avenue|boulevard|arcade|galleria|store|department'),
  views: gWd('view|vue|panorama|lookout|belvedere|belvédère|observ|tower|tour(?!\\p{L})|hill|colline|rooftop|skyline|mirador|miradouro|summit|sommet|deck'),
  food: gWd('market|marché|mercado|food|halles|cafe|café|bakery|brewery|tasting|chocolate|chocolat'),
  quirky: gWd('quirky|insolite|curious|curiosit|street art|graffiti|flea|puces|cemetery|cimetière|underground|souterrain|catacomb|miniature|toy|design')
};
const gLikeK = s => { const txt = s.n + ' ' + (s.d || ''); return liked().find(k => GCAT[k] && GCAT[k].test(txt)) || null; };
const gLike = s => { const ks = liked(); if (!ks.length) return 0; const txt = s.n + ' ' + (s.d || ''); return ks.reduce((t, k) => t + (GCAT[k] && GCAT[k].test(txt) ? 1 : 0), 0); };
/* ---------- partners: Viator (via /api/tours) and GetYourGuide (official widget) ---------- */
const TV = {}, GYGO = {};
const tvKey = (it, H, ss) => [H.c, Escale.localDate(H.tz, it.s0), Math.round(it.city), ss.join('|'), lang, CUR].join('#');
function toursFor(it, H, ss) {
  const k = tvKey(it, H, ss), v = TV[k];
  if (v !== undefined) return v instanceof Promise ? null : v;
  if (!/^https?:$/.test(location.protocol)) { TV[k] = 'err'; return 'err'; }
  const q = new URLSearchParams({ hub: H.c, date: Escale.localDate(H.tz, it.s0), win: String(Math.max(0, Math.round(it.lay - (it.exit || 0) - (it.buf || 0)))), town: String(Math.round(it.city)), s: ss.join('|'), lang, cur: CUR });
  TV[k] = fetch('/api/tours?' + q, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }).then(r => r.ok ? r.json() : 'err').catch(() => 'err')
    .then(d => { TV[k] = d && d.provider ? d : 'err'; gRe(); return TV[k]; });
  return null;
}
const tvImg = (u, w = 480, h = 320) => !u ? '' : u.includes('{w}') ? u.replace('{w}x{h}', `${w}x${h}`) : u;
const tvR = x => x.r ? `★ ${String(x.r.toFixed(1)).replace('.', lang === 'fr' ? ',' : '.')}${x.n ? ` <i>(${new Intl.NumberFormat(LOC()).format(x.n)})</i>` : ''}` : '';
const tvD = x => x.d == null ? '' : x.d2 && x.d2 !== x.d ? `${hm(x.d)}–${hm(x.d2)}` : hm(x.d);
function gTourCard(x) {
  const g = GL[lang], im = tvImg(x.img);
  return `<a class="tz-c" href="${esc(x.u)}" target="_blank" rel="sponsored noopener"><span class="tz-im">${im ? `<img src="${esc(im)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}${x.fc ? `<em>${esc(g.fc)}</em>` : ''}</span><span class="tz-tx"><b>${esc(x.t)}</b><span class="tz-m">${[tvR(x), tvD(x)].filter(Boolean).join(' · ')}</span><span class="tz-p">${x.p != null ? `<strong>${esc(g.from(eur(x.p)))}</strong>` : ''}<i>Viator ↗</i></span></span></a>`;
}
function gToursHtml(it, H, T) {
  const g = GL[lang], city = H.cityEN || cn(H);
  const gy = (api && api.gyg) || '', gyL = `https://www.getyourguide.com/s/?q=${encodeURIComponent(city)}${gy ? `&partner_id=${encodeURIComponent(gy)}&utm_medium=online_publisher` : ''}`;
  const gyg = `<details class="tz-gyg"${GYGO[H.c] ? ' open' : ''} data-city="${esc(city)}" data-hub="${esc(H.c)}"><summary>${esc(g.gygS(cn(H)))}</summary><div class="gyg-slot"></div><a class="tz-all" href="${esc(gyL)}" target="_blank" rel="sponsored noopener">${esc(g.gygAll)}</a></details>`;
  if (T === null) return `<section class="tz" aria-busy="true"><p class="tz-ld">${esc(g.tzLoad)}</p><div class="tz-row sk">${'<span class="tz-c"><span class="tz-im"></span><span class="tz-tx"><b></b></span></span>'.repeat(3)}</div></section>`;
  const ok = T && T !== 'err', lay = ok ? T.layover || [] : [], tours = ok ? T.tours || [] : [];
  return `<section class="tz">
   ${lay.length ? `<div class="tz-h"><h4>${esc(g.tzLayH)}</h4><span>${esc(g.tzLayS)}</span></div><div class="tz-row">${lay.map(gTourCard).join('')}</div>` : ''}
   ${tours.length ? `<div class="tz-h"><h4>${esc(lay.length ? g.tzToursH2 : g.tzToursH(nb(hm(it.city))))}</h4><span>${esc(g.tzToursS)}</span></div><div class="tz-row">${tours.map(gTourCard).join('')}</div>` : ''}
   ${ok && T.transfer && T.transfer.p != null ? `<a class="tz-tr" href="${esc(T.transfer.u)}" target="_blank" rel="sponsored noopener"><span aria-hidden="true">🚕</span><span>${esc(g.tzTr(eur(T.transfer.p)))}</span><i>Viator ↗</i></a>` : ''}
   ${gyg}
   ${lay.length || tours.length ? `<p class="tz-fine">${esc(g.tzFine)}</p>` : ''}
  </section>`;
}
function gygMount(slot, city) {
  if (!slot || slot.dataset.on) return; slot.dataset.on = '1';
  const gy = (api && api.gyg) || '';
  slot.innerHTML = `<div data-gyg-href="https://widget.getyourguide.com/default/activities.frame" data-gyg-locale-code="${lang === 'fr' ? 'fr-FR' : 'en-US'}" data-gyg-widget="activities" data-gyg-number-of-items="${innerWidth < 640 ? 2 : 3}"${gy ? ` data-gyg-partner-id="${esc(gy)}"` : ''} data-gyg-q="${esc(city)}" data-gyg-currency="${esc(CUR)}"></div>`;
  const sc = document.createElement('script'); sc.async = true; sc.src = 'https://widget.getyourguide.com/dist/pa.umd.production.min.js'; if (gy) sc.setAttribute('data-gyg-partner-id', gy);
  document.body.appendChild(sc);
}
/* which stops lead the plan: the most visited sights, never more than two */
const gHeroes = P => { const S = P.steps.filter(x => x.type === 'sight'); return S.slice().sort((a, b) => ((b.s.v || 0) - (a.s.v || 0)) || (a.i - b.i)).slice(0, S.length >= 4 ? 2 : 1).map(x => x.s.n); };
function gPlan(d, it, H) {
  const C = CEN[H.cityEN] || [H.lat, H.lon], km_ = (a, b) => Escale.km({ lat: a[0], lon: a[1] }, { lat: b[0], lon: b[1] });
  const PC = GPACE[wp.pace] || GPACE.normal, SK = gSkipL(H.c); let mus = 0, nS = 0; const kinds = {};
  const S0 = d.sights.filter(s => s.lat != null && s.km != null && s.km <= 9 && s.kind !== 'do' && !SK.includes(s.n)), S = liked().length ? S0.slice(0, 10).concat(S0.slice(10).filter(s => gLike(s) > 0).slice(0, 4)) : S0.slice(0, 10);
  const end = it.s1, out = [], used = new Set(), lh = ms => { const [h, m] = t(H.tz, ms).split(':').map(Number); return h + m / 60; }; let tm = it.s0, pos = C, ate = false;
  for (;;) {
    let best = null, bs = -1e9;
    S.forEach((s, i) => {
      if (used.has(i) || (gVisit(s) >= 75 && mus >= PC.mus)) return;
      const k = km_(pos, [s.lat, s.lon]), mv = gMove(k), v = Math.max(20, Math.round(gVisit(s) * PC.k / 5) * 5), back = gMove(km_([s.lat, s.lon], C));
      const arrive = tm + mv * 60000, leave = arrive + v * 60000;
      if (leave + back * 60000 > end) return;
      const sc = (S.length - i) - mv / 8 - (v >= 75 && lh(arrive) < 9 ? 6 : 0) + gLike(s) * 4 - (gKind(s) && kinds[gKind(s)] ? 6 * kinds[gKind(s)] : 0); if (sc > bs) { bs = sc; best = { s, k, mv, v, arrive, leave, i }; }
    });
    if (!best) break;
    used.add(best.i); out.push({ type: 'sight', ...best }); tm = best.leave; pos = [best.s.lat, best.s.lon]; nS++; if (gVisit(best.s) >= 75) mus++; { const kk = gKind(best.s); if (kk) kinds[kk] = (kinds[kk] || 0) + 1; }
    if (!ate && end - tm > 100 * 60000) {
      const h = lh(tm), el = (tm - it.s0) / 60000, kind = h >= 11.25 && h <= 14.5 ? 'lunch' : h >= 18.25 && h <= 21.5 ? 'dinner' : null;
      if ((kind && el > 80) || el > 170) {
        const dur = kind ? 45 : 25, E = (d.eats || []).map(x => ({ x, k: km_(pos, [x.lat, x.lon]) })).filter(z => z.k <= 1.2 && !gEatBad.test((z.x.n || '') + ' ' + (z.x.d || ''))).sort((a, b) => (a.k - (gEatGood.test(a.x.d || '') ? .8 : 0)) - (b.k - (gEatGood.test(b.x.d || '') ? .8 : 0)))[0];
        const near = out.length ? out[out.length - 1].s : null, mv = E ? gMove(E.k) : 0;
        out.push({ type: 'meal', kind: kind || 'coffee', dur, arrive: tm + mv * 60000, leave: tm + (mv + dur) * 60000, place: E ? E.x : null, mk: E ? E.k : 0, mv, near: near && near.n });
        tm += (mv + dur) * 60000; if (E) pos = [E.x.lat, E.x.lon]; ate = true;
      }
    }
    if (nS >= PC.max) break;
  }
  const back = gMove(km_(pos, C));
  return { steps: out, home: tm + back * 60000, back, C, pts: out.filter(x => x.type === 'sight').map(x => [x.s.lat, x.s.lon]) };
}
function gPlanHtml(d, it, id, H, P, hero, T) {
  const g = GL[lang], tz = H.tz, hh = ms => hm(Math.round(ms / 60000));
  P = P || gPlan(d, it, H); hero = hero || gHeroes(P);
  if (!P.steps.length) return `<div class="gp"><div class="gp-h"><div><b>✨ ${esc(g.readyT)}</b><span>${esc(g.noPlan)}</span></div>${id != null ? `<div class="gp-a"><button type="button" class="gp-ai" data-gplan="${id}">${esc(g.custom)}</button></div>` : ''}</div></div>`;
  const ll = p => `${(+p[0]).toFixed(5)},${(+p[1]).toFixed(5)}`;
  const maps = `https://www.google.com/maps/dir/?api=1&origin=${ll(P.C)}&destination=${ll(P.C)}&travelmode=walking&waypoints=${P.pts.map(ll).join('%7C')}`;
  const mv = (m, k) => k <= 1.5 ? g.walk(hm(m)) : g.transit(hm(m));
  const mq = p => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n)}%20${(+p.lat).toFixed(5)}%2C${(+p.lon).toFixed(5)}`;
  const skip = x => `<button type="button" class="gp-x" data-gskip="${esc(H.c)}" data-n="${esc(x.s.n)}" aria-label="${esc(g.skip)}: ${esc(x.s.n)}" title="${esc(g.skip)}">✕</button>`;
  const img = (x, w) => x.s.img ? `<img src="${esc(gim(x.s.img))}" data-fb="${esc(x.s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : gIco('pin');
  const fy = x => (k => k ? ` <em class="gp-fy">${LKE[k]} ${esc(L.forYouC)}</em>` : '')(gLikeK(x.s));
  const tk = x => { const p = T && T !== 'err' && T.sights && T.sights[x.s.n]; return p ? `<a class="gp-tk" href="${esc(p.u)}" target="_blank" rel="sponsored noopener"><span class="gp-tkl">${esc(g.tkL)}</span><span class="gp-tkt">${esc(p.t)}</span><span class="gp-tkm">${[tvR(p), p.p != null ? esc(g.from(eur(p.p))) : ''].filter(Boolean).join(' · ')} <i>Viator ↗</i></span></a>` : ''; };
  const row = x => x.type === 'meal'
    ? `<li class="gp-s meal"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">${x.kind === 'coffee' ? '☕' : '🍽️'}</span><div><b>${x.place ? `<a href="${esc(mq(x.place))}" target="_blank" rel="noopener noreferrer" title="${esc(x.place.d || '')}">${esc(g.mealAt[x.kind](x.place.n))}</a>` : esc(x.near ? g.mealNear[x.kind](x.near) : g.meals[x.kind])}</b><small>${x.place && x.mv ? esc(mv(x.mv, x.mk)) + ' · ' : ''}${esc(g.stay(hm(x.dur)))}</small></div></li>`
    : hero.includes(x.s.n)
    ? `<li class="gp-s key"><span class="gp-t">${t(tz, x.arrive)}</span><div class="gp-hc"><span class="gp-hi">${img(x)}<em class="gp-must">★ ${esc(g.must)}</em></span><div class="gp-ht"><b>${esc(x.s.n)}${fy(x)}</b>${x.s.d ? `<p>${esc(gCap(x.s.d))}</p>` : ''}<small>${t(tz, x.arrive)}–${t(tz, x.leave)} · ${esc(mv(x.mv, x.k))} · ${esc(g.stay(hm(x.v)))}</small>${tk(x)}</div></div>${skip(x)}</li>`
    : `<li class="gp-s"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">${img(x)}</span><div><b>${esc(x.s.n)}${fy(x)}</b><small>${esc(mv(x.mv, x.k))} · ${esc(g.stay(hm(x.v)))}</small></div>${skip(x)}</li>`;
  const spare = it.s1 - P.home, nsk = gSkipL(H.c).length;
  const pace = `<div class="gp-pace" role="group" aria-label="${esc(g.paceA)}">${Object.keys(GPACE).map(k => `<button type="button" data-gpace="${k}" aria-pressed="${(GPACE[wp.pace] ? wp.pace : 'normal') === k}">${esc(L.paces[k])}</button>`).join('')}</div>`;
  return `<div class="gp"><div class="gp-h"><div><b>✨ ${esc(g.readyT)}</b><span>${esc(liked().length ? g.readyL(nb(hm(it.city)), liked().map(k => L.ints[k]).join(', ')) : g.readyS(nb(hm(it.city))))}</span></div><div class="gp-a"><a class="gp-map" href="${esc(maps)}" target="_blank" rel="noopener noreferrer">${esc(g.route)}</a>${id != null ? `<button type="button" class="gp-ai" data-gplan="${id}">${esc(g.custom)}</button>` : ''}</div></div>
   <div class="gp-bar">${pace}${nsk ? `<button type="button" class="gp-un" data-gunskip="${esc(H.c)}">${esc(g.restore(nsk))}</button>` : ''}</div>
   <ol class="gp-l">
    <li class="gp-s edge"><span class="gp-t">${t(tz, it.s0)}</span><span class="gp-im">🏁</span><div><b>${esc(g.start)}</b></div></li>
    ${P.steps.map(row).join('')}
    <li class="gp-s edge"><span class="gp-t">${t(tz, it.s1)}</span><span class="gp-im">✈️</span><div><b>${esc(g.end)}</b><small>${esc(mv(P.back, P.back > 12 ? 2 : 1))}${spare >= 20 * 60000 ? ' · ' + esc(g.free(hh(spare))) : ''}</small></div></li>
   </ol></div>`;
}
function gStrip(d) {
  const el = document.getElementById('phStrip'); if (!el) return;
  const S = d && d !== 'err' ? d.sights.map((s, i) => ({ s, i })).filter(x => x.s.img).slice(0, 6) : [];
  el.innerHTML = S.map(({ s, i }) => `<button type="button" class="phs-i" data-gx="${i}" title="${esc(s.n)}" aria-label="${esc(s.n)}"><img src="${esc(gim(s.img))}" data-fb="${esc(s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></button>`).join('');
  el.querySelectorAll('img').forEach(i => gErr(i, () => i.parentNode && i.parentNode.remove()));
}
function guideHtml(d, it, id, H) {
  const g = GL[lang], tz = H.tz, a = t(tz, it.s0), b = t(tz, it.s1), h0 = +a.slice(0, 2), h1 = +b.slice(0, 2);
  const loading = d == null, ok = d && d !== 'err';
  const P = it.city >= 60 && ok && d.sights.length ? gPlan(d, it, H) : null, hero = P ? gHeroes(P) : [];
  const partners = it.city >= 60 && !loading && !!(api && api.tours);
  const TT = partners ? toursFor(it, H, hero) : 'err';
  const tz_ = partners ? gToursHtml(it, H, TT) : '';
  const plan = (it.city < 60 ? '' : P ? gPlanHtml(d, it, id, H, P, hero, TT) : id != null ? `<div class="gd-plan"><div><b>${esc(g.planT(nb(hm(it.city))))}</b><span>${esc(g.planS)}</span></div><button type="button" data-gplan="${id}">${esc(g.planB)}</button></div>` : '');
  const other = ok && d.textLang !== lang ? ` <em class="gd-lang">${esc(g.en)}</em>` : '';
  let sights = '';
  if (loading) sights = `<div class="gd-row" aria-busy="true" aria-label="${esc(g.load)}">${'<div class="gd-c gd-sk"><div class="gd-im"></div><div class="gd-tx"><b></b><small></small></div></div>'.repeat(3)}</div>`;
  else if (ok && d.sights.length) sights = `<div class="gd-row">${d.sights.map(s => `<article class="gd-c"><button type="button" class="gd-in" aria-expanded="false"><span class="gd-im">${s.img ? `<img src="${esc(gim(s.img))}" data-fb="${esc(s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : gIco('pin')}</span><span class="gd-tx"><b>${esc(s.n)}</b>${s.km != null ? `<small>${esc(g.km(s.km))}</small>` : ''}${s.d ? `<span class="gd-d">${esc(gCap(s.d))}</span>` : ''}</span></button>${s.lat != null ? `<a class="gd-go" href="https://www.google.com/maps/search/?api=1&amp;query=${(+s.lat).toFixed(5)},${(+s.lon).toFixed(5)}" target="_blank" rel="noopener noreferrer">${esc(g.maps)}</a>` : ''}</article>`).join('')}</div>`;
  else if (ok) sights = `<p class="gd-note">${esc(g.noSights)}</p>`;
  const T = [];
  T.push(['air', g.airC(nb(hm(it.tr))) + (ok && d.tips.air ? ' ' + gFresh(d.tips.air) : '')]);
  T.push(['time', (h0 < 9 ? g.early(a, b) : (h0 >= 18 || h1 >= 21) ? g.late(a, b) : g.day(a, b)) + g.leave(b)]);
  if (ok) ['money', 'safe', 'net', 'bag'].forEach(k => { const v = d.tips[k] && gFresh(d.tips[k]); if (v && v.length > 20) T.push([k, v]); });
  const tlang = ok && d.tipsLang && d.tipsLang !== lang;
  const tips = `<div class="gd-tips">${T.map(([k, v], i) => `<div class="gd-t"><span class="gd-ti">${gIco(k)}</span><div><b>${esc(g.tip[k])}${tlang && i > 1 ? ` <em class="gd-lang">${esc(g.en)}</em>` : ''}</b><p>${esc(v)}</p></div></div>`).join('')}</div>`;
  return `<div class="gd-h"><h3>${esc(g.h(cn(H)))}</h3>${ok ? `<a href="${esc(d.src.url)}" target="_blank" rel="noopener noreferrer">${esc(g.src)}</a>` : ''}</div>
   ${plan}
   ${tz_}
   ${loading || (ok && d.sights.length) || ok ? `<h4>${esc(g.see)}${other}</h4>${sights}` : ''}
   <h4>${esc(g.tips)}</h4>${tips}
   ${ok ? `<p class="gd-cred">${esc(g.cred)}</p>` : d === 'err' ? `<p class="gd-cred">${esc(g.none)}</p>` : ''}`;
}
function guideMount(ph, it, id) {
  const H = A(it.hub); if (!ph || !H) return;
  const k = gKey(H.c), v = GD[k], ready = v && !(v instanceof Promise);
  ph.dataset.hub = H.c; GM = { it, id };
  ph.innerHTML = guideHtml(ready ? v : null, it, id, H); gWire(ph); if (ready) gStrip(v);
  if (!ready) guideLoad(H.c).then(d => { const el = document.getElementById('guidePh'); if (el && el.dataset.hub === H.c && gKey(H.c) === k) { el.innerHTML = guideHtml(d, it, id, H); gWire(el); gStrip(d); } });
}
function gWire(el) {
  el.querySelectorAll('.tz-gyg').forEach(dd => { const go = () => { GYGO[dd.dataset.hub] = dd.open; if (dd.open) gygMount(dd.querySelector('.gyg-slot'), dd.dataset.city); }; dd.addEventListener('toggle', go); if (dd.open) go(); });
  el.querySelectorAll('.gp-im img').forEach(i => gErr(i, () => { const s = i.parentNode; if (!s) return; i.remove(); s.innerHTML = gIco('pin'); }));
  el.querySelectorAll('.gd-im img').forEach(i => gErr(i, () => { const s = i.parentNode; if (!s) return; i.remove(); s.innerHTML = gIco('pin'); }));
}
function gRe() {
  const el = document.getElementById('guidePh'); if (!el || !GM) return; const H = A(GM.it.hub), d = GD[gKey(H.c)];
  if (d && !(d instanceof Promise)) { el.innerHTML = guideHtml(d, GM.it, GM.id, H); gWire(el); gStrip(d); }
  if (typeof liveRender === 'function') liveRender();
}
document.addEventListener('click', e => {
  const pb = e.target.closest && e.target.closest('[data-gpace],[data-gskip],[data-gunskip]');
  if (pb) {
    if (pb.dataset.gpace) wp.pace = pb.dataset.gpace;
    else if (pb.dataset.gskip) { const c = pb.dataset.gskip; wp.skip = wp.skip || {}; wp.skip[c] = [...new Set([...(wp.skip[c] || []), pb.dataset.n])]; }
    else if (wp.skip) delete wp.skip[pb.dataset.gunskip];
    saveW(); gRe(); return;
  }
  const x = e.target.closest && e.target.closest('[data-gx]');
  if (x) { const c = document.querySelectorAll('#guidePh .gd-c')[+x.dataset.gx]; if (c) { c.classList.add('open'); const ib = c.querySelector('.gd-in'); if (ib) ib.setAttribute('aria-expanded', 'true'); c.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); } return; }
  const b = e.target.closest && e.target.closest('.gd-in'); if (!b) return;
  const o = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', o);
});
