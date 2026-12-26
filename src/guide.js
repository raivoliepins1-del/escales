/* LayGo city guide: top sights and practical tips (Wikivoyage, via /api/guide). Inserted into app.js scope by build.py */
const GL = {
  fr: {
    h: c => `Découvrir ${c}`, see: 'À voir',
    planT: h => `Un plan prêt pour tes ${h} en ville`, planS: 'Le guide IA compose un parcours avec ces lieux, calé sur ton horloge et la météo.', planB: 'Préparer mon plan →',
    km: k => k < 1 ? 'en plein centre' : `à ${String(k).replace('.', ',')} km du centre`, load: 'Chargement du guide…',
    none: 'Le guide de la ville s’affiche sur laygo.fr.', noSights: 'Pas encore de lieux repérés pour cette ville.',
    en: 'en anglais', cred: 'Textes adaptés de Wikivoyage (CC BY-SA 4.0). Photos : Wikimedia Commons.', src: 'Guide complet ↗',
    tip: { air: 'Aéroport → centre', time: 'À ton heure', money: 'Argent', safe: 'Sécurité', net: 'Internet', bag: 'Bagages' },
    airC: h => `Compte environ ${h} en transports jusqu’au centre.`,
    early: (a, b) => `En ville de ${a} à ${b}. Tu arrives tôt : beaucoup de musées ouvrent vers 9 h ou 10 h, commence par une balade, un marché ou un petit déjeuner.`,
    late: (a, b) => `En ville de ${a} à ${b}. Ta visite tombe le soir : vise les quartiers animés, les marchés de nuit et les points de vue éclairés.`,
    day: (a, b) => `En ville de ${a} à ${b}, en pleine journée : la plupart des sites et musées sont ouverts.`,
    leave: tm => ` Repars du centre à ${tm} au plus tard.`,
    maps: 'Ouvrir dans Maps ↗',
    readyT: 'Ton plan prêt, sans formulaire', readyS: h => `Calé sur tes ${h} en ville, avec les lieux les plus aimés et proches les uns des autres.`, readyL: (h, l) => `Calé sur tes ${h} en ville et sur tes goûts : ${l}.`, custom: 'Personnaliser avec l’IA →', route: 'Itinéraire dans Maps ↗',
    start: 'Arrivée dans le centre', meals: { breakfast: 'Petit déjeuner en ville', free: 'Temps libre : flâne, fais une pause', night: 'Nuit de repos à ton hôtel', lunch: 'Déjeuner : goûte un plat local dans le coin', dinner: 'Dîner : goûte un plat local dans le coin', coffee: 'Pause café ou snack local' }, end: tm => `Repars vers l’aéroport à ${tm} au plus tard`, walk: m => `🚶 ${m} à pied`, transit: m => `🚇 ${m} en transports`, taxi: m => `🚕 ${m} en taxi`, stay: m => `${m} sur place`, free: m => `⏳ ${m} de marge en plus`, noPlan: 'Pas assez de temps pour un vrai parcours : profite d’un café près de la gare.'
  },
  en: {
    h: c => `Discover ${c}`, see: 'Top sights',
    planT: h => `A ready plan for your ${h} in town`, planS: 'The AI guide builds a route with these places, set to your clock and the weather.', planB: 'Plan my hours →',
    km: k => k < 1 ? 'right in the centre' : `${k} km from the centre`, load: 'Loading the guide…',
    none: 'The city guide shows on laygo.fr.', noSights: 'No places listed for this city yet.',
    en: 'in English', cred: 'Text adapted from Wikivoyage (CC BY-SA 4.0). Photos: Wikimedia Commons.', src: 'Full guide ↗',
    tip: { air: 'Airport → centre', time: 'At your time', money: 'Money', safe: 'Safety', net: 'Internet', bag: 'Luggage' },
    airC: h => `Allow about ${h} by public transport to the centre.`,
    early: (a, b) => `In town from ${a} to ${b}. You arrive early: many museums open around 9 or 10, so start with a walk, a market or breakfast.`,
    late: (a, b) => `In town from ${a} to ${b}. Your visit falls in the evening: aim for lively areas, night markets and lit up viewpoints.`,
    day: (a, b) => `In town from ${a} to ${b}, in full daytime: most sights and museums are open.`,
    leave: tm => ` Leave the centre by ${tm} at the latest.`,
    maps: 'Open in Maps ↗',
    readyT: 'Your ready plan, no form to fill', readyS: h => `Set to your ${h} in town, with the best loved places close to each other.`, readyL: (h, l) => `Set to your ${h} in town and what you like: ${l}.`, custom: 'Personalise with AI →', route: 'Route in Maps ↗',
    start: 'Arrive in the centre', meals: { breakfast: 'Breakfast in town', free: 'Free time: wander or just sit down', night: 'A night’s rest at your hotel', lunch: 'Lunch: try a local dish nearby', dinner: 'Dinner: try a local dish nearby', coffee: 'Coffee or a local snack' }, end: tm => `Leave for the airport by ${tm} at the latest`, walk: m => `🚶 ${m} walk`, transit: m => `🚇 ${m} by public transport`, taxi: m => `🚕 ${m} by taxi`, stay: m => `${m} there`, free: m => `⏳ ${m} of extra margin`, noPlan: 'Not enough time for a real route: enjoy a coffee near the station.'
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
/* French: "Flâne côté château royal", so a place name never needs its article */
function noArt(n) { return String(n || '').replace(/^(?:Le |La |Les |L['’])/, ''); }
Object.assign(GL.fr, { mealAt: { breakfast: n => `Petit déjeuner : ${n}`, lunch: n => `Déjeuner : ${n}`, dinner: n => `Dîner : ${n}`, coffee: n => `Pause : ${n}` }, mealNear: { breakfast: n => `Petit déjeuner côté ${noArt(n)}`, free: n => `Flâne côté ${noArt(n)}`, night: () => 'Nuit de repos à ton hôtel', lunch: n => `Déjeuner côté ${noArt(n)}`, dinner: n => `Dîner côté ${noArt(n)}`, coffee: n => `Café côté ${noArt(n)}` }, skip: 'Retirer', restore: n => `Remettre ${n} ${n > 1 ? 'étapes retirées' : 'étape retirée'}`, paceA: 'Rythme', live: 'LayGo Live' });
Object.assign(GL.en, { mealAt: { breakfast: n => `Breakfast: ${n}`, lunch: n => `Lunch: ${n}`, dinner: n => `Dinner: ${n}`, coffee: n => `Break: ${n}` }, mealNear: { breakfast: n => `Breakfast near ${n}`, free: n => `Wander around ${n}`, night: () => 'A night’s rest at your hotel', lunch: n => `Lunch near ${n}`, dinner: n => `Dinner near ${n}`, coffee: n => `Coffee near ${n}` }, skip: 'Skip', restore: n => `Bring back ${n} skipped ${n === 1 ? 'stop' : 'stops'}`, paceA: 'Pace', live: 'LayGo Live' });
/* how much a plan holds, by pace: the number of stops follows the hours in town, so a long day stays full even when relaxed.
   k = visit length, per = minutes of town per stop, then the length of each meal */
const GPACE = {
  slow: { k: 1.3, per: 130, min: 3, cap: 6, mus: 1, meal: { breakfast: 45, lunch: 90, coffee: 40, dinner: 105 } },
  normal: { k: 1, per: 100, min: 3, cap: 8, mus: 1, meal: { breakfast: 40, lunch: 75, coffee: 30, dinner: 90 } },
  brisk: { k: .85, per: 75, min: 4, cap: 11, mus: 2, meal: { breakfast: 30, lunch: 60, coffee: 0, dinner: 60 } }
};
const GMEAL = { breakfast: '🥐', lunch: '🍽️', dinner: '🍽️', coffee: '☕', free: '🌿', night: '🌙' };
const gSkipL = c => ((wp.skip || {})[c] || []), gPinL = c => ((wp.pin || {})[c] || []);
/* drop dated sentences ("As of Sept 2021…") from the practical tips */
const gFresh = v => (String(v).match(/[^.!?]+[.!?]*\s*/g) || []).filter(x => !/\b(as of|since|until|en|depuis|jusqu)\b[^.]{0,24}\b(19\d\d|20[01]\d|202[0-3])\b/i.test(x) && !/(\b(environ|approximately|about|toutes les|de)\s+\.|\benviron\.|\(env\. -\)|\|\})/i.test(x)).join('').trim();
/* one plain sentence per practical card. Per country: currency FR, currency EN, how to pay (c card, k cash too, a Alipay), emergency numbers (all services, or police/ambulance).
   Emergency numbers checked on gov.uk travel advice, 16 Dec 2026. */
const GCC = {};
`FR PT ES FI NL DE AT IT IE GR BE LV RE:euros:euros:c:112;IS:couronnes islandaises:Icelandic krónur:c:112;NO:couronnes norvégiennes:Norwegian kroner:c:112/113;SE:couronnes suédoises:Swedish kronor:c:112;DK:couronnes danoises:Danish kroner:c:112;PL:zlotys:Polish zloty:c:112;CZ:couronnes tchèques:Czech koruna:c:112;HU:forints:Hungarian forints:c:112;CH:francs suisses:Swiss francs:c:112;GB:livres sterling:pounds:c:999;TR:livres turques:Turkish lira:k:112;QA:riyals qatariens:Qatari riyals:c:999;AE:dirhams des Émirats:UAE dirhams:c:999/998;SG:dollars de Singapour:Singapore dollars:c:999/995;HK:dollars de Hong Kong:Hong Kong dollars:k:999;KR:wons:Korean won:c:112/119;JP:yens:Japanese yen:k:110/119;TH:bahts:Thai baht:k:191;MY:ringgits:Malaysian ringgit:k:999;IN:roupies indiennes:Indian rupees:k:112;US:dollars américains:US dollars:c:911;CA:dollars canadiens:Canadian dollars:c:911;MX:pesos mexicains:Mexican pesos:k:911;PA:dollars américains:US dollars:k:911;CO:pesos colombiens:Colombian pesos:k:123;BR:reals:Brazilian reais:c:190/192;ET:birrs:Ethiopian birr:k:911;KE:shillings kényans:Kenyan shillings:k:999;ZA:rands:South African rand:c:112;MA:dirhams marocains:Moroccan dirhams:k:190/150;EG:livres égyptiennes:Egyptian pounds:k:122/123;AU:dollars australiens:Australian dollars:c:000;CN:yuans:Chinese yuan:a:110/120;TW:dollars taïwanais:Taiwan dollars:k:110/119;AR:pesos argentins:Argentine pesos:k:911/107;CL:pesos chiliens:Chilean pesos:c:133/131;PE:soles:Peruvian soles:k:105/106;NZ:dollars néo-zélandais:New Zealand dollars:c:111;ID:roupies indonésiennes:Indonesian rupiah:k:110/118;MV:rufiyaas ou dollars américains:rufiyaa or US dollars:k:119/102;MU:roupies mauriciennes:Mauritian rupees:k:999;UZ:soums:Uzbek som:k:112;VN:dongs:Vietnamese dong:k:113/115;JO:dinars jordaniens:Jordanian dinars:k:911`
  .split(';').forEach(r => { const [c, fr, en, pay, sos] = r.trim().split(':'); c.split(' ').forEach(x => { GCC[x] = { fr, en, pay, sos: sos.split('/') }; }); });
const GEU = 'FR PT ES FI NL DE AT IT IE GR BE LV RE IS NO SE DK PL CZ HU'.split(' ');
Object.assign(GL.fr, { s1: {
  air: (by, p) => `${by}${p ? `, environ ${p} l’aller` : ''}.`,
  time: { early: b => `Les musées ouvrent souvent vers 9 h ou 10 h, et tu repars à ${b}.`, late: b => `Vise les quartiers animés le soir, et repars à ${b}.`, day: b => `Presque tout est ouvert pendant ta visite, et tu repars à ${b}.` },
  money: { c: c => `On paie en ${c}, et la carte passe presque partout.`, k: c => `On paie en ${c} : garde un peu de liquide pour les petits achats.`, a: c => `On paie en ${c}, surtout au téléphone : relie ta carte à Alipay avant de partir.` },
  safe: s => s[1] ? `Police : ${s[0]}, ambulance : ${s[1]}.` : `En cas d’urgence, compose le ${s[0]}.`,
  net: { eu: 'Ton forfait européen marche ici sans frais en plus.', cn: 'Google et WhatsApp sont bloqués : installe une eSIM de voyage avant de partir.', x: 'Installe une eSIM avant de partir, ou utilise le wifi de l’aéroport.' }
} });
Object.assign(GL.en, { s1: {
  air: (by, p) => `${by}${p ? `, about ${p} one way` : ''}.`,
  time: { early: b => `Museums often open around 9 or 10, and you head back at ${b}.`, late: b => `Aim for lively evening areas, and head back at ${b}.`, day: b => `Almost everything is open during your visit, and you head back at ${b}.` },
  money: { c: c => `You pay in ${c}, and cards work almost everywhere.`, k: c => `You pay in ${c}: keep some cash for small things.`, a: c => `You pay in ${c}, mostly by phone: link your card to Alipay before you fly.` },
  safe: s => s[1] ? `Police: ${s[0]}, ambulance: ${s[1]}.` : `In an emergency, call ${s[0]}.`,
  net: { eu: 'An EU phone plan works here at no extra cost.', cn: 'Google and WhatsApp are blocked: set up a travel eSIM before you fly.', x: 'Set up an eSIM before you fly, or use the airport wifi.' }
} });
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
  /* the guides are ready made files on the site; the server builds one only when a file is missing */
  const lg = lang, live = () => fetch(`/api/guide?hub=${encodeURIComponent(code)}&lang=${lg}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }).then(r => r.ok ? r.json() : 'err');
  const p = fetch(`/guides/${encodeURIComponent(code)}.${lg}.json`).then(r => r.ok ? r.json() : live()).catch(live).catch(() => 'err').then(d => { GD[k] = d && d.sights ? d : 'err'; return GD[k]; });
  GD[k] = p; return p;
}
const gCap = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;
const gIco = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GI[k] || GI.pin}</svg>`;
/* Instant plan: the guide's best loved sights, ordered so each next one is close, timed to the layover. No AI, no form. */
/* names are translated, so the original one is kept in o and read too */
const gNm = s => (s.n || '') + ' ' + (s.o || '');
const gVisit = s => s.vi ? s.vi : /museum|musée|museo|gallery|galerie|palace|palais|castle|château|fort|cité interdite|forbidden city/i.test(gNm(s)) ? 75 : /park|parc|garden|jardin|market|marché|souk|bazaar|square|place|street|rue|quarter|quartier|bridge|pont/i.test(gNm(s)) ? 40 : 45;
const gKind = s => (gNm(s).toLowerCase().match(/tower|museum|church|cathedral|temple|palace|gallery|mosque|basilica|shrine|market|park|garden|musée|museo|église|cathédrale|tour |palais|jardin|marché/) || [null])[0];
/* lunch should taste of the city: favour traditional places, skip chains and generic food */
const gEatGood = /tradition|typical|typique|local|classic|classique|famous|célèbre|institution|authentic|authentique|historic|histori|since 1|depuis 1|old.?town|home.?cook|grandmother|specialit|spécialit|schnitzel|tapas|trattoria|osteria|taverna|brasserie|bistro|beisl|izakaya|ramen|dim sum|street food|market|meyhane|lokanta|kebab|pho|dumpling/i;
const gEatBad = /generic|chain|fast.?food|franchise|international|hotel restaurant|food court|michelin|gourmet|fine dining/i;
/* the budget counts for the whole day, as in the iPhone app: how far you walk, taxis between stops, and which sights come first */
const gWalk = () => ({ low: 1.8, high: 1.2 })[wp.budget] || 1.5, gTaxi = k => wp.budget === 'high' && k > gWalk();
const gMove = k => k <= gWalk() ? Math.max(5, Math.round(k / 4.5 * 60)) : gTaxi(k) ? Math.round(6 + k * 2.6) : Math.round(10 + k * 3.2);
const gGo = (m, k) => GL[lang][k <= gWalk() ? 'walk' : gTaxi(k) ? 'taxi' : 'transit'](hm(m));
/* sights that usually sell tickets: the guides give no prices, so this goes by the kind of place */
const gTicket = s => s.pr != null ? s.pr > 0 : gVisit(s) >= 75 || gHigh(s) || /tower|tour(?!\p{L})|torre|observ|deck|zoo|aquarium|cable car|téléphérique|opera|opéra/iu.test(gNm(s));
/* on a small budget what is free comes first, and a dear ticket goes last */
const gPurse = s => gTicket(s) ? ({ low: s.pr != null && s.pr <= 8 ? -1 : s.r && s.r < 3 ? -3 : -7, high: 2 })[wp.budget] || 0 : wp.budget === 'low' && s.pr === 0 ? 2 : 0;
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
const gLikeK = s => { const txt = gNm(s) + ' ' + (s.d || ''); return liked().find(k => GCAT[k] && GCAT[k].test(txt)) || null; };
const gLike = s => { const ks = liked(); if (!ks.length) return 0; const txt = gNm(s) + ' ' + (s.d || ''); return ks.reduce((t, k) => t + (GCAT[k] && GCAT[k].test(txt) ? 1 : 0), 0); };
/* ---------- partners: Viator (via /api/tours) and GetYourGuide (official widget) ---------- */
const TV = {}, GYGO = {};
const tvH = (H, ms) => { const [h, m] = t(H.tz, ms).split(':').map(Number); return Math.round((h + m / 60) * 10) / 10; };
const tvKey = (it, H, ss, at) => [it.s0, (at || []).join('|'), H.c, Escale.localDate(H.tz, it.s0), Math.round(it.city), ss.join('|'), lang, CUR].join('#');
function toursFor(it, H, ss, at) {
  const k = tvKey(it, H, ss, at), v = TV[k];
  if (v !== undefined) return v instanceof Promise ? null : v;
  if (!/^https?:$/.test(location.protocol)) { TV[k] = 'err'; return 'err'; }
  const q = new URLSearchParams({ hub: H.c, date: Escale.localDate(H.tz, it.s0), win: String(Math.max(0, Math.round(it.lay - (it.exit || 0) - (it.buf || 0)))), town: String(Math.round(it.city)), s: ss.join('|'), st: (at || []).join('|'), a: String(tvH(H, it.s0)), b: String(Math.round((tvH(H, it.s0) + (it.s1 - it.s0) / 36e5) * 10) / 10), lang, cur: CUR });
  TV[k] = fetch('/api/tours?' + q, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }).then(r => r.ok ? r.json() : 'err').catch(() => 'err')
    .then(d => { TV[k] = d && d.provider ? d : 'err'; gRe(); return TV[k]; });
  return null;
}
/* partner photos and airline logos go through our own address, so their hosts never see the visitor's IP address */
const viaUs = u => /^https:\/\/([\w-]+\.)*(tripadvisor\.com|viator\.com|tacdn\.com|avs\.io)\//.test(u) ? `${IMG0}/.netlify/images?url=${encodeURIComponent(u)}&q=75` : '';
const tvImg = (u, w = 480, h = 320) => !u ? '' : viaUs(u.includes('{w}') ? u.replace('{w}x{h}', `${w}x${h}`) : u);
const tvR = x => x.r ? `★ ${String(x.r.toFixed(1)).replace('.', lang === 'fr' ? ',' : '.')}${x.n ? ` <i>(${new Intl.NumberFormat(LOC()).format(x.n)})</i>` : ''}` : '';
const tvD = x => x.d == null ? '' : x.d2 && x.d2 !== x.d ? `${hm(x.d)}–${hm(x.d2)}` : hm(x.d);
function gTourCard(x) {
  const g = GL[lang], im = tvImg(x.img);
  return `<a class="tz-c" href="${esc(x.u)}" target="_blank" rel="sponsored noopener"><span class="tz-im">${im ? `<img src="${esc(im)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}${x.fc ? `<em>${esc(g.fc)}</em>` : ''}</span><span class="tz-tx"><b>${esc(x.t)}</b><span class="tz-m">${[tvR(x), tvD(x), x.lay ? esc(CL().tourL) : ''].filter(Boolean).join(' · ')}</span><span class="tz-p">${x.p != null ? `<strong>${esc(g.from(eur(x.p)))}</strong>` : ''}<i>Viator ↗</i></span></span></a>`;
}
function gToursHtml(it, H, T) {
  const g = GL[lang], city = H.cityEN || cn(H);
  const gy = (api && api.gyg) || '', gyL = `https://www.getyourguide.com/s/?q=${encodeURIComponent(city)}${gy ? `&partner_id=${encodeURIComponent(gy)}&utm_medium=online_publisher` : ''}`;
  const gyg = `<details class="tz-gyg"${GYGO[H.c] ? ' open' : ''} data-city="${esc(city)}" data-hub="${esc(H.c)}"><summary>${esc(g.gygS(cn(H)))}</summary><div class="gyg-slot"></div><a class="tz-all" href="${esc(gyL)}" target="_blank" rel="sponsored noopener">${esc(g.gygAll)}</a></details>`;
  if (T === null) return `<section class="tz" aria-busy="true"><p class="tz-ld">${esc(g.tzLoad)}</p><div class="tz-row sk">${'<span class="tz-c"><span class="tz-im"></span><span class="tz-tx"><b></b></span></span>'.repeat(3)}</div></section>`;
  /* cheapest first, and one airport transfer at most */
  let tr1 = 0; const tidy = l => l.filter(x => !/transfer|transfert|pick.?up|private car|chauffeur/i.test(x.t || '') || ++tr1 === 1).sort((a, b) => (a.p == null) - (b.p == null) || a.p - b.p);
  const ok = T && T !== 'err', all = ok ? tidy([...(T.layover || []).map(x => ({ ...x, lay: 1 })), ...(T.tours || [])]) : [], w = CL();
  return `<section class="tz">
   <p class="cl-wk"><b>${esc(w.walkT)}</b> ${esc(w.walkS)} <a href="https://www.google.com/search?q=${encodeURIComponent('free walking tour ' + city)}" target="_blank" rel="noopener noreferrer">${esc(w.walkB)}</a></p>
   ${all.length ? `<div class="tz-h"><h4>${esc(w.tourH)}</h4></div><div class="tz-row">${all.slice(0, 3).map(gTourCard).join('')}</div>` : ''}
   ${all.length > 3 ? `<details class="tz-more"><summary>${esc(w.tourM(all.length - 3))}</summary><div class="tz-row">${all.slice(3).map(gTourCard).join('')}</div></details>` : ''}
   ${gyg}
   ${all.length ? `<p class="tz-fine">${esc(g.tzFine)}</p>` : ''}
  </section>`;
}
function gygMount(slot, city) {
  if (!slot || slot.dataset.on) return;
  if (!lgConsent.ok()) {   // GetYourGuide sets cookies: ask first, the plain link below works without them
    slot.innerHTML = `<p class="gyg-ask">${lang === 'fr' ? 'Ces activités utilisent des cookies partenaires.' : 'These activities use partner cookies.'}<button type="button">${lang === 'fr' ? 'Choisir' : 'Choose'}</button></p>`;
    slot.querySelector('button').onclick = e => lgConsent.open(e.currentTarget);
    document.addEventListener('lgconsent', () => { if (slot.isConnected) gygMount(slot, city); }, { once: true });
    return;
  }
  slot.dataset.on = '1';
  const gy = (api && api.gyg) || '';
  slot.innerHTML = `<div data-gyg-href="https://widget.getyourguide.com/default/activities.frame" data-gyg-locale-code="${lang === 'fr' ? 'fr-FR' : 'en-US'}" data-gyg-widget="activities" data-gyg-number-of-items="${innerWidth < 640 ? 2 : 3}"${gy ? ` data-gyg-partner-id="${esc(gy)}"` : ''} data-gyg-q="${esc(city)}" data-gyg-currency="${esc(CUR)}"></div>`;
  const sc = document.createElement('script'); sc.async = true; sc.src = 'https://widget.getyourguide.com/dist/pa.umd.production.min.js'; if (gy) sc.setAttribute('data-gyg-partner-id', gy);
  document.body.appendChild(sc);
}
/* which stops lead the plan: the most visited sights, never more than two */
const gHeroes = P => { const S = P.steps.filter(x => x.type === 'sight'); return S.slice().sort((a, b) => ((a.s.r || 99) - (b.s.r || 99)) || ((b.s.v || 0) - (a.s.v || 0)) || (a.i - b.i)).slice(0, S.length >= 4 ? 2 : 1).map(x => x.s.n); };
/* when a place makes sense: museums and palaces in opening hours, churches and towers by day, streets and parks any time */
const MUST = /*@booking*/;
const gMust = (s, c) => (MUST[c] || []).some(r => new RegExp(r, 'i').test(gNm(s)));
const PXN = { fr: { must: 'Réservation obligatoire, à l’avance', hrs: 'Vérifie les horaires' }, en: { must: 'Booking required, in advance', hrs: 'Check the opening hours' } };
const gShuts = s => !!s.hr || gIndoor(s) || (!s.lit && !s.day && gVisit(s) !== 40);
const gIndoor = s => !s.lit && !s.day && (gVisit(s) >= 75 || /mausol|memorial hall|mansion|residence|résidence|hôtel particulier|cistern|citerne|aquarium|zoo|library|bibliothèque|catacomb|crypt|gruft/i.test(gNm(s)));
const gHours = (s, sun = [7.5, 17.5]) => {
  /* [earliest, latest] hour to arrive. Real opening hours when the guide has them (s.hr), and then you are out before it closes.
     Without them: halls, temples, churches and museums by day only and out by 17:00, parks while it is light, streets and squares from sunrise */
  const v = Math.min(gVisit(s), 150) / 60, up = Math.min(9, Math.max(6.5, sun[0])), nm = gNm(s);
  if (s.hr) return [Math.max(s.hr[0], s.hr[0] < 7 ? up : 0), Math.max(s.hr[0], s.hr[1] - v)];
  if (s.day || /park|parc(?!\p{L})|garden|jardin|cemetery|cimetière|beach|plage|zoo/iu.test(nm)) return [up, Math.max(up, sun[1] - Math.min(v, .75))];
  if (s.lit) return [up, 22.5];
  if (gIndoor(s) || /museum|musée|church|église|cathedral|cathédrale|basilica|basilique|temple|mosque|mosquée|shrine|sanctuaire|synagogue|chapel|chapelle|hall(?!\p{L})|abbey|abbaye|madrasa|médersa|castle|château|palace|palais|memorial(?! bridge)|mémorial|warehouse|mausol|library|bibliothèque|archives?(?!\p{L})/iu.test(nm)) return [9, 17 - v];
  if (/tower|tour(?!\p{L})|torre|observ|deck|view|vue|belv/iu.test(nm)) return [10, 20];
  return [up, gVisit(s) === 40 ? 22.5 : 21];
};
const gClosed = s => /closed to (the )?public|not open to (the )?public|headquarters of .{0,30}government|fermée? au public|siège du gouvernement/i.test(s.d || '');
/* what a day is worth: the best sights count most, every minute on the way costs, and so does waiting around */
const gWorth = P => P.steps.reduce((n, x, i) => n - (x.mv || 0) * .45 + (x.type === 'sight' ? (gPinL(P.city).includes(x.s.n) ? 60 : 0) + ([0, 60, 34, 27, 22, 18, 15][x.s.r] || (x.s.r ? 12 : 9)) + Math.min(30, gLike(x.s) * 12) - (x.s.r === 1 ? i * 2 : 0) : 0), 0) - P.back * .45 - P.idle * .08;
/* the shortest round from the centre past these places and back */
const gRound = (C, L) => {
  const D = (a, b) => Escale.km({ lat: a[0], lon: a[1] }, { lat: b[0], lon: b[1] }), at = i => i < 0 || i >= T.length ? C : [T[i].s.lat, T[i].s.lon], T = [], rest = L.slice();
  while (rest.length) { const p = at(T.length - 1), k = rest.map(x => D(p, [x.s.lat, x.s.lon])); T.push(rest.splice(k.indexOf(Math.min(...k)), 1)[0]); }
  for (let go = 1, n = 0; go && n < 20; n++) { go = 0; for (let i = 0; i < T.length - 1; i++) for (let j = i + 1; j < T.length; j++) if (D(at(i - 1), at(j)) + D(at(i), at(j + 1)) < D(at(i - 1), at(i)) + D(at(j), at(j + 1)) - .05) { T.splice(i, j - i + 1, ...T.slice(i, j + 1).reverse()); go = 1; } }
  return T.map(x => x.i);
};
function gPlan(d, it, H) {
  let P = gPlanRun(d, it, H, 0, true);
  if (!P.pts.length && !P.steps.some(x => x.kind === 'night')) { const Q = gPlanRun(d, it, H, 0, false); return Q.pts.length ? Q : P; }
  if (P.pts.length > 2) {
    /* the same day with less back and forth: count the way more, then walk the shortest round in both directions, and keep the best day */
    const n = P.pts.length; let top = gWorth(P); const see = how => { const Q = gPlanRun(d, it, H, 0, true, how), w = gWorth(Q); if (Q.pts.length >= n && w > top + 2) { top = w; P = Q; } };
    see({ way: .5 }); see({ way: 1.1 });
    const seq = gRound(P.C, P.steps.filter(x => x.type === 'sight')); see({ way: 1.1, seq }); see({ way: 1.1, seq: seq.slice().reverse() });
  }
  if (wp.pace !== 'brisk' && P.idle > 40 && P.pts.length) {
    /* spread the spare time over the day instead of leaving it all at the end */
    const Q = gPlanRun(d, it, H, Math.min(wp.pace === 'slow' ? 60 : 30, Math.floor(P.idle / P.pts.length / 5) * 5), true, P.how);
    if (Q.pts.length >= P.pts.length) P = Q;
  }
  return P;
}
/* the high viewpoints of the big cities: one a day is enough */
const gHigh = s => /world financial cent|jin ?mao|oriental pearl|shanghai tower|observation|observatory|sky ?tree|tokyo tower|shibuya sky|sky ?deck|burj khalifa|taipei 101|petronas|menara|kl tower|empire state|rockefeller|top of the rock|one world|summit one|\bthe edge\b|willis tower|360 chicago|cn tower|n seoul|namsan tower|lotte world tower|the shard|sky ?100|macau tower/i.test(gNm(s));
function gPlanRun(d, it, H, pad, hours, how = {}) {
  const C = CEN[H.cityEN] || [H.lat, H.lon], km_ = (a, b) => Escale.km({ lat: a[0], lon: a[1] }, { lat: b[0], lon: b[1] });
  const PC = GPACE[wp.pace] || GPACE.normal, SK = gSkipL(H.c), PN = gPinL(H.c), M = 60000, r5 = ms => Math.ceil(ms / 3e5) * 3e5;
  const max = Math.min(PC.cap, wp.budget === 'low' && wp.pace !== 'brisk' ? (it.city >= 600 ? 6 : 5) : 99, Math.max(PC.min, Math.round(it.city / PC.per))), musMax = PC.mus + (it.city >= 540 ? 1 : 0), kinds = {}, big_ = s => gVisit(s) >= 75 && !s.lit && !s.day;
  const S0 = d.sights.filter(s => s.lat != null && s.km != null && (s.km <= 9 || (s.r && s.km <= 16)) && s.kind !== 'do' && !s.no && !SK.includes(s.n) && !gClosed(s));
  /* where the stops were chosen by hand, a small budget never gets a ticket whose price we do not know, nor one above 15 € unless it is one of the two best sights */
  const byHand = S0.some(s => s.r), blind = s => byHand && wp.budget === 'low' && !PN.includes(s.n) && !gLike(s) && ((!s.r && s.pr == null && gTicket(s)) || (s.pr > 15 && !(s.r < 3)));
  const top = Math.max(10, (hours && it.overnight ? 2 * max : max) + 3), S = S0.slice(0, top).concat(S0.slice(top).filter((s, n, l) => PN.includes(s.n) || (liked().length && gLike(s) > 0 && l.filter(q => gLike(q) > 0).indexOf(s) < 4)));
  const end = it.s1, out = [], used = new Set(), ate = {}, lh = ms => { const [h, m] = t(H.tz, ms).split(':').map(Number); return h + m / 60; };
  const light = ms => { const s = Escale.sun ? Escale.sun(ms, H.lat, H.lon) : null; if (!s) return [10, 14]; const a = lh(s.rise), b = lh(s.set); return [a, b < a ? 24 : b]; }, wd = ms => new Date(Escale.localDate(H.tz, ms) + 'T12:00:00Z').getUTCDay();
  /* someone who heads back between 18:30 and 21:00 eats early instead of walking around hungry */
  const lastH = lh(end), din = lastH > 18.4 && lastH < 21 && end - it.s0 < 20 * 36e5 ? Math.max(17, Math.min(18.25, lastH - 2.25)) : 18.25;
  let tm = it.s0, pos = C, nS = 0, mus = 0, bank = 0, run = 0, idle = 0, lastEat = it.s0, dayS = 0;
  const near = () => { for (let i = out.length - 1; i >= 0; i--) if (out[i].type === 'sight') return out[i].s.n; return null; };
  const home = () => gMove(km_(pos, C)) * M, left = () => (end - home() - tm) / M;
  const rest = (until, kind) => { const a = r5(tm), dur = Math.round((until - a) / M); if (dur < 15) return; out.push({ type: 'meal', kind: kind || 'free', dur, arrive: a, leave: until, place: null, mk: 0, mv: 0, near: near() }); tm = until; run = 0; };
  const eat = kind => {
    /* a lunch or a dinner can shrink to fit the time left, but never under an hour */
    const big = kind === 'lunch' || kind === 'dinner', full = PC.meal[kind]; let dur = big ? Math.min(full, Math.max(60, Math.floor((left() - 15) / 5) * 5)) : full, E = fPick(d, kind, pos, out.map(o => o.place).filter(Boolean), H.c), mv = E ? gMove(E.k) : 0, a = r5(tm + mv * M);
    const over = () => a + (dur + gMove(km_([E.x.lat, E.x.lon], C))) * M > end;
    if (E && big && over()) dur = 60;
    if (E && over()) { E = null; mv = 0; a = r5(tm); }
    out.push({ type: 'meal', kind, dur, arrive: a, leave: a + dur * M, place: E ? E.x : null, alts: E ? E.alts : [], mk: E ? E.k : 0, mv, near: near() });
    tm = a + dur * M; if (E) pos = [E.x.lat, E.x.lon]; ate[kind] = 1; lastEat = tm; run = 0;
  };
  const mealDue = () => {
    const h = lh(tm), el = (tm - it.s0) / M, since = (tm - lastEat) / M, fit = k => PC.meal[k] && !ate[k] && left() > (k === 'lunch' || k === 'dinner' ? 68 : PC.meal[k] + 20);
    if (fit('breakfast') && h >= 5.5 && h < 9.25 && !dayS && it.city > 300) return 'breakfast';
    if (fit('lunch') && h >= 11.5 && h < 14.75 && el >= 45) return 'lunch';
    if (fit('dinner') && h >= din && h < 21.75 && el >= 45) return 'dinner';
    if (fit('coffee') && since >= 170 && ((h >= 9.5 && h < 11) || (h >= 14.75 && h < 17.5))) return 'coffee';
    return null;
  };
  for (let guard = 0; guard < 60; guard++) {
    const h0 = lh(tm), sleep = hours && (h0 >= 23 || h0 < 6);
    /* a night between two days in town */
    const night = () => {
      const morning = r5(tm + ((7.5 - h0 + 24) % 24) * 36e5);
      if (end - morning < 60 * M) return false;
      const first = !out.length && morning - tm < 270 * M; rest(morning, 'night'); if (first && out.length) out[0].early = 1; Object.keys(ate).forEach(k => delete ate[k]); lastEat = tm; pos = C; dayS = nS = mus = bank = 0; return true;   /* the second day has its own number of stops */
    };
    if (sleep) { if (night()) continue; break; }
    const due = mealDue(); if (due) { eat(due); continue; }
    let best = null, bs = -1e9;
    if (nS < max) S.forEach((s, i) => {
      if (used.has(i) || blind(s) || (big_(s) && mus >= musMax) || (gHigh(s) && out.some(o => o.type === 'sight' && gHigh(o.s)))) return;
      const k = km_(pos, [s.lat, s.lon]), mv = gMove(k), v0 = Math.max(20, Math.round(gVisit(s) * PC.k / 5) * 5), v = v0 + Math.min(pad, Math.round(v0 * .25 / 5) * 5), back = gMove(km_([s.lat, s.lon], C));
      let arrive = r5(tm + mv * M);
      if (s.off && s.off.includes(wd(arrive))) return;
      if (hours) { const [o, c] = gHours(s, light(arrive)), a = lh(arrive); if (a > c) return; if (a < o) { const w = (o - a) * 60; if (w > 25) return; arrive = r5(arrive + w * M - 1000); } }
      else if (gIndoor(s) && (lh(arrive) >= 22 || lh(arrive) < 7)) return;
      const leave = arrive + v * M;
      if (leave + back * M > end) return;
      const sc = (PN.includes(s.n) ? 40 : 0) + (s.r ? (s.r === 1 ? 22 : 12 - s.r) : 0) + (S.length - i) - mv * (how.way || .125) + (how.seq && how.seq.includes(i) ? 900 - 90 * how.seq.indexOf(i) : 0) + gLike(s) * 10 + gPurse(s) - (gKind(s) && kinds[gKind(s)] ? 6 * kinds[gKind(s)] : 0); if (sc > bs) { bs = sc; best = { s, k, mv, v, v0, arrive, leave, i }; }
    });
    if (best) {
      used.add(best.i); out.push({ type: 'sight', ...best }); tm = best.leave; pos = [best.s.lat, best.s.lon]; nS++; run++; dayS++;
      if (big_(best.s)) mus++; { const kk = gKind(best.s); if (kk) kinds[kk] = (kinds[kk] || 0) + 1; }
      bank += pad - (best.v - best.v0);
      if (bank >= 30 && run >= 2 && lh(tm) < 22 && lh(tm) > 5 && !mealDue() && left() > bank + 60) { rest(r5(tm) + Math.min(90, Math.round(bank / 5) * 5) * M); bank = 0; }
      continue;
    }
    /* nothing to visit right now: wait for opening time or for the next meal, if there is one before the end */
    const h = lh(tm), next = [];
    if (hours && h >= 20.5 && night()) continue;
    if (hours && nS < max && h > 5) next.push(...[Math.max(8.75, Math.min(9, light(tm)[0])), 10, 11].filter(x => h < x - .1));   /* museums open at 9, 10 or 11 */
    [['lunch', 12], ['dinner', din + .25]].forEach(([k, x]) => { if (PC.meal[k] && !ate[k] && h < x) next.push(x); });
    /* landed in the evening: dinner after a first look around */
    if (PC.meal.dinner && !ate.dinner && h >= din && h < 21 && tm - it.s0 < 45 * M) next.push(h + (45 * M - (tm - it.s0)) / 36e5 + .02);
    const n = next.length ? Math.min(...next) : null, until = n ? r5(tm + (n - h) * 36e5) : 0;
    if (!n || until <= tm || end - home() - until < 45 * M) {
      /* an evening with nothing left to see, and a morning in town after it: to bed at 22:15, up at 7:30, then the second day */
      const bed = tm + (22.25 - h) * 36e5;
      if (hours && h >= 17 && h < 20.5 && end - bed > 11 * 36e5) { rest(r5(bed)); if (tm < bed) tm = r5(bed); continue; }
      break;
    }
    idle += (until - tm) / M; const b = tm; rest(until); if (tm === b) tm = until;
  }
  const back = gMove(km_(pos, C)), lastT = end - back * M, spare = (lastT - tm) / M; idle += Math.max(0, spare);
  if (spare >= 25) {
    /* the streets go quiet around 22:15: with more than three hours to go you sleep, with less you go back to the airport */
    const until = Math.floor(lastT / 3e5) * 3e5, hN = lh(tm), n0 = hN >= 22 || hN < 5.5 ? tm : hN >= 17 ? r5(tm + (22.25 - hN) * 36e5) : 0;
    if (n0 && until - n0 >= 200 * M) { if (n0 > tm) rest(n0); rest(until, 'night'); }
    else { const late = hN >= 22 || hN < 5.5; rest(until); if (late && out.length) out[out.length - 1].late = 1; }
  }
  /* two breaks in a row are one break */
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if (a.type === 'meal' && b.type === 'meal' && a.kind === 'free' && b.kind === 'free') { a.leave = b.leave; a.dur = Math.round((b.leave - a.arrive) / M); out.splice(i, 1); } }
  return { how, city: H.c, steps: out, home: tm + back * M, back, C, idle, pts: out.filter(x => x.type === 'sight').map(x => [x.s.lat, x.s.lon]) };
}
function gPlanHtml(d, it, id, H, P, hero, T) {
  const g = GL[lang], tz = H.tz;
  P = P || gPlan(d, it, H); hero = hero || gHeroes(P);
  if (!P.steps.length) return `<div class="gp"><div class="gp-h"><div><b>✨ ${esc(g.readyT)}</b><span>${esc(g.noPlan)}</span></div>${id != null ? `<div class="gp-a"><button type="button" class="gp-ai" data-gplan="${id}">${esc(g.custom)}</button></div>` : ''}</div></div>`;
  const ll = p => `${(+p[0]).toFixed(5)},${(+p[1]).toFixed(5)}`;
  const maps = `https://www.google.com/maps/dir/?api=1&origin=${ll(P.C)}&destination=${ll(P.C)}&travelmode=walking&waypoints=${P.pts.map(ll).join('%7C')}`;
  const mv = gGo;
  const mq = p => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n)}%20${(+p.lat).toFixed(5)}%2C${(+p.lon).toFixed(5)}`;
  const skip = x => `<button type="button" class="gp-x" data-gskip="${esc(H.c)}" data-n="${esc(x.s.n)}" aria-label="${esc(g.skip)}: ${esc(x.s.n)}" title="${esc(g.skip)}">✕</button>`;
  const img = x => x.s.img ? `<img src="${esc(gim(x.s.img))}" data-fb="${esc(x.s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : gIco('pin');
  const w = CL(), tk = x => { if (gMust(x.s, H.c)) return ''; const p = T && T !== 'err' && T.sights && T.sights[x.s.o || x.s.n], cap = { low: 20, mid: 45 }[wp.budget || 'mid']; return p && (!cap || (p.p != null && p.p <= cap && !/privat|privé/i.test(p.t))) ? `<a class="gp-tk" href="${esc(p.u)}" target="_blank" rel="sponsored noopener"><span class="gp-tkl">${esc(g.tkL)}</span><span class="gp-tkt">${esc(p.t)}</span><span class="gp-tkm">${[tvR(p), p.p != null ? esc(g.from(eur(p.p))) : ''].filter(Boolean).join(' · ')} <i>Viator ↗</i></span></a>` : ''; };
  const nt = x => gMust(x.s, H.c) ? `<em class="gp-nt must">${esc(PXN[lang].must)}</em>` : '';
  const why_ = x => x.s.w ? `<p class="gp-w">${esc(euIn(x.s.w))}</p>` : '', pr = x => { const p_ = prTag(x.s); return p_ ? `<i class="gp-pr${x.s.pr === 0 || (!gTicket(x.s) && x.s.pr == null) ? ' fr' : ''}">${esc(p_)}</i>` : ''; };
  const when = x => `<small>${t(tz, x.arrive)} to ${t(tz, x.leave)} · ${esc(mv(x.mv, x.k))}</small>`.replace(' to ', lang === 'fr' ? ' à ' : ' to ');
  const fbed = freeBed(it), night = x => `<li class="gp-s night"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">🌙</span><div><b>${esc(w.sleep)}</b><small>${esc(fbed ? w.sleepF(fbed) : w.sleepB(eu(HOSTEL[H.c] || 25)))}</small></div></li>`;
  const early = x => `<li class="gp-s night"><span class="gp-t">${t(tz, it.s0 - it.tr * 6e4)}</span><span class="gp-im">🌙</span><div><b>${esc(w.early)}</b><small>${esc(w.earlyS(t(tz, x.leave - it.tr * 6e4)))}</small></div></li>`;
  const lateB = x => `<li class="gp-s night"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">🌙</span><div><b>${esc(w.lateB)}</b><small>${esc(w.lateS)}</small></div></li>`;
  const row = x => x.early ? '' : x.late ? lateB(x) : x.type === 'meal' && x.kind === 'night' ? night(x) : x.type === 'meal' && x.place && fSrc(x.place) ? fMeal(x, tz, H, mv) : x.type === 'meal'
    ? `<li class="gp-s meal k-${x.kind}"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">${GMEAL[x.kind]}</span><div><b>${x.place ? `<a href="${esc(mq(x.place))}" target="_blank" rel="noopener noreferrer" title="${esc(x.place.d || '')}">${esc(g.mealAt[x.kind](x.place.n))}</a> ${fPrice(x.place)}` : esc(x.near ? g.mealNear[x.kind](x.near) : g.meals[x.kind])}</b><small>${x.place && x.mv ? esc(mv(x.mv, x.mk)) + ' · ' : ''}${esc(hm(x.dur))}</small></div></li>`
    : hero.includes(x.s.n) && x.s.img
    ? `<li class="gp-s key"><span class="gp-t">${t(tz, x.arrive)}</span><div class="gp-hc"><span class="gp-hi">${img(x)}</span><div class="gp-ht"><b>${esc(x.s.n)}</b>${why_(x)}${when(x)}<span class="gp-r">${pr(x)}${nt(x)}</span>${tk(x)}</div></div>${skip(x)}</li>`
    : `<li class="gp-s"><span class="gp-t">${t(tz, x.arrive)}</span><span class="gp-im">${img(x)}</span><div><b>${esc(x.s.n)}</b>${why_(x)}${when(x)}<span class="gp-r">${pr(x)}${nt(x)}</span></div>${skip(x)}</li>`;
  const nsk = gSkipL(H.c).length;
  const pace = `<div class="gp-pace" role="group" aria-label="${esc(g.paceA)}">${Object.keys(GPACE).map(k => `<button type="button" data-gpace="${k}" aria-pressed="${(GPACE[wp.pace] ? wp.pace : 'normal') === k}">${esc(L.paces[k])}</button>`).join('')}</div>`;
  /* the first three stops, then the rest of the day on demand; one button to change anything */
  let n3 = 0; const cutAt = P.steps.findIndex(x => x.type === 'sight' && ++n3 === 3), cut = cutAt >= 0 && P.steps.length - cutAt > 2 && !FOPEN.has('day');
  const rows = P.steps.map((x, i) => cut && i > cutAt ? row(x).replace('<li class="', '<li hidden class="') : row(x)).join('');
  return `<div class="gp">${bookFirst(P, H, T)}
   <ol class="gp-l${cut ? ' cut' : ''}">
    ${P.steps[0].early ? early(P.steps[0]) : ''}<li class="gp-s edge"><span class="gp-t">${t(tz, P.steps[0].early ? P.steps[0].leave : it.s0)}</span><span class="gp-im">🏁</span><div><b>${esc(g.start)}</b>${P.steps[0].early ? '' : rideLate(it, it.s0 - it.tr * 6e4)}</div></li>
    ${rows}
    <li class="gp-s edge"${cut ? ' hidden' : ''}><span class="gp-t">${t(tz, it.s1)}</span><span class="gp-im">✈️</span><div><b>${esc(g.end(t(tz, it.s1)))}</b><small>${esc(tmBy(it))}</small>${rideLate(it, it.s1)}</div></li>
   </ol>
   ${cut ? `<button type="button" class="cl-all" data-call>${esc(w.all)}</button>` : ''}
   ${fold('adj', 'gp-adj', esc(w.change), `<div class="gp-bar">${pace}${fBud()}${nsk ? `<button type="button" class="gp-un" data-gunskip="${esc(H.c)}">${esc(g.restore(nsk))}</button>` : ''}</div>
   <p class="gp-bn">${esc(FDL().note3[wp.budget] || FDL().note3.low)}</p>${id != null ? `<button type="button" class="gp-ai" data-gplan="${id}">${esc(w.aiB)}</button>` : ''}`)}
   <p class="gp-foot"><a class="gp-map" href="${esc(maps)}" target="_blank" rel="noopener noreferrer">${esc(g.route)}</a><span>${esc(w.usual)}</span></p></div>`;
}
/* the city part of the time bar: it grows under the pointer (or a tap) and shows what there is to do */
function tbFill(d) {
  const go = document.getElementById('tbGo'), sc = go && go.parentNode; if (!sc || !GM || !d || d === 'err' || sc.classList.contains('has')) return;
  const it = GM.it, H = A(it.hub), P = it.city >= 60 ? gPlan(d, it, H) : null;
  const seen = new Set(), list = [...(P ? P.steps.filter(x => x.type === 'sight').map(x => ({ s: x.s, at: x.arrive })) : []), ...d.sights.map(s => ({ s }))].filter(x => x.s.img && !seen.has(x.s.n) && seen.add(x.s.n)).slice(0, innerWidth <= 640 ? 4 : 5).sort((a, b) => (a.at || 9e15) - (b.at || 9e15));
  if (list.length < 2) return;
  go.innerHTML = `<span class="tb-gh"><b>${esc(PXL().goH(hTxt(it.explore || it.city), cn(H)))}</b><small>${t(H.tz, it.s0)} → ${t(H.tz, it.s1)}</small></span><span class="tb-gr">${list.map(({ s, at }) => `<button type="button" class="tb-gc" aria-pressed="false"><img src="${esc(gim(s.img))}" data-fb="${esc(s.img)}" alt="" decoding="async" referrerpolicy="no-referrer"><b>${esc(s.n)}</b>${at ? `<small>${t(H.tz, at)}</small>` : ''}${s.d ? `<em>${esc(gCap(s.d))}</em>` : ''}</button>`).join('')}</span>`;
  go.querySelectorAll('img').forEach(i => gErr(i, () => { const c = i.closest('.tb-gc'); if (c) c.remove(); }));
  sc.classList.add('has'); sc.setAttribute('aria-label', `${PXL().goH(hTxt(it.explore || it.city), cn(H))}: ${list.map(x => x.s.n).join(', ')}`);
  /* a click opens one sight, a click on the open one goes to the next */
  const cards = () => [...go.querySelectorAll('.tb-gc')], show = c => { cards().forEach(y => { y.classList.toggle('sel', y === c); y.setAttribute('aria-pressed', y === c); }); go.classList.toggle('one', !!c); };
  go.addEventListener('click', e => { const c = e.target.closest('.tb-gc'); if (!c || !sc.classList.contains('on')) return; e.stopPropagation(); const l = cards(), n = c.classList.contains('sel') ? l[(l.indexOf(c) + 1) % l.length] : c; show(n); if (document.activeElement === c && n !== c) n.focus({ preventScroll: true }); });
}
function gStrip(d) {
  try { tbFill(d); } catch (e) { }
  const el = document.getElementById('phStrip'); if (!el) return;
  const S = d && d !== 'err' ? d.sights.map((s, i) => ({ s, i })).filter(x => x.s.img).slice(0, 6) : [];
  const fig = el.closest('.phd'), on = fig && fig.dataset.on != null ? +fig.dataset.on : -1, base = GM && PHOTOS[(A(GM.it.hub) || {}).cityEN];
  const btn = (i, n, u, fb) => `<button type="button" class="phs-i" data-gx="${i}" aria-pressed="${i === on}" title="${esc(n)}" aria-label="${esc(n)}"><img src="${esc(u)}" data-fb="${esc(fb)}" alt="" decoding="async" referrerpolicy="no-referrer"></button>`;
  if (el.childElementCount && el.dataset.n === String(S.length)) return; el.dataset.n = S.length;
  el.innerHTML = (base && S.length ? btn(-1, cn(A(GM.it.hub)), base.u, base.u) : '') + S.map(({ s, i }) => btn(i, s.n, gim(s.img), s.img)).join('');
  el.querySelectorAll('img').forEach(i => gErr(i, () => i.parentNode && i.parentNode.remove()));
}
function guideHtml(d, it, id, H, part = '') {
  const g = GL[lang];
  const loading = d == null, ok = d && d !== 'err';
  const P = it.city >= 60 && ok && d.sights.length ? gPlan(d, it, H) : null, hero = P ? gHeroes(P) : [];
  const partners = it.city >= 60 && !loading && !!(api && api.tours);
  const TT = partners ? toursFor(it, H, hero.map(n => { const s = d.sights.find(y => y.n === n); return (s && s.o) || n; }), hero.map(n => { const x = P && P.steps.find(y => y.type === 'sight' && y.s.n === n); return x ? tvH(H, x.arrive) : ''; })) : 'err'; if (GM) GM.TT = TT;
  const tz_ = partners ? gToursHtml(it, H, TT) : '';
  /* once the AI has written an itinerary, the basic plan steps aside */
  const own = view === 'walk' ? null : aiPlan(it), hide = view === 'walk' && walk && (walk.plan || walk.busy);
  const plan = (it.city < 60 || hide ? '' : own ? aiCard(it, own, id) : P ? gPlanHtml(d, it, id, H, P, hero, TT) : ok && id != null ? `<div class="gd-plan"><div><b>${esc(g.planT(nb(hm(it.city))))}</b><span>${esc(g.planS)}</span></div><button type="button" data-gplan="${id}">${esc(g.planB)}</button></div>` : '');
  const other = ok && d.textLang !== lang ? ` <em class="gd-lang">${esc(g.en)}</em>` : '';
  let sights = '';
  if (loading) sights = `<div class="gd-row" aria-busy="true" aria-label="${esc(g.load)}">${'<div class="gd-c gd-sk"><div class="gd-im"></div><div class="gd-tx"><b></b><small></small></div></div>'.repeat(3)}</div>`;
  /* eight are enough, each with one reason to go, or how far it is */
  else if (ok && d.sights.length) sights = `<div class="gd-row">${d.sights.slice(0, 8).map((s, i) => `<button type="button" class="gd-c" data-gsee="${i}"><span class="gd-im">${s.img ? `<img src="${esc(gim(s.img))}" data-fb="${esc(s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : gIco('pin')}</span><span class="gd-tx"><b>${esc(s.n)}</b>${s.w || s.km != null ? `<small>${esc(s.w ? euIn(s.w) : g.km(s.km))}</small>` : ''}</span></button>`).join('')}</div>`;
  else if (ok) sights = `<p class="gd-note">${esc(g.noSights)}</p>`;
  const src_ = ok ? `<a class="gd-src" href="${esc(d.src.url)}" target="_blank" rel="noopener noreferrer">${esc(g.src)}</a>` : '';
  const rest = `${loading || (ok && d.sights.length) || ok ? `<h4>${esc(g.see)}${other}</h4>${sights}` : ''}
   ${ok ? foodHtml(d) : ''}
   ${tz_}
   ${infoCard(H)}
   ${ok ? `<p class="gd-cred">${esc(g.cred)} ${src_}</p>` : d === 'err' ? `<p class="gd-cred">${esc(g.none)}</p>` : ''}`;
  if (part === 'rest') return rest;
  const day = `${view === 'walk' ? '' : worryHtml(it, P)}${it.city < 60 ? '' : `<h3 class="cl-h">${esc(CL().yourDay)}</h3>`}${plan}`;
  return part === 'day' ? day : `${plan}${rest}`;
}
/* the day goes in #guidePh, everything else in #guideMore (closed) when the window has one */
function guideFill(ph, d, it, id, H) {
  const more = document.getElementById('guideMore'), two = more && ph.closest('.mpanel, .own') && more.closest('.mpanel, .own') === ph.closest('.mpanel, .own');
  ph.innerHTML = guideHtml(d, it, id, H, two ? 'day' : ''); gWire(ph);
  if (two) { more.innerHTML = guideHtml(d, it, id, H, 'rest'); gWire(more); }
}
function guideMount(ph, it, id) {
  const H = A(it.hub); if (!ph || !H) return;
  const k = gKey(H.c), v = GD[k], ready = v && !(v instanceof Promise);
  ph.dataset.hub = H.c; GM = { it, id, TT: null };
  guideFill(ph, ready ? v : null, it, id, H); if (ready) gStrip(v);
  if (!ready) guideLoad(H.c).then(d => { const el = document.getElementById('guidePh'); if (el && el.dataset.hub === H.c && gKey(H.c) === k) { guideFill(el, d, it, id, H); gStrip(d); } });
}
function gWire(el) {
  tmPrivate(GM && GM.TT);
  el.querySelectorAll('.tz-gyg').forEach(dd => { const go = () => { GYGO[dd.dataset.hub] = dd.open; if (dd.open) gygMount(dd.querySelector('.gyg-slot'), dd.dataset.city); }; dd.addEventListener('toggle', go); if (dd.open) go(); });
  el.querySelectorAll('.gp-im img').forEach(i => gErr(i, () => { const s = i.parentNode; if (!s) return; i.remove(); s.innerHTML = gIco('pin'); }));
  el.querySelectorAll('.fd-im img,.fdm .gp-hi img,.ai .gp-hi img').forEach(i => gErr(i, () => { const s = i.parentNode; if (s) s.innerHTML = `<span class="fd-no">${s.closest('.fd-c,.fdm') ? GMEAL.lunch : '📍'}</span>`; }));
  el.querySelectorAll('.gd-im img').forEach(i => gErr(i, () => { const s = i.parentNode; if (!s) return; i.remove(); s.innerHTML = gIco('pin'); }));
}
function gRe() {
  const el = document.getElementById('guidePh'); if (!el || !GM) { if (typeof liveRender === 'function') liveRender(); return; } const H = A(GM.it.hub), d = GD[gKey(H.c)];
  if (d && !(d instanceof Promise)) { guideFill(el, d, GM.it, GM.id, H); gStrip(d); }
  if (typeof liveRender === 'function') liveRender();
}
document.addEventListener('click', e => {
  const pb = e.target.closest && e.target.closest('[data-gpace],[data-gskip],[data-gunskip]');
  if (pb) {
    if (pb.dataset.gpace) wp.pace = pb.dataset.gpace;
    else if (pb.dataset.gskip) { const c = pb.dataset.gskip; wp.skip = wp.skip || {}; wp.skip[c] = [...new Set([...(wp.skip[c] || []), pb.dataset.n])]; if (wp.pin && wp.pin[c]) wp.pin[c] = wp.pin[c].filter(n => n !== pb.dataset.n); }
    else if (wp.skip) delete wp.skip[pb.dataset.gunskip];
    saveW(); gRe(); return;
  }
  if (e.target.closest && e.target.closest('[data-call]')) { FOPEN.add('day'); gRe(); return; }
  const x = e.target.closest && e.target.closest('[data-gx]');
  if (x) phSwap(+x.dataset.gx);
});
