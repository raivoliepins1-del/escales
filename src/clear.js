/* ---------- LayGo said simply ----------
   The plain words, the one number of hours, the passport rules, the cost of a day and the small boxes of the clearer version (December 2026).
   Inserted into app.js scope by build.py, last. Styles in clear.css. */
const ENTRY = /*@entry*/, SITES = /*@sites*/;
const CLW = {
  en: {
    night1: c => `One night in ${c}`, plusN: (h, c) => `${h} in ${c}, plus the night`, inC: (h, c) => `${h} in ${c}`, yourH: (h, c) => `Your ${h} in ${c}`, yourN: c => `Your night in ${c}`, yourHN: (h, c) => `Your ${h} in ${c}, plus the night`,
    see: c => `See my day in ${c}`, seeN: c => `See my night in ${c}`, and: ' and ',
    less: (p, k) => k === 'fast' ? `${p} less than the fastest trip` : `${p} less than the direct flight`, more: (p, k) => k === 'fast' ? `${p} more than the fastest trip` : `${p} more than the direct flight`, same: k => k === 'fast' ? 'Same price as the fastest trip' : 'Same price as the direct flight',
    dayC: p => `plus about ${p} for the day`, later2: h => `The trip takes ${h} longer than the direct flight.`, see2: 'See my two days', one1: 'Back to trips with 1 city', sepN: 'Separate tickets: at each stop you collect your bag and check in again. If a flight is late, the next airline does not have to rebook you.', later: (h, n, c) => `The trip takes ${h} longer. You spend ${n} of them in ${c}.`, laterM: (h, n, c) => `The trip takes ${h} longer. You get ${n} in ${c}.`, laterN: (h, c) => `The trip takes ${h} longer. You sleep in ${c} on the way.`, sameT: (n, c) => `You arrive about the same time and still get ${n} in ${c}.`,
    sepS: 'Separate tickets, not protected', fromA: a => `From ${a}`, noBag: 'No big bag included', filter: 'Filter', cities: (n, d) => n === 1 ? `1 city on the way to ${d}` : `${n} cities on the way to ${d}`, moreC: n => n === 1 ? 'See 1 more city' : `See ${n} more cities`,
    nightP: (p, c) => `From ${p} with a night in ${c}`, nightS: (h, b) => `${h} in town, plus the night. ${b ? `A hostel bed costs about ${b}.` : 'The airline often gives you a free hotel room.'}`, nightOff: 'Show day trips only',
    twoP: p => `From ${p} with 2 cities`, twoN: 'Want 2 cities? See those trips', twoL: 'Looking for trips with 2 cities…', dirCheap: (p, h, c) => `Direct is cheaper today. A layover costs ${p} more and gives you ${h} in ${c}.`,
    tooShort: 'This trip is too short for a layover. LayGo is best on long trips, like London to Bangkok.', tooShortB: 'See London to Bangkok', noCity: d => `No good layover to ${d} on this date. Try another day, or see how it works on a long trip.`,
    passQ: 'Which passport do you have?', passS: 'We ask once, to show the visa rules of each city.', pass: { eu: 'EU', uk: 'UK', us: 'US', ca: 'Canada', au: 'Australia', other: 'Other' }, passL: { eu: 'EU passport', uk: 'UK passport', us: 'US passport', ca: 'Canadian passport', au: 'Australian passport', other: 'Your passport' }, passCh: 'Change',
    visaNo: 'We do not know your visa rules yet. Check the official page.', visaT: { ok: 'No visa needed', permit: 'Online form or permit needed', visa: 'Visa needed', check: 'Check your visa' }, off: 'Official page ↗',
    wH: 'Five things people worry about', sBag: 'Your big bag travels on without you', sBagS: 'You pick up your big bag on the way', sBag0: 'This price has no big bag', wBag0: 'You can add one when you book.', sBack: a => `Leave the centre by ${a}`, sLate: 'First flight late? The airline rebooks you', sLateS: 'First flight late? You are not protected', sLateO: 'First flight late? Check your booking', sCost: p => `About ${p} for the day`, sCost0: 'The cost of the day', wVisa: (p, s) => `${p}: ${s}`, wBag1: d => `Your big bag usually goes straight to ${d}. Ask at check in.`, wBagS: c => `Separate tickets: pick up your big bag in ${c} and check it in again.`, wBagUS: 'In the US you pick up your big bag, then drop it again after customs.', wBack: (a, h) => `Leave the centre by ${a}. You are at the airport ${h} before take off.`,
    wOne: 'One booking: if the airline makes you miss the second flight, it must rebook you.', wSep: 'Separate tickets: if the first flight is late, the second one is not protected.', wOwn: 'One booking for both flights? Then the airline must rebook you if it makes you miss the second one.', wCost: x => x, wBagO: 'Your big bag usually goes straight to your last stop. Ask at check in.',
    cost: (a, l) => `About ${a} for the day: ${l}.`, cF: p => `${p} food`, cR: p => `${p} to town and back`, cT: p => `${p} tickets`, cB: p => `${p} hostel bed`, cBfree: 'bed offered by the airline, ask', cP: 'plus tickets marked “Paid entry”',
    free: 'Free', about: p => `About ${p}`, paid: 'Paid entry', sleep: 'Sleep', sleepB: p => `A hostel bed costs about ${p}. Book it before you fly.`, sleepF: a => `${a} often offers a free hotel for a night like this. Ask before you pay for a bed.`,
    early: 'Rest at the airport first', earlyS: h => `Nothing is open this early. Head into town at about ${h}.`, lateB: 'Go back to the airport early', lateS: 'Not much is open now. Wait there with a snack.', rideN: (d, p) => `Trains may be closed at this hour.${p ? ` A taxi takes about ${d} and costs about ${p}.` : ' Check the night bus.'}`,
    tourH: 'Guided tours, cheapest first', tourM: n => n === 1 ? 'One more tour' : `${n} more tours`, tourL: 'airport pickup included',
    book: 'Book before you fly', bookS: 'These sell out or need a time slot.', bookO: 'Official tickets ↗', bookT: p => `Or a guided tour ${p} ↗`, change: 'Change my plan', all: 'See the whole day', less3: 'Show less', aiB: 'Write a new plan with AI →', eats: 'Places near you', usual: 'Usual hours and prices. Check the official site before you go.', restH: c => `More about ${c}`, restS: 'All the sights, food, tours and practical tips', yourDay: 'Your day', walkT: 'Free walking tours', walkS: 'You tip the guide what you want.', walkB: 'Find one ↗', flightsH: 'Your flights and the price',
    buy: 'Buy the ticket on Kiwi.com', leaveT: 'You pay on Kiwi.com', leaveS: 'Kiwi.com sells the ticket. LayGo keeps your plan, so save it first.', keep: 'Keep this plan', kept: 'Saved. The flight is not booked yet.', send: 'Send it to me', cal: 'Add to calendar', goK: 'Go to Kiwi.com ↗', sendT: (c, d) => `My LayGo plan: ${c}, ${d}`, copied: 'Copied. Paste it anywhere.', whole: 'for the whole trip', oneWay: 'one way, before bags', oneWayB: 'one way, bags included',
    plans: 'Your plans', planOnly: 'Plan only', booked: 'Booked', markB: 'I bought the ticket', openP: 'Open', delP: 'Remove', startDay: 'Start my day',
    outBack: (a, b) => `Out: ${a}. Back: ${b}.`, choose: 'choose a city', dirS: 'direct flight', chOut: c => `Choose ${c} on the way out`, chBack: c => `Choose ${c} on the way back`,
    load: (a, b) => `Looking for flights from ${a} to ${b} that stop long enough to visit a city.`, load2: 'It takes about 10 seconds.', loadB: 'The flight search is busy right now. We are trying once more, please wait a few seconds.', part: 'The flight search was busy, so cheaper trips may be missing. Search again in a minute.', seen: tm => `Prices seen at ${tm}. They can change.`,
    ownA: 'Already have a long layover?', ownB: 'Get a plan for your hours', ownC: 'City', ownL: 'You land', ownT: 'You take off', ownGo: 'Plan my hours', ownE: 'Fill in the city, the landing and the take off.', ownS: 'That leaves too little time in the city. Stay at the airport this time, or check the dates.', ownX: 'Close', ownP: 'Choose a city',
    exLab: d => `A real trip, seen on ${d}`, exGo: 'See this example trip', exDir: 'Direct', exLay: 'With LayGo', deals: 'Cheapest extra cities from', dealsS: d => `Prices seen on ${d}. Tap one to see today’s price.`, from: p => `from ${p}`, on: 'on', find: 'Find my extra city', askUs: 'Ask us', days: 'Prices around this day', dayNo: 'No layover', dayN: 'Night only', dayQ: 'Tap to see', dayLoad: 'Loading real prices…', noFrom: (a, b) => `${a} is not on LayGo yet. The nearest airport here is ${b}.`, exOne: d => `You see ${d}.`, exTwo: (h, c, d) => `You get ${h} in ${c}, then you see ${d}.`, exSeen: (d, at) => `One way, ${d}. Both prices were seen on ${at}.`, dealR: (o, d, t_) => `${o} → ${d}, ${t_}`, dealD: p => `direct ${p}`, dealN: 'no direct flight', exNow: 'See today’s price', exNote: d => `This is an example. Prices are from ${d}.`, ownTell: 'Good, you do not need a new ticket. Tell me the city, when you land and when you take off, and I plan your hours. You can also fill in “Already have a long layover?” on the first screen: the plan appears right away.', whatQ: 'What is a LayGo layover?', whatA: 'You fly to your destination with a long stop on the way. You leave the airport, visit that city for a few hours or a night, then take your next flight. LayGo finds these flights, plans your hours in the city and tells you when to go back. You buy the ticket on a partner site.'
  },
  fr: {
    night1: c => `Une nuit à ${c}`, plusN: (h, c) => `${h} à ${c}, plus la nuit`, inC: (h, c) => `${h} à ${c}`, yourH: (h, c) => `Tes ${h} à ${c}`, yourN: c => `Ta nuit à ${c}`, yourHN: (h, c) => `Tes ${h} à ${c}, plus la nuit`,
    see: c => `Voir ma journée à ${c}`, seeN: c => `Voir ma nuit à ${c}`, and: ' et ',
    less: (p, k) => k === 'fast' ? `${p} de moins que le trajet le plus rapide` : `${p} de moins que le vol direct`, more: (p, k) => k === 'fast' ? `${p} de plus que le trajet le plus rapide` : `${p} de plus que le vol direct`, same: k => k === 'fast' ? 'Même prix que le trajet le plus rapide' : 'Même prix que le vol direct',
    dayC: p => `plus environ ${p} pour la journée`, later2: h => `Le trajet dure ${h} de plus que le vol direct.`, see2: 'Voir mes deux journées', one1: 'Revenir aux trajets avec 1 ville', sepN: 'Billets séparés : à chaque arrêt, tu récupères ta valise et tu l’enregistres de nouveau. Si un vol a du retard, la compagnie suivante n’a pas à te replacer.', later: (h, n, c) => `Le trajet dure ${h} de plus, dont ${n} à ${c}.`, laterM: (h, n, c) => `Le trajet dure ${h} de plus. Tu as ${n} à ${c}.`, laterN: (h, c) => `Le trajet dure ${h} de plus. Tu dors à ${c} en chemin.`, sameT: (n, c) => `Tu arrives à peu près à la même heure, avec ${n} à ${c} en plus.`,
    sepS: 'Billets séparés, non protégés', fromA: a => `Départ de ${a}`, noBag: 'Sans bagage en soute', filter: 'Filtrer', cities: (n, d) => n === 1 ? `1 ville sur la route de ${d}` : `${n} villes sur la route de ${d}`, moreC: n => n === 1 ? 'Voir 1 autre ville' : `Voir ${n} autres villes`,
    nightP: (p, c) => `Dès ${p} avec une nuit à ${c}`, nightS: (h, b) => `${h} en ville, plus la nuit. ${b ? `Un lit en auberge coûte environ ${b}.` : 'La compagnie offre souvent une chambre d’hôtel.'}`, nightOff: 'Voir seulement les trajets de jour',
    twoP: p => `Dès ${p} avec 2 villes`, twoN: 'Envie de 2 villes ? Voir ces trajets', twoL: 'On cherche des trajets avec 2 villes…', dirCheap: (p, h, c) => `Le vol direct est moins cher aujourd’hui. Une escale coûte ${p} de plus et te donne ${h} à ${c}.`,
    tooShort: 'Ce trajet est trop court pour une escale. LayGo est fait pour les longs trajets, comme Paris → Tokyo.', tooShortB: 'Voir Paris → Tokyo', noCity: d => `Pas de bonne escale vers ${d} à cette date. Essaie un autre jour, ou vois comment ça marche sur un long trajet.`,
    passQ: 'Tu as quel passeport ?', passS: 'On demande une seule fois, pour afficher les règles de visa de chaque ville.', pass: { eu: 'UE', uk: 'Royaume‑Uni', us: 'États‑Unis', ca: 'Canada', au: 'Australie', other: 'Autre' }, passL: { eu: 'Passeport UE', uk: 'Passeport britannique', us: 'Passeport américain', ca: 'Passeport canadien', au: 'Passeport australien', other: 'Ton passeport' }, passCh: 'Changer',
    visaNo: 'On ne connaît pas encore tes règles de visa. Vérifie la page officielle.', visaT: { ok: 'Pas de visa', permit: 'Formulaire en ligne ou permis à prévoir', visa: 'Visa à prévoir', check: 'Vérifie ton visa' }, off: 'Page officielle ↗',
    wH: 'Les cinq questions que tout le monde se pose', sBag: 'Ta valise continue sans toi', sBagS: 'Tu récupères ta valise en route', sBag0: 'Ce prix est sans valise en soute', wBag0: 'Tu peux en ajouter une en réservant.', sBack: a => `Quitte le centre à ${a} au plus tard`, sLate: 'Premier vol en retard ? La compagnie te replace', sLateS: 'Premier vol en retard ? Tu n’es pas protégé', sLateO: 'Premier vol en retard ? Vérifie ta réservation', sCost: p => `Environ ${p} pour la journée`, sCost0: 'Le coût de la journée', wVisa: (p, s) => `${p} : ${s}`, wBag1: d => `Ta valise va en général directement à ${d}. Demande à l’enregistrement.`, wBagS: c => `Billets séparés : récupère ta valise à ${c} et enregistre‑la de nouveau.`, wBagUS: 'Aux États‑Unis, tu récupères ta valise puis tu la redéposes après la douane.', wBack: (a, h) => `Quitte le centre à ${a} au plus tard. Tu es à l’aéroport ${h} avant le décollage.`,
    wOne: 'Une seule réservation : si la compagnie te fait rater le deuxième vol, elle doit te replacer.', wSep: 'Billets séparés : si le premier vol a du retard, le deuxième n’est pas protégé.', wOwn: 'Une seule réservation pour les deux vols ? Alors la compagnie doit te replacer si elle te fait rater le deuxième.', wCost: x => x, wBagO: 'Ta valise va en général directement à ta dernière étape. Demande à l’enregistrement.',
    cost: (a, l) => `Environ ${a} pour la journée : ${l}.`, cF: p => `${p} de repas`, cR: p => `${p} d’aller‑retour au centre`, cT: p => `${p} d’entrées`, cB: p => `${p} de lit en auberge`, cBfree: 'lit offert par la compagnie, demande', cP: 'plus les visites marquées « Entrée payante »',
    free: 'Gratuit', about: p => `Environ ${p}`, paid: 'Entrée payante', sleep: 'Dormir', sleepB: p => `Un lit en auberge coûte environ ${p}. Réserve avant de partir.`, sleepF: a => `${a} offre souvent l’hôtel pour une nuit comme celle‑ci. Demande avant de payer un lit.`,
    early: 'Repose‑toi d’abord à l’aéroport', earlyS: h => `Rien n’est ouvert si tôt. Pars vers le centre à ${h} environ.`, lateB: 'Retourne tôt à l’aéroport', lateS: 'Presque tout est fermé. Attends là‑bas avec un snack.', rideN: (d, p) => `Les trains peuvent être arrêtés à cette heure.${p ? ` Un taxi met environ ${d} et coûte environ ${p}.` : ' Regarde le bus de nuit.'}`,
    tourH: 'Visites guidées, les moins chères d’abord', tourM: n => n === 1 ? 'Une autre visite' : `${n} autres visites`, tourL: 'départ de l’aéroport inclus',
    book: 'À réserver avant de partir', bookS: 'Vite complet, ou créneau obligatoire.', bookO: 'Billets officiels ↗', bookT: p => `Ou une visite guidée ${p} ↗`, change: 'Modifier mon plan', all: 'Voir toute la journée', less3: 'Réduire', aiB: 'Écrire un nouveau plan avec l’IA →', eats: 'Des adresses près de toi', usual: 'Horaires et prix habituels. Vérifie le site officiel avant d’y aller.', restH: c => `En savoir plus sur ${c}`, restS: 'Tous les lieux, où manger, visites et infos pratiques', yourDay: 'Ta journée', walkT: 'Visites à pied gratuites', walkS: 'Tu donnes ce que tu veux au guide.', walkB: 'En trouver une ↗', flightsH: 'Tes vols et le prix',
    buy: 'Voir le billet sur Kiwi.com', leaveT: 'Tu paies sur Kiwi.com', leaveS: 'Kiwi.com vend le billet. LayGo garde ton plan, alors enregistre‑le d’abord.', keep: 'Garder ce plan', kept: 'Gardé. Le vol n’est pas encore réservé.', send: 'Me l’envoyer', cal: 'Ajouter au calendrier', goK: 'Aller sur Kiwi.com ↗', sendT: (c, d) => `Mon plan LayGo : ${c}, ${d}`, copied: 'Copié. Colle‑le où tu veux.', whole: 'pour tout le trajet', oneWay: 'aller simple, sans les bagages', oneWayB: 'aller simple, bagages compris',
    plans: 'Tes plans', planOnly: 'Plan seulement', booked: 'Réservé', markB: 'J’ai acheté le billet', openP: 'Ouvrir', delP: 'Retirer', startDay: 'Commencer ma journée',
    outBack: (a, b) => `Aller : ${a}. Retour : ${b}.`, choose: 'choisis une ville', dirS: 'vol direct', chOut: c => `Choisir ${c} à l’aller`, chBack: c => `Choisir ${c} au retour`,
    load: (a, b) => `On cherche les vols ${a} → ${b} qui s’arrêtent assez longtemps pour visiter une ville.`, load2: 'Environ 10 secondes.', loadB: 'La recherche de vols est très demandée en ce moment. On réessaie, encore quelques secondes.', part: 'La recherche de vols était très demandée : des trajets moins chers peuvent manquer. Relance la recherche dans une minute.', seen: tm => `Prix vus à ${tm}. Ils peuvent changer.`,
    ownA: 'Tu as déjà une longue escale ?', ownB: 'Reçois un plan pour tes heures', ownC: 'Ville', ownL: 'Tu atterris', ownT: 'Tu redécolles', ownGo: 'Préparer mes heures', ownE: 'Indique la ville, l’atterrissage et le décollage.', ownS: 'Il reste trop peu de temps en ville. Reste à l’aéroport cette fois, ou vérifie les dates.', ownX: 'Fermer', ownP: 'Choisis une ville',
    exLab: d => `Un vrai trajet, vu le ${d}`, exGo: 'Voir cet exemple', exDir: 'Direct', exLay: 'Avec LayGo', deals: 'Les villes en plus les moins chères depuis', dealsS: d => `Prix vus le ${d}. Touche un trajet pour voir le prix du jour.`, from: p => `dès ${p}`, on: 'le', find: 'Trouver ma ville en plus', askUs: 'Une question ?', days: 'Les prix autour de ce jour', dayNo: 'Pas d’escale', dayN: 'Avec une nuit', dayQ: 'À voir', dayLoad: 'Chargement des vrais prix…', noFrom: (a, b) => `${a} n’est pas encore sur LayGo. L’aéroport le plus proche ici : ${b}.`, exOne: d => `Tu vois ${d}.`, exTwo: (h, c, d) => `Tu as ${h} à ${c}, puis tu vois ${d}.`, exSeen: (d, at) => `Aller simple, le ${d}. Les deux prix ont été vus le ${at}.`, dealR: (o, d, t_) => `${o} → ${d}, le ${t_}`, dealD: p => `direct ${p}`, dealN: 'pas de vol direct', exNow: 'Voir le prix du jour', exNote: d => `C’est un exemple. Prix vus le ${d}.`, ownTell: 'Parfait, pas besoin d’un nouveau billet. Dis‑moi la ville, l’heure d’atterrissage et l’heure de décollage, et je prépare tes heures. Tu peux aussi remplir « Tu as déjà une longue escale ? » sur le premier écran : le plan s’affiche tout de suite.', whatQ: 'C’est quoi une escale LayGo ?', whatA: 'Tu voles vers ta destination avec un long arrêt en route. Tu sors de l’aéroport, tu visites cette ville quelques heures ou une nuit, puis tu prends ton vol suivant. LayGo trouve ces vols, prépare tes heures en ville et te dit quand repartir. Tu achètes le billet sur un site partenaire.'
  }
};
const CL = () => CLW[lang];
/* ---------- one number of hours everywhere: the time awake in the city, to the nearest half hour. The night is said apart ---------- */
function hTxt(m) { const h = Math.max(.5, Math.round(m / 30) / 2), n = Math.floor(h), half = h % 1; return lang === 'fr' ? (n ? `${n} h${half ? ' 30' : ''}` : '30 min') : half ? (n ? `${n}½ hours` : 'half an hour') : `${n} ${n === 1 ? 'hour' : 'hours'}`; }
const nightOnly = it => !!it.overnight && it.explore < 240;
const stayIn = it => { const c = cn(A(it.hub)), w = CL(); return nightOnly(it) ? w.night1(c) : (it.overnight ? w.plusN : w.inC)(hTxt(it.explore), c); };
const stayYour = it => { const c = cn(A(it.hub)), w = CL(); return nightOnly(it) ? w.yourN(c) : (it.overnight ? w.yourHN : w.yourH)(hTxt(it.explore), c); };
/* "a" or "an" in English, also before a number: an 8 hour stay, an 11 hour stay */
const anA = x => /^(?:[aeiou]|8|11(?!\d)|18(?!\d))/i.test(String(x)) && !/^(?:uni|use|eu|one)/i.test(String(x)) ? 'an' : 'a';
/* ---------- passports ---------- */
const PASS = ['eu', 'uk', 'us', 'ca', 'au', 'other'];
const passNow = () => { const p = $('#pass'); return p && PASS.includes(p.value) ? p.value : 'eu'; };
function entOf(H, pass) {
  pass = PASS.includes(pass) ? pass : passNow();
  if (pass === 'eu') { const s = { ok: 'ok', doc: 'permit', check: 'check' }[H.ent] || 'check', x = lang === 'en' ? H.entTEN : H.entT; return { s, t: x || CL().visaNo, u: '' }; }
  const e = (ENTRY[H.cc] || {})[pass];
  return e ? { s: e.s, t: e[lang], u: e.url } : { s: 'check', t: CL().visaNo, u: '' };
}
const entMap = pass => Object.fromEntries(DATA.map(a => { const s = pass === 'eu' ? a.ent || 'check' : (e => e ? { ok: 'ok', permit: 'doc', visa: 'doc', check: 'check' }[e.s] : 'check')((ENTRY[a.cc] || {})[pass]); return [a.c, s]; }));
const entLink = e => `<a class="cl-of" href="${esc(e.u || IATA)}" target="_blank" rel="noopener noreferrer">${esc(CL().off)}</a>`;
/* until it is asked: the passport most people have where this phone is, never "EU" on a phone in London */
function passGuess() {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '', l = navigator.language || '';
    if (z === 'Europe/London') return 'uk'; if (/^Australia\//.test(z)) return 'au';
    if (/^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton)$/.test(z)) return 'ca'; if (/^(America|Pacific\/Honolulu)/.test(z) && /^en-US/i.test(l)) return 'us';
  } catch (e) { }
  return 'eu';
}
/* asked once, before the first results */
const passAsked = () => !!S.passSet;
const passHtml = () => `<div class="cl-pass" role="group" aria-label="${esc(CL().passQ)}"><div><b>${esc(CL().passQ)}</b><span>${esc(CL().passS)}</span></div><div class="cl-pb">${PASS.map(p => `<button type="button" data-cpass="${p}">${esc(CL().pass[p])}</button>`).join('')}</div></div>`;
const passLine = () => `<p class="cl-pl">${esc(CL().passL[passNow()])} <button type="button" data-cpassq>${esc(CL().passCh)}</button></p>`;
function setPass(p) {
  const el = $('#pass'); if (!el || !PASS.includes(p)) return; el.value = p; save({ pass: p, passSet: 1 });
  const m = entMap(p); ['out', 'ret'].forEach(k => { const T_ = trips[k]; if (!T_) return; [T_, T_.two && T_.two.r].forEach(r => { if (!r) return; r.pass = p; (r.items || []).forEach(it => { it.ent = m[it.hub] || 'check'; if (it.trip) it.trip.stays.forEach(s => { s.ent = m[s.hub] || 'check'; }); }); }); });
}
/* ---------- what a stop costs, and what the day costs ---------- */
const HOSTEL = { IST: 15, DOH: 35, DXB: 20, AUH: 30, SIN: 25, HKG: 25, ICN: 18, HND: 25, BKK: 10, PVG: 15, PEK: 15, CAN: 12, KUL: 9, AMS: 40, FRA: 30, LHR: 30, CDG: 40, MAD: 25, LIS: 22, KEF: 50, HEL: 35, WAW: 14, CPH: 35, JFK: 50, DUB: 35, OPO: 20, BCN: 30, MUC: 35, ZRH: 50, VIE: 25, FCO: 30, ATH: 20, BRU: 30, ARN: 30, RIX: 14, DEL: 7, YUL: 30, YYZ: 35, ORD: 35, ATL: 35, SFO: 45, MIA: 35, MEX: 14, PTY: 15, BOG: 11, GRU: 13, ADD: 15, NBO: 15, JNB: 15, CMN: 15, CAI: 9, SYD: 30, TPE: 17, TAS: 10, SGN: 8, AMM: 12 };
/* airlines that give a bed on a long connection, with the hours it takes (checked on their sites, December 2026) */
const FREEBED = [[/turkish/i, 'IST', 12, 99, 'Turkish Airlines'], [/emirates/i, 'DXB', 8, 26, 'Emirates'], [/qatar/i, 'DOH', 8, 24, 'Qatar Airways']];
/* trains stop at night in most cities: say it next to a ride between midnight and 5:30, with the taxi price */
const rideLate = (it, ms) => {
  const [h, m] = t(A(it.hub).tz, ms).split(':').map(Number), x = h + m / 60; if (x >= 5.5 || (it.mode || tmKey(it)) === 'taxi') return '';
  const o = tmOpts(it), v = o && o.list.find(y => y.k === 'taxi' && y.on); return `<small class="gp-warn">${esc(CL().rideN(v ? hm(v.m) : '', v ? eu(v.p) : ''))}</small>`;
};
const freeBed = it => { const l = it.legs || []; if (l.length < 2) return ''; const f = FREEBED.find(([re, h, a, b]) => h === it.hub && l.every(x => re.test(x.car || '')) && it.lay >= a * 60 && it.lay <= b * 60); return f ? f[4] : ''; };
const PUBL = /\b(street|road|avenue|square|plaza|piazza|park|garden|bridge|beach|promenade|waterfront|riverside|market|bazaar|souk|souq|quarter|district|neighbou?rhood|old town|village)\b/i;
const prTag = s => { const w = CL(); return s.pr === 0 ? w.free : s.pr > 0 ? w.about(eu(s.pr)) : gTicket(s) ? w.paid : gVisit(s) === 40 || s.day || s.lit || PUBL.test(gNm(s)) ? w.free : ''; };
function dayCost(P, it) {
  const o = tmOpts(it), k = it.mode || tmKey(it), v = o && o.list.find(x => x.k === k), ride = v ? Math.round(v.p * 2) : 0;
  const lvl = Math.min(1.8, Math.max(.4, (HOSTEL[it.hub] || 25) / 25)), snack = { breakfast: 5, lunch: 10, dinner: 13, coffee: 4 };
  const food = Math.round(P.steps.filter(x => x.type === 'meal' && snack[x.kind]).reduce((n, x) => n + (x.place && x.place.e ? (x.place.e[0] + x.place.e[1]) / 2 : snack[x.kind] * lvl), 0));
  const S_ = P.steps.filter(x => x.type === 'sight'), tick = S_.reduce((n, x) => n + (x.s.pr || 0), 0), paid = S_.some(x => x.s.pr == null && gTicket(x.s));
  const nights = P.steps.filter(x => x.type === 'meal' && x.kind === 'night' && !x.early).length || (it.overnight && !P.steps.some(x => x.early) ? 1 : 0), fb = nights ? freeBed(it) : '', bed = nights && !fb ? nights * (HOSTEL[it.hub] || 25) : 0;
  return { ride, food, tick, bed, fb, paid, tot: ride + food + tick + bed };
}
function dayCostTxt(P, it) {
  const c = dayCost(P, it), w = CL(), l = [c.food && w.cF(eu(c.food)), c.ride && w.cR(eu(c.ride)), c.tick && w.cT(eu(c.tick)), c.bed && w.cB(eu(c.bed)), c.fb && w.cBfree].filter(Boolean);
  if (!c.tot) return ''; return w.cost(eu(c.tot), l.join(', ')) + (c.paid ? ' ' + gCap(w.cP) + '.' : '');
}
/* ---------- the cheapest trip can need a night on the way ----------
   Day trips come first, so one line says what a night would save. Only when it still saves 5 % with a hostel bed paid. */
const bedOf = it => freeBed(it) ? 0 : HOSTEL[it.hub] || 25, withBed = it => it.price + bedOf(it) * (CUR === 'GBP' ? .845 : 1);
function nightTip(r) {
  if (night || !r) return null;
  const min = $('#min').value * 60, via = $('#via').value || null, n = r.items.filter(i => i.overnight && i.explore >= min && (!via || i.hub === via)).sort((x, y) => x.price - y.price || lscore(y) - lscore(x))[0], d = twOne(r);   // the trip the list puts first
  return n && (d === null || withBed(n) < d * .95) ? n : null;
}
const nightBack = r => night && r.items.some(i => i.overnight) ? `<p class="cl-row"><button type="button" class="cl-tw" data-nightgo="0">${esc(CL().nightOff)}</button></p>` : '';
/* ---------- the five worries, at the top of each city ---------- */
function worryHtml(it, P) {
  const H = A(it.hub), w = CL(), r = last, tz = H.tz, e = entOf(H, r && r.pass), l2 = it.legs[1], D = it.own ? null : A(it.dest) || (r && r.D), sep = !!(it.trip && it.trip.sep), mix_ = !it.own && !it.trip && ticket(it).k === 'mix';
  const cost = P && P.steps.length ? dayCostTxt(P, it) : '', bag = sep || mix_ ? w.wBagS(cn(H)) : H.cc === 'US' ? w.wBagUS : D ? w.wBag1(cn(D)) : w.wBagO;
  const fare = it.bag || (it.trip && it.trip.bag), noBig = !it.own && !!fare && !fare.checkedBag && (fare.cabinBag || fare.personalItem);
  const pn = w.passL[(r && PASS.includes(r.pass) && r.pass) || passNow()], ct = P && P.steps.length ? dayCost(P, it).tot : 0;
  /* a short answer on each line, the full sentence one tap away */
  const li = [
    [e.s === 'ok' ? 'ok' : 'warn', '🛂', w.wVisa(pn, w.visaT[e.s].replace(/^./, x => x.toLowerCase())), `${esc(e.t)} ${entLink(e)}`],
    [noBig || sep || mix_ ? 'warn' : 'ok', '🧳', noBig ? w.sBag0 : sep || mix_ || H.cc === 'US' ? w.sBagS : w.sBag, esc(noBig ? w.wBag0 + ' ' + bag : bag)],
    ['key', '⏱️', w.sBack(t(tz, it.s1)), esc(w.wBack(t(tz, it.s1), hm(Math.max(0, (l2.dep - it.s1) / 6e4 - it.tr))))],
    [sep || mix_ ? 'warn' : 'ok', '🎫', it.own ? w.sLateO : sep || mix_ ? w.sLateS : w.sLate, esc(it.own ? w.wOwn : sep || mix_ ? w.wSep : w.wOne)],
    ['ok', '💶', ct ? w.sCost(eu(ct)) : w.sCost0, cost ? esc(cost) : '…']
  ];
  return `<section class="cl-w" aria-label="${esc(w.wH)}">${li.map(([k, i, s, x]) => `<details class="${k}"><summary><i aria-hidden="true">${i}</i><b>${esc(s)}</b></summary><p>${x}</p></details>`).join('')}</section>`;
}
/* ---------- book before you fly: the official ticket first, a tour second ---------- */
function bookFirst(P, H, T) {
  const w = CL(), L_ = P.steps.filter(x => x.type === 'sight' && gMust(x.s, H.c)); if (!L_.length) return '';
  const site = s => (Object.entries(SITES[H.c] || {}).find(([re]) => new RegExp(re, 'i').test(gNm(s))) || [])[1];
  return `<div class="cl-bk"><b>${esc(w.book)}</b><span>${esc(w.bookS)}</span><ul>${L_.map(x => { const u = site(x.s), p = T && T !== 'err' && T.sights && T.sights[x.s.o || x.s.n]; return `<li><b>${esc(x.s.n)}</b>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(w.bookO)}</a>` : ''}${p ? `<a class="s" href="${esc(p.u)}" target="_blank" rel="sponsored noopener">${esc(w.bookT(p.p != null ? GL[lang].from(eur(p.p)) : ''))}</a>` : ''}</li>`; }).join('')}</ul></div>`;
}
/* ---------- result cards: the first two stops and the cost of the day come in with the guide ---------- */
/* a name short enough for a card: "The Bund and the International Settlement" becomes "The Bund" */
const shortN = n => { const s = String(n).replace(/\s*\([^)]*\)/g, '').trim(); if (s.length <= 26) return s; const m = s.match(/^(.{6,}?)(?: and | et | & |, | – | \/ )/i); return m ? m[1] : s; };
function cardFill(L_, r) {
  L_.forEach(it => {
    const id = r.items.indexOf(it), H = A(it.hub);
    guideLoad(H.c).then(d => {
      if (last !== r || !d || d === 'err' || !d.sights || it.city < 60) return;
      let P; try { P = gPlan(d, it, H); } catch (e) { return; }
      const a = document.querySelector(`[data-cst][data-id="${id}"]`), b = document.querySelector(`[data-cdc="${id}"]`), S_ = P.steps.filter(x => x.type === 'sight').map(x => x.s.n), c = dayCost(P, it).tot;
      if (a && S_.length) a.textContent = nb(S_.slice(0, 2).map(shortN).map((n, i) => i ? lowArt(n) : n).join(CL().and));
      if (b && c) b.textContent = CL().dayC(eu(c));
    });
  });
}
/* ---------- real prices three days before and after (our own function), never an estimate ----------
   Kiwi.com takes a limited number of questions from all our visitors together, so these are asked for only when
   people scroll near them, once per search. They follow the filters, so each price is the one the page shows for that day. */
const DAYS = {}; let dayEye = null, dayT = 0, dayKey = '';
function daysFill(r) {
  clearTimeout(dayT); if (dayEye) { dayEye.disconnect(); dayEye = null; }
  const el = document.getElementById('clDays'); if (!el || !api || !api.days) return;
  const only = r.only || [], via = $('#via').value, w = CL(), k = `from=${r.O.c}&to=${r.D.c}&date=${r.ds}&min=${r.qmin}&cur=${CUR}&h=${$('#min').value}${night ? '&n=1' : ''}${$('#serene').checked ? '&s=1' : ''}${only[0] ? '&oa=' + only[0] : ''}${only[1] ? '&da=' + only[1] : ''}${via ? '&via=' + via : ''}`, head = `<h3>${esc(w.days)}</h3>`; dayKey = k;
  const draw = j => {
    const box = document.getElementById('clDays'); if (last !== r || dayKey !== k || !box) return;
    const own = twOneIt(r), L_ = [...((j && j.days) || []).filter(x => x.ok && x.date !== r.ds), { date: r.ds, price: own ? own.price : null, hub: own ? own.hub : null, night: !own && !!nightTip(r) }].sort((a, b) => a.date < b.date ? -1 : 1);
    if (L_.length < 2) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = head + `<div class="cl-dr">${L_.map(x => `<button type="button" data-cday="${esc(x.date)}" aria-pressed="${x.date === r.ds}"><small>${esc(dfmt({ weekday: 'short', day: 'numeric', month: 'short' }, x.date))}</small><b>${x.price ? eur(x.price) : '–'}</b><i>${esc(x.hub ? cn(A(x.hub)) : x.more ? w.dayQ : x.night ? w.dayN : w.dayNo)}</i></button>`).join('')}</div>`;
    const s = box.querySelector('.cl-dr'), on = s.querySelector('[aria-pressed=true]'); s.scrollLeft = on.offsetLeft - s.offsetLeft - (s.clientWidth - on.offsetWidth) / 2;   // the chosen day in the middle
  };
  if (DAYS[k] && DAYS[k].days) { draw(DAYS[k]); return; }
  el.hidden = false; el.innerHTML = head + `<p class="cl-mut cl-dw">${esc(w.dayLoad)}</p>`;
  const go = () => {
    if (!DAYS[k]) DAYS[k] = fetch('/api/flights?days=1&' + k).then(x => x.ok ? x.json() : null).catch(() => null).then(j => { if (j && j.days && j.days.some(x => x.ok)) DAYS[k] = j; else delete DAYS[k]; return j; });
    DAYS[k].then(draw);
  };
  if (DAYS[k]) { go(); return; }
  dayEye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { dayEye.disconnect(); dayEye = null; dayT = setTimeout(go, 500); } }, { rootMargin: '500px 0px' }); dayEye.observe(el);
}
/* the money of the country you leave from */
/* "Old town and the Royal Castle": the second name does not start with a capital article */
function lowArt(n) { return n.replace(lang === 'en' ? /^The(?= )/ : /^(?:Le|La|Les)(?= )|^L(?=[’'])/, m => m.toLowerCase()); }
const curOf = o => (A(o) || {}).cc === 'GB' ? 'GBP' : 'EUR';
/* ---------- plans you keep: on this device only, with a clear "not booked yet" ---------- */
const PLK = 'laygo_plans';
const plansGet = () => { try { const l = JSON.parse(localStorage.getItem(PLK) || '[]'); return Array.isArray(l) ? l.filter(x => x && x.h && A(x.h)) : []; } catch (e) { return []; } };
const plansSet = l => { try { localStorage.setItem(PLK, JSON.stringify(l.slice(0, 12))); } catch (e) { } plansDraw(); };
function planKeep(it) {
  const u = lvURL(it).split('?live=')[1].split('#')[0], l = plansGet().filter(x => x.u !== u);
  plansSet([{ u, h: it.hub, s0: it.s0, s1: it.s1, e: it.explore, n: it.overnight ? 1 : 0, p: it.price || 0, cur: CUR, o: last && last.O && !it.own ? last.O.c : '', d: last && last.D && !it.own ? last.D.c : '', b: 0 }, ...l]);
}
function plansDraw() {
  const el = document.getElementById('myPlans'); if (!el) return; const l = plansGet().filter(x => x.s1 > Date.now() - 864e5), w = CL(); el.hidden = !l.length; if (!l.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<h2>${esc(w.plans)}</h2><ul>${l.map(x => { const H = A(x.h), it = { hub: x.h, explore: x.e, overnight: !!x.n }, d = Escale.localDate(H.tz, x.s0); return `<li><div><b>${esc(stayIn(it))}</b><span>${esc(dfmt({ weekday: 'short', day: 'numeric', month: 'long' }, d))}${x.o ? ` · ${esc(cn(A(x.o)))} → ${esc(cn(A(x.d)))}` : ''}</span><em class="${x.b ? 'ok' : ''}">${esc(x.b ? w.booked : w.planOnly)}</em></div><div class="cl-pa"><a href="?live=${esc(x.u)}#${lang}">${esc(x.s0 - Date.now() < 36 * 36e5 ? w.startDay : w.openP)}</a>${x.b ? '' : `<button type="button" data-cbooked="${esc(x.u)}">${esc(w.markB)}</button>`}<button type="button" class="q" data-cdel="${esc(x.u)}">${esc(w.delP)}</button></div></li>`; }).join('')}</ul>`;
}
/* ---------- before you leave for Kiwi.com: keep the plan first ---------- */
function leaveSheet(it, href) {
  const w = CL();
  pop(w.leaveT, `<p class="pop-p">${esc(w.leaveS)}</p><div class="cl-lv"><button type="button" data-csave>${esc(w.keep)}</button><button type="button" data-csend>${esc(w.send)}</button><button type="button" data-ccal>${esc(w.cal)}</button><p class="cl-ok" role="status"></p>${href ? `<a class="cl-go" href="${esc(href)}" target="_blank" rel="${bookRel}">${esc(w.goK)}</a>` : ''}</div>`, 'cl-pop');
  LV_IT = it;
}
let LV_IT = null;
const lvSay = x => { const o = document.querySelector('.cl-lv .cl-ok'); if (o) o.textContent = x; };
async function planSend(it) {
  const H = A(it.hub), w = CL(), d = dfmt({ day: 'numeric', month: 'long' }, Escale.localDate(H.tz, it.s0)), title = w.sendT(stayIn(it), d), url = lvURL(it);
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title, text: title, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(title + '\n' + url); lvSay(w.copied); } catch (e) { location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`; }
}
function planCal(it) { const keep = LIVE; LIVE = { it, H: A(it.hub), delay: 0, url: lvURL(it) }; try { liveICS(); } finally { LIVE = keep; } }
/* ---------- the second door: people who already have a long layover ---------- */
const zoned = (tz, s) => { const g = Date.parse(s + ':00Z'); let ms = g - tzOff(tz, g) * 6e4; ms = g - tzOff(tz, ms) * 6e4; return ms; };
function ownItem(code_, land, off) {
  const H = A(code_); if (!H || !land || !off) return null; const arr = zoned(H.tz, land), dep = zoned(H.tz, off), lay = (dep - arr) / 6e4; if (!(lay > 0)) return null;
  const exit = H.ex || 40, tr = H.tr || 45, buf = H.cc === 'US' ? 130 : 100, city = Math.max(0, lay - exit - 2 * tr - buf), s0 = arr + (exit + tr) * 6e4, s1 = s0 + city * 6e4;
  let aw = 0, sl = 0; for (let x = s0; x < s1; x += 6e5) { const h = +t(H.tz, x).slice(0, 2); if (h >= 7 && h < 23) aw += 10; else if (h < 5) sl += 10; }
  const l = (a, b, d, r_) => ({ a, b, dep: d, arr: r_, dur: Math.round((r_ - d) / 6e4), car: '', fn: '' });
  return { own: true, hub: H.c, legs: [l('', H.c, arr - 18e6, arr), l(H.c, '', dep, dep + 18e6)], lay, exit, tr, buf, city, explore: Math.min(aw, city), overnight: sl >= 180, day: 0, days: [], s0, s1, ent: 'check', price: 0, dur: 0, dest: '' };
}
function ownOpen(it) {
  const H = A(it.hub), w = CL(); let el = document.getElementById('ownDay');
  if (!el) { el = document.createElement('div'); el.id = 'ownDay'; el.className = 'own'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  const old = document.querySelector('#res #guidePh'); if (old) { state.det = null; render(); }
  el.style.cssText = cityCss(H.c); el.hidden = false; document.body.classList.add('mopen', 'ownon'); cityOn(H.c);
  it.mode = tmKey(it);
  el.innerHTML = `<div class="own-in cl-det"><div class="dhead"><div class="dh-t"><b>${esc(stayYour(it))}</b></div><button type="button" class="x xx" data-cown="0" aria-label="${esc(w.ownX)}">✕</button></div>${phead(it)}<section class="gd" id="guidePh"></section><details class="cl-rest" data-rest><summary><b>${esc(w.restH(cn(H)))}</b><span>${esc(w.restS)}</span></summary><section class="gd" id="guideMore"></section></details><div class="bbar"><div class="bb-t"><small>${esc(t(H.tz, it.s0))} → ${esc(t(H.tz, it.s1))}</small></div><div class="bb-a">${Math.abs(it.s0 - Date.now()) < 36 * 36e5 ? `<button type="button" class="bb-go" data-cstart>${esc(w.startDay)}</button>` : `<button type="button" class="bb-go" data-ckeep>${esc(w.keep)}</button>`}</div></div></div>`;
  OWN = it; guideMount(document.getElementById('guidePh'), it, null); el.scrollTop = 0; const x = el.querySelector('.xx'); if (x) x.focus({ preventScroll: true });
}
let OWN = null;
function ownClose() { const el = document.getElementById('ownDay'); if (!el || el.hidden) return; el.hidden = true; el.innerHTML = ''; OWN = null; GM = null; document.body.classList.remove('mopen', 'ownon'); cityOff(); }
function ownDraw() {
  const el = document.getElementById('ownForm'); if (!el) return; const w = CL(), v = { c: (el.querySelector('#owC') || {}).value || '', l: (el.querySelector('#owL') || {}).value || '', o: (el.querySelector('#owT') || {}).value || '' };
  /* the layover cities, and those with stops chosen by hand such as Beijing */
  const hubs = DATA.filter(a => a.car || HOSTEL[a.c]).sort((a, b) => cn(a).localeCompare(cn(b), lang)), now = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  el.innerHTML = `<label>${esc(w.ownC)}<select id="owC"><option value="">${esc(w.ownP)}</option>${hubs.map(a => `<option value="${a.c}"${a.c === v.c ? ' selected' : ''}>${esc(cn(a))} (${a.c})</option>`).join('')}</select></label><label>${esc(w.ownL)}<input id="owL" type="datetime-local" min="${now}" value="${esc(v.l)}"></label><label>${esc(w.ownT)}<input id="owT" type="datetime-local" min="${now}" value="${esc(v.o)}"></label><button type="submit" class="cl-go">${esc(w.ownGo)}</button><p class="cl-ok" role="alert"></p>`;
}
/* ---------- the home page: a real trip before and after, and the cheapest extra cities by departure ---------- */
const TRIPS = /*@trips*/;
const EXS = { en: { o: 'LHR', d: 'BKK', dt: '2027-01-31', hub: 'PVG', f: '/example.json' }, fr: { o: 'CDG', d: 'HND', dt: '2027-02-20', hub: 'WAW', f: '/exemple.json' } };
const exTrip = () => { const e = EXS[lang]; return TRIPS.find(x => x.o === e.o && x.d === e.d) || TRIPS[0]; };
const moneyIn = (n, cur) => money(n, cur || 'EUR');
const dayL = d => dfmt({ day: 'numeric', month: 'long' }, d);
function exDraw() {
  const el = document.getElementById('exCard'); if (!el) return; const x = exTrip(), H = A(x.hub), O = cn(A(x.o)), D = cn(A(x.d)), w = CL(), ph = PHOTOS[H.cityEN], h = hTxt(x.m), c = cn(H);
  el.style.cssText = cityCss(x.hub);
  el.innerHTML = `<div class="ba-a"><small>${esc(w.exDir)}</small><p class="ba-l"><span>${esc(O)}</span><i></i><span>${esc(D)}</span></p><b>${moneyIn(x.dir, x.cur)}</b><p>${esc(w.exOne(D))}</p></div>
   <div class="ba-b">${ph ? `<img src="${esc(ph.u)}" alt="${esc(c)}" width="500" height="333" loading="lazy" decoding="async">` : ''}<div><small>${esc(w.exLay)}</small><p class="ba-l"><span>${esc(O)}</span><i></i><strong>${esc(c)}</strong><i></i><span>${esc(D)}</span></p><b>${moneyIn(x.p, x.cur)}</b><p>${esc(w.exTwo(h, c, D))}</p></div></div>
   <button type="button" class="cl-go" data-demo="0">${esc(w.exGo)}</button><p class="cl-mut">${esc(w.exSeen(dayL(x.dt), dayL(x.at)))}</p>`;
}
const ORG = ['LHR', 'MAN', 'EDI', 'DUB', 'CDG'];
let orgNow = '';
const orgGuess = () => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { } return z === 'Europe/Dublin' ? 'DUB' : lang === 'fr' ? 'CDG' : 'LHR'; };
function dealsDraw() {
  const el = document.getElementById('deals'); if (!el) return; const w = CL(), o = ORG.includes(orgNow) ? orgNow : orgGuess(), L_ = TRIPS.filter(x => x.o === o && x.dt >= today()); el.hidden = !L_.length && !orgNow; if (el.hidden) return;
  el.innerHTML = `<h3>${esc(w.deals)}</h3><div class="dl-o" role="group" aria-label="${esc(L.from)}">${ORG.map(x => `<button type="button" data-corg="${x}" aria-pressed="${x === o}">${esc(cn(A(x)))}</button>`).join('')}</div>
   <ul>${L_.map(x => { const H = A(x.hub), ph = PHOTOS[H.cityEN]; return `<li><button type="button" data-ctrip="${x.o},${x.d},${x.dt}">${ph ? `<img src="${esc(ph.u)}" alt="" width="72" height="72" loading="lazy" decoding="async">` : '<i></i>'}<span><b>${esc(stayIn({ hub: x.hub, explore: x.m, overnight: !!x.n }))}</b><small>${esc(w.dealR(cn(A(x.o)), cn(A(x.d)), dayL(x.dt)))}</small></span><span class="dl-p"><b>${moneyIn(x.p, x.cur)}</b><small>${esc(x.dir ? w.dealD(moneyIn(x.dir, x.cur)) : w.dealN)}</small></span></button></li>`; }).join('')}</ul>
   <p class="cl-mut">${esc(w.dealsS(dayL((L_[0] || TRIPS[0]).at)))}</p>`;
}
function homeDraw() { exDraw(); dealsDraw(); }
/* ---------- the example: a real search kept with its date, opened in one tap on its city ---------- */
async function openExample() {
  const X = EXS[lang]; $('#from').value = label(A(X.o)); $('#to').value = label(A(X.d)); $('#date').value = X.dt; $('#ret').value = ''; try { syncDates(); } catch (e) { }
  document.body.classList.add('searched');
  try {
    const j = await (await fetch(X.f)).json(), r = Escale.fromReal(X.o, X.d, j.conn || [], j.direct || [], { ...opts(), quick: j.fast || [] });
    Object.assign(r, { ds: X.dt, only: [], pass: $('#pass').value, strip: [], qmin: 5, at: j.at, cur: j.currency || 'EUR', live: false, ex: true, st: { sort: sort0(), hub: null, sel: null, shown: 8, open: null } });
    CURQ = r.cur; reqId++; busy = false; trips = { out: r }; cur = 'out'; view = 'list'; syncCur(); share(X.o, X.d, X.dt, '', []); dock(); render(); toRes();
    const it = r.items.filter(x => x.hub === X.hub && x.explore >= 240).sort((a, b) => a.price - b.price)[0] || r.items[0]; if (it) { mEnter = true; state.det = r.items.indexOf(it); render(); }
  } catch (e) { run(); toRes(); }
}
/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-cpass],[data-cpassq],[data-callc],[data-cask],[data-cleave],[data-ckeep],[data-cstart],[data-csave],[data-csend],[data-ccal],[data-cbooked],[data-cdel],[data-cown],[data-demo],[data-cday],[data-ctrip],[data-corg],[data-cnow]'); if (!b) return;
  const s = b.dataset, w = CL(), it = OWN || (state && last && state.det != null ? withMode(last.items[state.det]) : null);
  if (s.cpass) { setPass(s.cpass); const L_ = b.closest('.cl-pass'); if (L_) L_.remove(); if (last && !busy) show(); }
  else if ('cpassq' in s) { const d = document.createElement('div'); d.innerHTML = passHtml(); b.closest('.cl-pl').replaceWith(d.firstChild); }
  else if ('callc' in s) { state.allc = 1; render(); }
  else if ('cask' in s) { const c = document.getElementById('chB'); if (c) c.click(); }
  else if ('cleave' in s && it) { e.preventDefault(); leaveSheet(it, b.href); }
  else if ('cstart' in s && it) { planKeep(it); ownClose(); openLive(it); }
  else if ('ckeep' in s && it) { planKeep(it); leaveSheet(it, ''); lvSay(w.kept); }
  else if ('csave' in s && LV_IT) { planKeep(LV_IT); lvSay(w.kept); }
  else if ('csend' in s && LV_IT) planSend(LV_IT);
  else if ('ccal' in s && LV_IT) planCal(LV_IT);
  else if (s.cbooked) plansSet(plansGet().map(x => x.u === s.cbooked ? { ...x, b: 1 } : x));
  else if (s.cdel) plansSet(plansGet().filter(x => x.u !== s.cdel));
  else if ('cown' in s) ownClose();
  else if ('demo' in s) openExample();
  else if (s.corg) { orgNow = s.corg; dealsDraw(); }
  else if ('cnow' in s) { if (last) last.st.det = null; run(); toRes(); }
  else if (s.cday) { $('#date').value = s.cday; try { syncDates(); } catch (e2) { } run(); }
  else if (s.ctrip) { const [o, d, dt] = s.ctrip.split(','); $('#from').value = label(A(o)); $('#to').value = label(A(d)); $('#date').value = dt; $('#ret').value = ''; try { syncDates(); } catch (e2) { } run(); toRes(); }
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-flt]') && state) state.flt = d.open; if (d.matches && d.matches('details[data-rest]')) { if (d.open) FOPEN.add('rest'); else FOPEN.delete('rest'); } }, true);
document.addEventListener('submit', e => {
  if (e.target.id !== 'ownForm') return; e.preventDefault(); const f = e.target, say = x => { f.querySelector('.cl-ok').textContent = x; }, w = CL();
  const it = ownItem($('#owC').value, $('#owL').value, $('#owT').value); if (!it) { say(w.ownE); return; } if (it.city < 60) { say(w.ownS); return; } say(''); ownOpen(it);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && OWN && !document.querySelector('dialog[open]')) ownClose(); });
ownDraw(); plansDraw(); homeDraw();
/* from a city guide: the form for people who already have a layover, with the city filled in */
{ const u = new URL(location.href), c = u.searchParams.get('own'), b = document.getElementById('ownBox'); if (c && A(c) && b) { b.open = true; const s = document.getElementById('owC'); if (s) s.value = A(c).c; u.searchParams.delete('own'); try { history.replaceState(history.state, '', u); } catch (e) { } const go = () => b.scrollIntoView({ block: 'start' }); setTimeout(go, 80); addEventListener('load', () => setTimeout(go, 60)); } }
