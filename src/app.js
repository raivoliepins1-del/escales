{
Escale.init(DATA);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = c => Escale.get(c);
/*@brand*/
const S = (() => { try { return JSON.parse(localStorage.getItem('escale') || '{}'); } catch (e) { return {}; } })();
const save = o => { try { localStorage.setItem('escale', JSON.stringify(Object.assign(S, o))); } catch (e) { } };
/* ?via=IST: a city guide page sends you here with its city as the layover */
const VIA0 = (() => { try { const a = A((new URLSearchParams(location.search).get('via') || '').toUpperCase()); return a ? a.c : ''; } catch (e) { return ''; } })();
// laygo.fr/en is the English page, so search engines can find it
const EN_PAGE = /^\/en(\.html)?$/.test(location.pathname);
let lang = location.hash === '#en' ? 'en' : location.hash === '#fr' ? 'fr' : EN_PAGE ? 'en' : (S.lang === 'en' ? 'en' : 'fr');

// French grammar helpers
const aV = c => c.startsWith('Le ') ? 'au ' + c.slice(3) : 'à ' + c;
const deV = c => c.startsWith('Le ') ? 'du ' + c.slice(3) : /^[AEIOUÉÈÊÂHaeiouéh]/.test(c) ? 'd’' + c : 'de ' + c;

const T = {
 fr: {
  abT: 'À propos', howH: 'Trouver un vol avec longue escale', howLead: 'Ta correspondance devient une visite. LayGo s’occupe des calculs.',
  s1t: 'Tu cherches ton vol', s1: 'Départ, arrivée, date.', s2t: 'Ton vrai temps en ville', s2: 'Frontière, trajet et marge déjà déduits.', s3t: 'L’IA prépare ta balade', s3: 'De vrais lieux, selon tes goûts.', s4t: 'Tu repars à l’heure', s4: 'Un signal te dit quand rentrer.',
  cmpT: 'La même escale de 16 h 50 à Bangkok', cmpS: 'Paris → Tokyo, vols réels Kiwi.com', cWoT: 'Sans LayGo', cWo: 'Tu attends à la porte, tu ne vois rien.', cWoBar: '16 h 50 à l’aéroport', cWiT: 'Avec LayGo', cWi: 'Tu sors, tu explores, tu rentres avec de la marge.', cWiBar: '13 h 10 à Bangkok', lgA: 'Aéroport et frontière', lgT: 'Trajet vers le centre', lgC: 'En ville', st1: 'en ville', st2: 'par rapport au vol direct', st3: 'calcul à faire toi même',
  popH: 'Escales populaires', popA: 'Voir toutes les villes', navGl: 'Guides d’escale', navGlS: 'Guides', navHow: 'Comment ça marche', moreF: 'Plus de filtres', lessF: 'Moins de filtres', downT: 'Découvrir', likesQ: 'Tu aimes quoi ?', likesAria: 'Tes goûts, pour préparer ta balade en ville', forYou: { food: 'Top pour la food', art: 'Top pour l’art', arch: 'Belle architecture', nature: 'Top pour la nature', shop: 'Top pour le shopping', views: 'Belles vues', quirky: 'Top pour l’insolite' }, forYouS: l => `Ton plan suit tes goûts : ${l}.`, forYouC: 'pour toi', citiesOn: (n, d) => `${n} ${n > 1 ? 'villes' : 'ville'} sur ta route vers ${d}.`, whichOne: 'Laquelle veux-tu découvrir ?',  calEst: '€ à €€€ : jours souvent moins chers ou plus chers, selon nos estimations. Les vrais prix s’affichent après la recherche.', calLv: ['souvent moins cher', 'prix moyen', 'souvent plus cher'], calHint: 'Choisis départ et arrivée pour voir les prix', fromPh: 'Ville ou aéroport', toPh: 'Où vas-tu ?', pickDate: 'Choisis une date', needFrom: 'Choisis d’abord ta ville de départ.', needTo: 'Choisis ta destination.', needDate: 'Choisis ta date de départ.', downRes: 'Voir tes escales', downAria: 'Découvrir comment LayGo fonctionne',
  usualH: 'Le vol direct', usualS: 'Vols directs trouvés sur Kiwi.com', uDirect: 'Vol direct', uShort: (h, c) => `Escale de ${h} à ${c}`, uNoCity: '😴 Aucune ville en route', uGate: h => `🪑 ${h} à l’aéroport`, laygoH: 'Avec LayGo : une ville en plus', laygoS: 'Même destination, avec des heures pour visiter une ville en route.', vsLess: (e, k) => `−${e} vs ${k === 'direct' ? 'le direct' : 'le plus rapide'}`, vsMore: (e, k) => `+${e} vs ${k === 'direct' ? 'le direct' : 'le plus rapide'}`, vsSame: k => `même prix que ${k === 'direct' ? 'le direct' : 'le plus rapide'}`, tot: 'au total', 
  cTown: 'en ville', photoCred: 'Crédits photos', cDay: 'de jour', cDusk: 'en partie de nuit', cWin: (a, b) => `En ville ${a} → ${b}`, cBest: { town: '⏳ Le plus de temps en ville', price: '💸 Le moins cher', fast: '⚡ Le plus rapide', day: '☀️ Tout en plein jour' }, cArr: (c, h, x) => `Arrivée à ${c} ${h}${x > 15 ? ` · ${hm(x)} de plus` : ' · aussi rapide'}`, cArrA: (c, h, x) => `Arrivée à ${c} à ${h}, ${x > 15 ? `${hm(x)} de plus que le trajet le plus rapide` : 'aussi rapide que le trajet le plus rapide'}`, share: 'Copier le lien', shared: 'Lien copié', searching: 'On cherche tes escales…', cSaved: e => `${e} économisés`, cExtra: e => `+${e} vs direct`, cAria: (c, h, m) => `${c} : ${h} en ville, ${m}. Voir le détail`, cHint: 'Touche une ville pour voir le détail.', closeDet: 'Fermer', moreInfo: 'Moins cher un autre jour ? Compare les dates et le vol direct',
  navRights: 'Tes droits', navRightsS: 'Droits', navHowS: 'Concept', backRights: '← Retour à la recherche', goodT: 'Bon à savoir', goodLead: 'Argent, numéros d’urgence, sécurité et internet, ville par ville.', allAp: 'tous les aéroports', onlyAp: c => `Seulement les vols de ${c}.`, anyAp: c => `Chercher tous les aéroports ${deV(c)}`, fromAp: c => `Part de ${c}.`, toAp: c => `Arrive à ${c}.`, noAp: 'Aucune escale avec cet aéroport ce jour‑là.',
  heroA: 'Va jusqu’à ta destination,', heroB: 'mais explore plus.', ptT: 'Bien préparer ton escale', lgM: 'Mentions légales', lgP: 'Confidentialité', lgS: 'Aide', navApp: 'L’app', navAppS: 'App', apBeta: 'Essayer la bêta (TestFlight)', apA: 'Profite de la ville.', apB: 'On surveille l’heure.', apLead: 'L’app LayGo pour iPhone t’accompagne pendant ton escale, de l’atterrissage au décollage.', apL1: 'Trouve ton escale et garde tes voyages', apL2: 'Ton plan de visite, calé sur ton vol', apL3: 'Le temps qu’il te reste en ville, toujours sous les yeux', apStore: 'Bientôt sur l’App Store', apGet: 'Télécharger sur l’App Store', apBuySoon: 'Bientôt dans l’app iPhone', apYear: 'Commencer ma semaine gratuite', apPass: 'Prendre un pass', apS1: 'L’app LayGo : la recherche d’escale', apS2: 'L’app LayGo : le temps restant à Copenhague et l’étape en cours', apWhat: 'Fonction', apFree: 'Gratuit', apYes: 'Inclus', apNo: 'Non inclus', apSoon: '{NMAP} villes', apR1: 'Trouver une escale, les guides et ton plan', apR2: 'Quoi faire maintenant, étape par étape', apR3: 'Des alertes avant chaque étape et pour repartir à temps', apR4: 'Le plan s’adapte si tu restes plus longtemps', apR5: 'Le compte à rebours sur l’écran verrouillé', apR6: 'Cartes et métro sans internet', apY: 'Tous tes voyages', apYp: '19,99 € par an', apYs: 'Première semaine gratuite, puis 19,99 € chaque année jusqu’à annulation.', apP: 'Un voyage', apPp: '4,99 €', apPs: 'Payé une fois, sans abonnement.', apNote: 'Tu t’abonnes et tu paies dans l’app, avec ton compte Apple. Prix pour la France. La semaine gratuite est pour les nouveaux abonnés.', campA: 'Un billet.', campB: 'Une ville', campC: 'en plus.', campQ: 'On sort ?', heroS: 'LayGo planifie ton voyage : il trouve les meilleures escales, souvent moins chères, et organise ton temps dans la ville.', v1: '🏙️ Une ville en plus sur ta route', v2: '💶 Souvent moins cher que le direct', v3: '⏱️ Toujours à l’heure pour ton vol', j1: 'Départ', j2: 'Escale : la ville en bonus', j3: 'Destination',
  skip: 'Aller aux résultats', pitch: 'Ton escale n’est plus une attente. C’est une ville. LayGo trouve le vol qui te laisse le temps de la découvrir.', demo: 'Prototype · horaires et prix simulés',
  from: 'Départ', to: 'Arrivée', outDate: 'Aller', retDate: 'Retour (facultatif)', pass: 'Passeport', passEU: 'UE / Schengen', passOther: 'Autre passeport', go: 'Trouver mon escale',
  atLeast: 'Au moins', inTownS: 'en ville', serene: 'Mode serein (30 min de marge en plus)', dayMode: 'En journée', nightMode: 'Avec une nuit', segAria: 'Type d’escale', viaL: 'Escale souhaitée', viaAny: 'Peu importe', short: 'Correspondances courtes aussi', swap: 'Inverser départ et arrivée', resAria: 'Résultats',
  copy: 'Copier le résumé', walkBtn: 'Préparer mon parcours en ville →', copied: 'Copié ✓', copyFail: 'Copie impossible', copyPrompt: 'Copier le prompt', seePrompt: 'Voir le prompt du guide IA',
  howT: 'Comment LayGo calcule ton temps en ville', how1t: '1. On part de la correspondance', how1: 'Durée entre l’arrivée du premier vol et le départ du second, sur un même billet : si le premier vol a du retard, la compagnie te replace.',
  how2t: '2. On retire tout ce qui n’est pas la ville', how2: 'Sortie de l’avion et contrôle aux frontières (20 min en Schengen, 30 à 60 min ailleurs), trajet entre l’aéroport et le centre à l’aller et au retour, puis la marge avant le vol suivant (1 h 15 en Schengen, 1 h 40 à l’international, 2 h 10 vers les États-Unis).',
  how3t: '3. On garde les heures qui comptent', how3: 'Seules les heures entre 7 h et 23 h comptent comme temps à explorer. On indique aussi les heures de jour (lever et coucher du soleil calculés pour la date) et les formalités pour sortir de l’aéroport. Le classement est expliqué au‑dessus des résultats.',
  hoodT: 'Ce qui se passe quand tu cherches', f1t: '1. On trouve les vrais vols', f1: 'LayGo cherche les vols et les prix réels, et garde ceux qui s’arrêtent assez longtemps dans une ville.', f2t: '2. On compte ton vrai temps libre', f2: 'On retire la frontière, le trajet vers le centre et retour, et une marge avant ton vol. Le reste, c’est ton temps en ville.', f3t: '3. On prépare ta visite', f3: 'Le guide IA choisit des lieux réels qui tiennent dans ce temps, et te dit quand repartir pour ne pas rater ton vol.',
  fine: 'Prototype de démonstration. Les aéroports, fuseaux horaires, compagnies et hubs sont réels ; les horaires et les prix sont simulés de façon déterministe à partir des distances. En production, la recherche se branche sur une API de vols (Duffel, Ignav ou résultats Google Flights). Règles d’entrée indicatives pour les passeports de l’UE, à vérifier avant de réserver. Temps de trajet entre l’aéroport et le centre estimés.',
  noDep: 'Je ne trouve pas la ville de départ. Choisis une ville dans la liste.', noArr: 'Je ne trouve pas la ville d’arrivée. Choisis une ville dans la liste.', same: 'Départ et arrivée identiques.',
  noRoute: (o, d, dir) => `<b>${o} → ${d}</b> : aucune escale pertinente sur ce trajet. ${dir ? 'Le vol direct reste la meilleure option.' : 'Le trajet est trop court pour passer par un hub.'}`,
  viaHead: (o, d, v) => `${o} → ${d} via ${v}`, viaSame: v => `${v} est déjà ton point de départ ou d’arrivée.`, viaNoCar: (car, v) => `${car || 'Aucune compagnie basée ' + aV(v)} ne relie pas ces deux villes via ${v}.`, viaDetour: (v, p) => `Passer par ${v} rallonge le trajet de ${p} % : trop de détour pour être proposé.`,
  viaShort: (v, h) => `les correspondances ${aV(v)} à cette date laissent moins de ${h} en ville. Essaie une date voisine ou baisse le curseur.`, viaNone: v => `aucun vol ne passe par ${v} à cette date.`, seeAll: 'Voir toutes les escales', nearVia: v => `Dates voisines via ${v}`,
  title: (o, d) => `${o} → ${d}`, titleBest: (h, c) => ` : ${h} ${aV(c)}`, titleSave: e => `, et ${e} de moins que le direct`, titleNone: h => ` : pas d’escale de ${h} à cette date`,
  headP: (n, h, m) => `${n} ${n > 1 ? 'itinéraires te laissent' : 'itinéraire te laisse'} au moins ${h} en ville, dans ${m} ${m > 1 ? 'villes' : 'ville'} d’escale. Temps calculé porte à porte : frontières, trajet vers le centre et marge de retour déjà déduits.`,
  kBest: 'Meilleure escale', kBestSub: (h, e) => `${h} à explorer, ${e}`, kNoneF: 'Aucune', kNoneM: 'Aucun', kLower: 'Baisse le temps minimum', kCheap: 'Escale la moins chère', kCheapSub: (c, h) => `${c}, ${h} en ville`, kDirect: 'Vol direct', kDirectSub: h => `${h} de vol`, kConn: 'Correspondance obligatoire', kSave: 'Économie maximale', kSaveSub: c => `en passant par ${c}`, kFast: 'Le plus rapide', kFastVia: c => `via ${c}`, kFastDirect: 'vol direct',
  ref: (car, a, b, d, p) => `Repère : vol direct <b>${car}</b> ${a} → ${b}, <b>${d}</b>, <b>${p}</b>. Aucune ville en route.`,
  otherDates: 'Autres dates : meilleure escale par jour', datesAria: 'Dates voisines', sortAria: 'Trier', sorts: { best: 'Meilleure escale', city: 'Plus de temps en ville', price: 'Moins cher', fast: 'Plus rapide' }, hubsAria: 'Villes d’escale', all: 'Toutes',
  emptyList: (h, inCity) => `Aucune escale d’au moins ${h} ${inCity ? 'dans cette ville' : 'à cette date'}. ${$('#min').value > 3 ? 'Baisse le curseur ou essaie' : 'Essaie'} une autre date.`, more: n => `Voir ${n} ${n > 1 ? 'autres itinéraires' : 'autre itinéraire'}`,
  tripAria: 'Trajet affiché', outL: 'Aller', retL: 'Retour', chosen: (c, h) => `Escale choisie : ${c}, ${h}`, toChoose: 'Escale à choisir', dayNone: 'aucune',
  leads: ['Une vraie journée', 'De belles heures', 'Le temps d’un quartier et d’un bon repas', 'Juste de quoi prendre l’air', 'Pas le temps de sortir'],
  whyBody: (lead, c, a, b) => `${lead} ${aV(c)} : tu atterris à ${a} et tu redécolles à ${b}`, whySave: e => `, pour ${e} de moins que le direct`, whyDark: ' Attention, il fera nuit une bonne partie du temps.', whyNight: ' Tu dors sur place.',
  verdict: { great: '✨ Belle escale', express: '⚡ Escapade express', coffee: '☕ Un café en ville', stay: '🛋️ Reste à l’aéroport' },
  toExplore: h => `<b>${h}</b> à explorer`, ofDay: h => `dont ${h} de jour`, lessDirect: e => `${e} de moins que le direct`, moreDirect: e => `${e} de plus que le direct`, journey: h => `${h} de trajet`, moreFast: h => ` · ${h} de plus que le plus rapide`,
  tlCity: (r, c) => `${r} ${aV(c)}`, atAirport: h => `${h} à l’aéroport`, tlAria: (a, m, b) => `Frise : vol de ${a}, ${m}, puis vol de ${b}`, inTown: h => `${h} en ville`,
  segCity: 'en ville', segDay: 'jour', segNight: 'nuit', segT: { cityT: 'En ville', f1: 'Vol 1', exit: 'Sortie et frontière', airport: 'Aéroport', toC: 'Trajet vers le centre', dayT: 'En ville, de jour', nightT: 'En ville, de nuit', back: 'Retour à l’aéroport', margin: 'Marge avant le vol, sécurité comprise', f2: 'Vol 2' },
  flightOf: (car, h) => `${car} · ${h} de vol`, layoverOf: h => ` · escale ${h}`,
  bSame: 'Un seul billet', bHotel: 'Nuit sur place : hôtel à prévoir', bDark: 'Surtout de nuit : peu de lumière', bDayT: '☀ En journée', bEve: '☾ Plutôt en soirée', ist20: 'Avec Turkish Airlines : hôtel offert (escale de 20 h et plus) ou visite Touristanbul (jusqu’à 24 h), au choix', ist6: 'Touristanbul : visite guidée gratuite si tu voles avec Turkish Airlines', checkPass: 'Règles d’entrée à vérifier pour ton passeport',
  pick: 'Choisir cette escale', picked: 'Escale choisie ✓', walkPlan: 'Préparer mon parcours →', showCalc: 'Voir le calcul', hideCalc: 'Masquer le calcul',
  calc: ['Correspondance', 'Sortie de l’avion et frontière', 'Trajet vers le centre, aller et retour', 'Marge avant le vol suivant, sécurité comprise', 'Temps en ville', 'Dont entre 7 h et 23 h', 'Dont de jour'], calcNote: (c, h) => `Heures locales ${deV(c)}. Trajet entre l’aéroport et le centre estimé à ${h}.`,
  live: (o, d, n) => `${o} vers ${d} : ${n} ${n > 1 ? 'escales trouvées' : 'escale trouvée'}.`,
  dOut: 'Aller : ', dRet: 'Retour : ', dEsc: 'Escale : ', dSoFar: (e, other) => `${e} pour l’instant · choisis aussi ton escale ${other === 'ret' ? 'retour' : 'aller'}`, dRT: 'pour l’aller et le retour', bonus2: '2 villes en bonus', nextRet: 'Choisir l’escale retour', nextOut: 'Choisir l’escale aller',
  sOut: 'Aller', sRet: 'Retour', sFlight: 'Vol', sLine: (k, ds, o, d, v, h, a, b, car, p) => `${k} ${ds} · ${o} → ${d} via ${v} : ${h} en ville (${a} à ${b}), ${car}, ${p}`, sWalk: c => `Parcours ${aV(c)} :`, sLeave: 'départ vers l’aéroport', sTotal: e => `Total : ${e}`,
  back: '← Retour aux vols', wTitle: c => `Ton itinéraire ${aV(c)}`, wNote: (o, d, dt, c) => `${o} → ${d}, ${dt}. Heures locales ${deV(c)}.`, wIn: 'Tu es en ville', wTotal: h => `${h} au total`, wDay: 'Il fait jour', wNoDay: 'Pas de jour', wLight: h => `${h} de lumière`, wLeave: 'Quitte le centre au plus tard', wFlight: tm => `vol à ${tm}, marge comprise`, range: (a, b) => `${a} à ${b}`, and: ' et ',
  prefsAria: 'Tes préférences', likes: 'Tu aimes', paceL: 'Rythme', budL: 'Budget', bagL: 'Bagage', bagC: 'J’ai un bagage cabine',
  ints: { must: 'Incontournables', food: 'Food', art: 'Art et musées', arch: 'Architecture', shop: 'Shopping', nature: 'Nature', quirky: 'Insolite', views: 'Vues' }, paces: { slow: 'Tranquille', normal: 'Normal', brisk: 'Sportif' }, buds: { low: '€', mid: '€€', high: '€€€' }, budP: { low: 'petit : repas à moins de 15 € par personne, plus de marche, visites gratuites ou peu chères', mid: 'moyen : repas de 15 à 35 € par personne, visites gratuites et payantes, transports en commun', high: 'large : bons restaurants à plus de 35 € par personne, grands musées et monuments, taxis entre les étapes' },
  genBusy: 'Ton guide prépare le parcours…', genAgain: 'Générer un autre itinéraire', gen: 'Générer mon itinéraire', wHint: 'Le guide IA choisit les lieux. LayGo garde la main sur l’horloge : aucune étape ne dépasse ton heure de départ.',
  wYour: 'Ton parcours', startPt: 'Point de départ : ', center: 'centre ville', budEst: ' · Budget estimé : ', onFoot: 'à pied', dark: 'il fera nuit', free: h => `Temps libre : ${h} avant de repartir`, headAir: 'Départ vers l’aéroport', transport: 'Transport vers l’aéroport', retLine: (m, f, h, tm) => `${m}${f ? ' depuis ' + f : ''}, environ ${h}. Ton vol décolle à ${tm}.`,
  cut: l => `Retiré pour ne pas rater ton vol : ${l}.`, aiNote: 'Lieux proposés par le guide IA de LayGo : vérifie les horaires d’ouverture avant d’y aller. Les heures de passage et l’heure de départ sont calculées par LayGo.',
  simL: 'Simuler ton escale en direct', simBig: (tm, h) => `${tm} · il te reste ${h}`, atStop: n => `Tu es à : ${n}`, toStop: n => `En route vers : ${n}`, endWalk: 'Fin du parcours, direction l’aéroport', sig: ['Profite, tu as le temps', 'Termine tranquillement, le retour approche', 'Pars maintenant vers l’aéroport', 'Tu devrais déjà être en route'],
  errNA: 'Le guide IA n’est pas disponible dans cette vue. Ouvre la page dans Claude pour générer ton parcours.', errNG: 'Le guide IA n’a pas été autorisé pour cette page.', errRL: 'Trop de demandes d’un coup, réessaie dans un instant.', errFail: 'Le guide n’a pas réussi à préparer le parcours. Réessaie.', think: 'Ton guide réfléchit…', found: n => `Ton guide a trouvé ${n} ${n > 1 ? 'étapes' : 'étape'}…`,
  rightsT: 'Escale, stopover et tes droits', rightsLead: 'Ce qu’il faut savoir avant de sortir de l’aéroport.',
  r1t: 'Escale ou stopover ?', r1: 'Sur un vol international, une correspondance de moins de 24 h est une escale. Au delà, c’est un stopover : le billet change et peut coûter plus cher. LayGo ne propose que des escales de moins de 24 h.',
  r2t: 'Un seul billet ou deux, ce qui change', r2: 'Avec une seule réservation, la compagnie doit te replacer si elle te fait rater la correspondance. En Europe, tu peux aussi être indemnisé si tu arrives à destination avec plus de 3 h de retard. Avec des billets séparés, rien de tout ça : LayGo ne cherche que des billets sans auto‑transfert et te signale quand deux compagnies sans alliance sont combinées : vérifie alors sur la page de réservation que c’est un seul billet.',
  r3t: 'Si tu rates ton vol, c’est pour toi', r3: 'Rentrer en retard de la ville relève de ta responsabilité : pas de replacement gratuit, et la compagnie peut annuler la suite du billet. Les horaires de LayGo sont des estimations avec une marge : suis le signal « Pars maintenant ».',
  r4t: 'Sortir, c’est entrer dans le pays', r4: 'Visa, ETA, ESTA, carte d’arrivée : les règles dépendent de ton passeport. LayGo affiche celles des passeports de l’UE à titre indicatif. Vérifie toujours sur le site officiel du pays avant de réserver.',
  r5t: 'Ce que LayGo fait, et ne fait pas', r5: 'LayGo calcule et propose, mais ne vend pas de billets : tu réserves chez Kiwi.com, qui est le vendeur. Le parcours est généré par une IA : vérifie les horaires d’ouverture. Tes préférences restent dans ton navigateur.',
  rFine: 'Informations générales, pas un conseil juridique. Les règles exactes dépendent de chaque compagnie et de chaque pays.',
  tipHint: 'Survole ou touche un chiffre souligné pour voir son calcul.', backRes: '← Résultats',
  tBestH: 'Comment on choisit la meilleure escale', tBest: ['Heures de jour en ville', 'Arrivée en ville après 7 h', 'Trajet pas trop long', 'Valise en soute incluse', 'Tes goûts'],
  tCheapH: 'Escale la moins chère', tCheap: h => `Le billet le moins cher parmi les itinéraires qui te laissent au moins ${h} en ville.`,
  tDirectH: 'Vol direct', tDirect: (live, p) => live ? `Le vol sans escale le moins cher ce jour-là sur ${p}, pour comparer.` : 'Le vol sans escale le moins cher ce jour-là (prix simulé), pour comparer.', tNoDirect: 'Aucun vol sans escale sur ce trajet ce jour-là.',
  tSaveH: 'Économie maximale', tSaveC: c => `Escale la moins chère (${c})`, tFastH: 'Le plus rapide', tFast: 'Durée du trajet le plus court, du premier décollage au dernier atterrissage.',
  tExpH: 'Comment on calcule ton temps à explorer', tExpNight: 'Les heures entre 23 h et 7 h ne comptent pas.',
  tDayH: 'Lumière du jour', tDay: x => `Soleil levé pendant ton temps en ville : ${x}.`, tNoDayT: 'Il fera nuit pendant tout ton temps en ville.',
  tPriceH: 'Prix du billet', tPrice: (live, tm, p) => live ? `Total pour 1 adulte, relevé sur ${p} à ${tm}.` : 'Total pour 1 adulte, en euros. Prix simulé à partir de la distance, de la compagnie et du jour.',
  tDeltaH: 'Comparé au vol direct', tThis: 'Ce billet', tLess: 'Tu économises', tMoreP: 'Tu paies en plus',
  tDurH: 'Durée totale du trajet', tLay: c => `Escale ${aV(c)}`, tTot: 'Trajet complet', tFastest: 'Le plus rapide', tMore: 'En plus',
  tVerdictH: 'Le badge dépend du temps à explorer', tVerdict: ['Belle escale : 5 h ou plus', 'Escapade express : 3 à 5 h', 'Un café en ville : 1 h 30 à 3 h', 'Reste à l’aéroport : moins de 1 h 30'],
  tLocal: c => `Heures locales ${deV(c)}`, tLand: 'Atterrissage', tTake: 'Décollage', tInC: 'Dans le centre', tOutC: 'Quitte le centre au plus tard',
  tHub: c => `Le plus de temps à explorer en passant par ${c}. Clique pour ne garder que ${c}.`, tDayCell: 'Meilleure escale ce jour-là : temps à explorer, ville et prix. Clique pour changer de date.',
  srcAria: 'Source des vols', srcDemo: 'Démo', srcLive: 'Vols réels', demoLive: p => `Vols réels · ${p}`,
  loading: (o, d, p) => `Recherche des vols réels ${o} → ${d} sur ${p}…`, loadingRT: 'Aller et retour en cours…',
  liveNote: (tm, p) => `Prix et horaires réels ${p}, relevés à ${tm}. Les prix peuvent changer jusqu’à la réservation.`, skipNote: l => ` Aussi trouvé via ${l}, des villes que LayGo ne couvre pas encore.`,
  book: 'Réserver sur Kiwi.com ↗', bbFrom: (p, c, h) => `${p} · ${h} à ${c}`, bbFine: 'Prix de Kiwi.com, commission possible pour LayGo', bbGuard: 'Si ce sont deux billets séparés, ta correspondance n’est pas protégée : vérifie sur la page de réservation.', bbEst: 'Prix indicatif : le prix final s’affiche sur Kiwi.com.', bookAria: 'Réserver ce vol sur Kiwi.com (nouvel onglet)',
  eNotConn: 'Kiwi.com n’est pas connecté à ton compte. Ajoute-le dans claude.ai, Réglages → Connecteurs, puis réessaie.', eReauth: 'La connexion à Kiwi.com a expiré. Reconnecte-le dans claude.ai, Réglages → Connecteurs.', eDenied: 'LayGo n’a pas l’autorisation d’utiliser Kiwi.com sur cette page.', eApproval: 'LayGo a besoin de ton accord pour interroger Kiwi.com.', eDown: 'Kiwi.com ne répond pas pour l’instant.', eTool: (m, p) => `${p} a renvoyé une erreur : ${m}`, eConf: 'La recherche de vols réels n’est pas encore configurée sur ce site.', eTest: tm => `Mode test Duffel : ce ne sont pas de vrais vols (relevé à ${tm}).`, eOther: 'La recherche de vols réels a échoué.', eNA: 'Les vols réels ne sont pas disponibles dans cette vue. Voici la démo.',
  noLive: (o, d, p) => `<b>${o} → ${d}</b> : ${p} ne trouve aucune correspondance avec une escale assez longue à cette date. Essaie une autre date ou baisse le temps minimum.`,
  retry: 'Réessayer', allow: 'Autoriser et chercher', toDemo: 'Voir la démo', bookNote: 'Prix réel',
  tplPh: { city: '{ville}', code: '{aéroport}', date: '{date}', s0: '{arrivée en centre}', s1: '{départ du centre}', avail: '{minutes disponibles}', days: '{heures de jour}', ints: '{intérêts}', pace: '{rythme}', budget: '{budget}' }, noDays: 'aucune'
 },
 en: {
  abT: 'About', howH: 'Find flights with a long layover', howLead: 'Your connection becomes a visit. LayGo does the maths.',
  s1t: 'You search a flight', s1: 'From, to, date.', s2t: 'Your real time in town', s2: 'Border, transfer and margin already taken off.', s3t: 'AI plans your walk', s3: 'Real places, for your tastes.', s4t: 'You leave on time', s4: 'A signal tells you when to head back.',
  cmpT: 'The same 16h 50m layover in Bangkok', cmpS: 'Paris → Tokyo, real Kiwi.com flights', cWoT: 'Without LayGo', cWo: 'You wait at the gate and see nothing.', cWoBar: '16h 50m at the airport', cWiT: 'With LayGo', cWi: 'You go out, explore, and get back with margin to spare.', cWiBar: '13h 10m in Bangkok', lgA: 'Airport and border', lgT: 'To the centre', lgC: 'In town', st1: 'in town', st2: 'compared with the direct flight', st3: 'calculations for you to do',
  popH: 'Popular layovers', popA: 'See all cities', navGl: 'Layover guides', navGlS: 'Guides', navHow: 'How it works', moreF: 'More filters', lessF: 'Fewer filters', downT: 'Discover', likesQ: 'What do you like?', likesAria: 'Your tastes, used to plan your walk in town', forYou: { food: 'Great for food', art: 'Great for art', arch: 'Great architecture', nature: 'Great for nature', shop: 'Great for shopping', views: 'Great views', quirky: 'Great for offbeat finds' }, forYouS: l => `Your plan follows what you like: ${l}.`, forYouC: 'for you', citiesOn: (n, d) => `${n} ${n === 1 ? 'city' : 'cities'} on your way to ${d}.`, whichOne: 'Which one do you want to see?',  calEst: '€ to €€€: days that tend to be cheaper or dearer, by our own estimates. Real prices show after you search.', calLv: ['often cheaper', 'average price', 'often dearer'], calHint: 'Pick both cities to see prices', fromPh: 'City or airport', toPh: 'Where to?', pickDate: 'Pick a date', needFrom: 'Pick your departure city first.', needTo: 'Pick your destination.', needDate: 'Pick your departure date.', downRes: 'See your layovers', downAria: 'Discover how LayGo works',
  usualH: 'The direct flight', usualS: 'Direct flights found on Kiwi.com', uDirect: 'Direct flight', uShort: (h, c) => `${h} layover in ${c}`, uNoCity: '😴 No city on the way', uGate: h => `🪑 ${h} at the airport`, laygoH: 'With LayGo: one more city', laygoS: 'Same destination, with hours to explore a city on the way.', vsLess: (e, k) => `${e} less than ${k === 'direct' ? 'direct' : 'the fastest'}`, vsMore: (e, k) => `+${e} vs ${k === 'direct' ? 'direct' : 'the fastest'}`, vsSame: k => `same price as ${k === 'direct' ? 'direct' : 'the fastest'}`, tot: 'total', 
  cTown: 'in town', photoCred: 'Photo credits', cDay: 'in daylight', cDusk: 'partly after dark', cWin: (a, b) => `Exploring ${a} → ${b}`, cBest: { town: '⏳ Most time in town', price: '💸 Cheapest', fast: '⚡ Quickest trip', day: '☀️ All in daylight' }, cArr: (c, h, x) => `Lands in ${c} ${h}${x > 15 ? ` · ${hm(x)} longer` : ' · as fast as it gets'}`, cArrA: (c, h, x) => `Lands in ${c} at ${h}, ${x > 15 ? `${hm(x)} longer than the fastest trip` : 'as fast as the fastest trip'}`, share: 'Copy link', shared: 'Link copied', searching: 'Finding your layovers…', cSaved: e => `${e} saved`, cExtra: e => `+${e} vs direct`, cAria: (c, h, m) => `${c}: ${h} in town, ${m}. Show details`, cHint: 'Tap a city to see the details.', closeDet: 'Close', moreInfo: 'Cheaper on another day? Compare dates and the direct flight',
  navRights: 'Your rights', navRightsS: 'Rights', navHowS: 'Concept', backRights: '← Back to search', goodT: 'Good to know', goodLead: 'Money, emergency numbers, safety and internet, city by city.', allAp: 'all airports', onlyAp: c => `Only flights using ${c}.`, anyAp: c => `Search all ${c} airports`, fromAp: c => `Leaves from ${c}.`, toAp: c => `Lands at ${c}.`, noAp: 'No layover with this airport that day.',
  heroA: 'Go to your destination,', heroB: 'but explore more.', ptT: 'Layover essentials', lgM: 'Legal notice', lgP: 'Privacy', lgS: 'Help', navApp: 'The app', navAppS: 'App', apBeta: 'Try the beta (TestFlight)', apA: 'Enjoy the city.', apB: 'We watch the clock.', apLead: 'The LayGo app for iPhone is with you during your layover, from landing to take-off.', apL1: 'Find your layover and keep your trips', apL2: 'Your day plan, timed around your flight', apL3: 'The time you have left in town, always in view', apStore: 'Coming soon to the App Store', apGet: 'Get it on the App Store', apBuySoon: 'Coming soon in the iPhone app', apYear: 'Start my free week', apPass: 'Get a pass', apS1: 'The LayGo app: searching for a layover', apS2: 'The LayGo app: time left in Copenhagen and the current stop', apWhat: 'Feature', apFree: 'Free', apYes: 'Included', apNo: 'Not included', apSoon: '{NMAP} cities', apR1: 'Find layovers, city guides and your day plan', apR2: 'What to do now, stop by stop', apR3: 'Alerts before every stop and when to head back', apR4: 'The plan adapts if you stay longer', apR5: 'Countdown on your Lock Screen', apR6: 'Maps and metro without internet', apY: 'Every trip', apYp: '€19.99 a year', apYs: 'First week free, then €19.99 every year until you cancel.', apP: 'One trip', apPp: '€4.99', apPs: 'Paid once, no subscription.', apNote: 'You subscribe and pay in the app, with your Apple account. Prices for France. The free week is for new subscribers.', campA: 'One ticket.', campB: 'One more', campC: 'city.', campQ: 'Heading out?', heroS: 'LayGo plans your trip: it finds the best layovers, often cheaper, and plans your time in the city.', v1: '🏙️ One more city on your way', v2: '💶 Often cheaper than direct', v3: '⏱️ Always back in time for your flight', j1: 'Departure', j2: 'Layover: a bonus city', j3: 'Destination',
  skip: 'Skip to results', pitch: 'Your layover isn’t a wait any more. It’s a city. LayGo finds the flight that gives you time to discover it.', demo: 'Prototype · simulated schedules and prices',
  from: 'From', to: 'To', outDate: 'Outbound', retDate: 'Return (optional)', pass: 'Passport', passEU: 'EU / Schengen', passOther: 'Other passport', go: 'Find my layover',
  atLeast: 'At least', inTownS: 'in town', serene: 'Relaxed mode (30 min extra margin)', dayMode: 'Daytime', nightMode: 'With a night', segAria: 'Layover type', viaL: 'Preferred layover', viaAny: 'Any', short: 'Short connections too', swap: 'Swap departure and arrival', resAria: 'Results',
  copy: 'Copy summary', walkBtn: 'Plan my walk in town →', copied: 'Copied ✓', copyFail: 'Copy failed', copyPrompt: 'Copy the prompt', seePrompt: 'See the AI guide’s prompt',
  howT: 'How LayGo works out your time in town', how1t: '1. We start from the connection', how1: 'The time between the first flight landing and the second taking off, on a single ticket: if the first flight is late, the airline rebooks you.',
  how2t: '2. We take out everything that isn’t the city', how2: 'Getting off the plane and through the border (20 min within Schengen, 30 to 60 min elsewhere), the trip between the airport and the centre both ways, then the margin before the next flight (1h 15m within Schengen, 1h 40m international, 2h 10m to the United States).',
  how3t: '3. We keep the hours that count', how3: 'Only the hours between 7:00 and 23:00 count as time to explore. We also show the daylight hours (sunrise and sunset worked out for the date) and the formalities to leave the airport. How we rank is explained above the results.',
  hoodT: 'What happens when you search', f1t: '1. We find real flights', f1: 'LayGo looks up real flights and prices, and keeps the ones that stop long enough in a city.', f2t: '2. We count your real free time', f2: 'We take off the border, the trip to the centre and back, and a margin before your flight. What’s left is your time in town.', f3t: '3. We plan your visit', f3: 'The AI guide picks real places that fit that time, and tells you when to head back so you never miss your flight.',
  fine: 'Demo prototype. Airports, time zones, airlines and hubs are real; schedules and prices are simulated deterministically from distances. In production, search plugs into a flight API (Duffel, Ignav or Google Flights results). Entry rules are indicative for EU passports, check before booking. Airport to centre travel times are estimates.',
  noDep: 'I can’t find the departure city. Pick a city from the list.', noArr: 'I can’t find the arrival city. Pick a city from the list.', same: 'Departure and arrival are the same.',
  noRoute: (o, d, dir) => `<b>${o} → ${d}</b>: no worthwhile layover on this route. ${dir ? 'The direct flight is still the best option.' : 'The trip is too short to go through a hub.'}`,
  viaHead: (o, d, v) => `${o} → ${d} via ${v}`, viaSame: v => `${v} is already your departure or arrival.`, viaNoCar: (car, v) => `${car || 'No airline based in ' + v} doesn’t connect these two cities via ${v}.`, viaDetour: (v, p) => `Going via ${v} makes the trip ${p}% longer: too much of a detour to suggest.`,
  viaShort: (v, h) => `connections in ${v} on this date leave less than ${h} in town. Try a nearby date or lower the slider.`, viaNone: v => `no flight goes through ${v} on this date.`, seeAll: 'See all layovers', nearVia: v => `Nearby dates via ${v}`,
  title: (o, d) => `${o} → ${d}`, titleBest: (h, c) => `: ${h} in ${c}`, titleSave: e => `, and ${e} less than the direct flight`, titleNone: h => `: no ${h} layover on this date`,
  headP: (n, h, m) => `${n} ${n === 1 ? 'itinerary gives' : 'itineraries give'} you at least ${h} in town, across ${m} layover ${m === 1 ? 'city' : 'cities'}. Worked out door to door: border, trip to the centre and return margin already taken off.`,
  kBest: 'Best layover', kBestSub: (h, e) => `${h} to explore, ${e}`, kNoneF: 'None', kNoneM: 'None', kLower: 'Lower the minimum time', kCheap: 'Cheapest layover', kCheapSub: (c, h) => `${c}, ${h} in town`, kDirect: 'Direct flight', kDirectSub: h => `${h} flight`, kConn: 'Connection required', kSave: 'Biggest saving', kSaveSub: c => `by stopping in ${c}`, kFast: 'Fastest', kFastVia: c => `via ${c}`, kFastDirect: 'direct flight',
  ref: (car, a, b, d, p) => `Benchmark: direct flight <b>${car}</b> ${a} → ${b}, <b>${d}</b>, <b>${p}</b>. No city on the way.`,
  otherDates: 'Other dates: best layover per day', datesAria: 'Nearby dates', sortAria: 'Sort', sorts: { best: 'Best layover', city: 'Most time in town', price: 'Cheapest', fast: 'Fastest' }, hubsAria: 'Layover cities', all: 'All',
  emptyList: (h, inCity) => `No layover of at least ${h} ${inCity ? 'in this city' : 'on this date'}. ${$('#min').value > 3 ? 'Lower the slider or try' : 'Try'} another date.`, more: n => `See ${n} more ${n === 1 ? 'itinerary' : 'itineraries'}`,
  tripAria: 'Trip shown', outL: 'Outbound', retL: 'Return', chosen: (c, h) => `Layover chosen: ${c}, ${h}`, toChoose: 'Layover to choose', dayNone: 'none',
  leads: ['A proper day', 'A few good hours', 'Time for one neighbourhood and a good meal', 'Just enough for some fresh air', 'No time to go out'],
  whyBody: (lead, c, a, b) => `${lead} in ${c}: you land at ${a} and take off again at ${b}`, whySave: e => `, for ${e} less than the direct flight`, whyDark: ' Heads up, it will be dark for much of it.', whyNight: ' You sleep there.',
  verdict: { great: '✨ Great layover', express: '⚡ Express escape', coffee: '☕ Coffee in town', stay: '🛋️ Stay at the airport' },
  toExplore: h => `<b>${h}</b> to explore`, ofDay: h => `${h} in daylight`, lessDirect: e => `${e} less than direct`, moreDirect: e => `${e} more than direct`, journey: h => `${h} journey`, moreFast: h => ` · ${h} longer than the fastest`,
  tlCity: (r, c) => `${r} in ${c}`, atAirport: h => `${h} at the airport`, tlAria: (a, m, b) => `Timeline: ${a} flight, ${m}, then ${b} flight`, inTown: h => `${h} in town`,
  segCity: 'in town', segDay: 'day', segNight: 'night', segT: { cityT: 'In town', f1: 'Flight 1', exit: 'Exit and border', airport: 'Airport', toC: 'To the centre', dayT: 'In town, daytime', nightT: 'In town, at night', back: 'Back to the airport', margin: 'Margin before the flight, security included', f2: 'Flight 2' },
  flightOf: (car, h) => `${car} · ${h} flight`, layoverOf: h => ` · layover ${h}`,
  bSame: 'Single ticket', bHotel: 'Night there: book a hotel', bDark: 'Mostly dark: little daylight', bDayT: '☀ Daytime', bEve: '☾ Mostly evening', ist20: 'With Turkish Airlines: free hotel (layovers of 20h or more) or a Touristanbul tour (up to 24h), your choice', ist6: 'Touristanbul: free guided city tour if you fly with Turkish Airlines', checkPass: 'Entry rules to check for your passport',
  pick: 'Choose this layover', picked: 'Layover chosen ✓', walkPlan: 'Plan my walk →', showCalc: 'Show the maths', hideCalc: 'Hide the maths',
  calc: ['Connection', 'Leaving the plane and border', 'To the centre and back', 'Margin before the next flight, security included', 'Time in town', 'Of which 7:00 to 23:00', 'Of which in daylight'], calcNote: (c, h) => `Local time in ${c}. Airport to centre trip estimated at ${h}.`,
  live: (o, d, n) => `${o} to ${d}: ${n} ${n === 1 ? 'layover' : 'layovers'} found.`,
  dOut: 'Outbound: ', dRet: 'Return: ', dEsc: 'Layover: ', dSoFar: (e, other) => `${e} so far · now choose your ${other === 'ret' ? 'return' : 'outbound'} layover`, dRT: 'for the round trip', bonus2: '2 bonus cities', nextRet: 'Choose the return layover', nextOut: 'Choose the outbound layover',
  sOut: 'Outbound', sRet: 'Return', sFlight: 'Flight', sLine: (k, ds, o, d, v, h, a, b, car, p) => `${k} ${ds} · ${o} → ${d} via ${v}: ${h} in town (${a} to ${b}), ${car}, ${p}`, sWalk: c => `Walk in ${c}:`, sLeave: 'head to the airport', sTotal: e => `Total: ${e}`,
  back: '← Back to flights', wTitle: c => `Your itinerary in ${c}`, wNote: (o, d, dt, c) => `${o} → ${d}, ${dt}. Local time in ${c}.`, wIn: 'You’re in town', wTotal: h => `${h} in total`, wDay: 'Daylight', wNoDay: 'No daylight', wLight: h => `${h} of light`, wLeave: 'Leave the centre by', wFlight: tm => `flight at ${tm}, margin included`, range: (a, b) => `${a} to ${b}`, and: ' and ',
  prefsAria: 'Your preferences', likes: 'You like', paceL: 'Pace', budL: 'Budget', bagL: 'Luggage', bagC: 'I have hand luggage',
  ints: { must: 'Must sees', food: 'Food', art: 'Art and museums', arch: 'Architecture', shop: 'Shopping', nature: 'Nature', quirky: 'Offbeat', views: 'Views' }, paces: { slow: 'Relaxed', normal: 'Normal', brisk: 'Brisk' }, buds: { low: '€', mid: '€€', high: '€€€' }, budP: { low: 'low: meals under €15 per person, more walking, free or cheap sights', mid: 'medium: meals of €15 to €35 per person, a mix of free and paid sights, public transport', high: 'high: nicer restaurants over €35 per person, big museums and sights, taxis between stops' },
  genBusy: 'Your guide is planning the walk…', genAgain: 'Generate another itinerary', gen: 'Generate my itinerary', wHint: 'The AI guide picks the places. LayGo keeps control of the clock: no stop runs past your departure time.',
  wYour: 'Your walk', startPt: 'Starting point: ', center: 'city centre', budEst: ' · Estimated budget: ', onFoot: 'on foot', dark: 'it will be dark', free: h => `Free time: ${h} before you leave`, headAir: 'Head to the airport', transport: 'Transport to the airport', retLine: (m, f, h, tm) => `${m}${f ? ' from ' + f : ''}, about ${h}. Your flight takes off at ${tm}.`,
  cut: l => `Dropped so you don’t miss your flight: ${l}.`, aiNote: 'Places suggested by LayGo’s AI guide: check opening hours before you go. Stop times and the departure time are worked out by LayGo.',
  simL: 'Simulate your layover live', simBig: (tm, h) => `${tm} · ${h} left`, atStop: n => `You’re at: ${n}`, toStop: n => `On your way to: ${n}`, endWalk: 'End of the walk, head to the airport', sig: ['Enjoy, you have time', 'Wrap up calmly, time to head back soon', 'Leave now for the airport', 'You should already be on your way'],
  errNA: 'The AI guide isn’t available in this view. Open the page in Claude to generate your walk.', errNG: 'The AI guide wasn’t allowed for this page.', errRL: 'Too many requests at once, try again in a moment.', errFail: 'The guide couldn’t plan the walk. Try again.', think: 'Your guide is thinking…', found: n => `Your guide found ${n} ${n === 1 ? 'stop' : 'stops'}…`,
  rightsT: 'Layovers, stopovers and your rights', rightsLead: 'What to know before you leave the airport.',
  r1t: 'Layover or stopover?', r1: 'On an international trip, a connection under 24 hours is a layover. Beyond that it is a stopover: the ticket changes and can cost more. LayGo only offers layovers under 24 hours.',
  r2t: 'One ticket or two: what changes', r2: 'With a single booking, the airline must rebook you if it makes you miss the connection. In Europe you can also be compensated if you reach your destination more than 3 hours late. With separate tickets you get none of this: LayGo only searches tickets without self transfer, and flags when two airlines with no shared alliance are combined: then check on the booking page that it is one ticket.',
  r3t: 'Miss your flight, and it’s on you', r3: 'Coming back late from town is your responsibility: no free rebooking, and the airline can cancel the rest of the ticket. LayGo’s times are estimates with a margin: follow the “Leave now” signal.',
  r4t: 'Leaving the airport means entering the country', r4: 'Visa, ETA, ESTA, arrival card: the rules depend on your passport. LayGo shows those for EU passports as a guide. Always check the country’s official website before you book.',
  r5t: 'What LayGo does, and doesn’t', r5: 'LayGo works out and suggests, but doesn’t sell tickets: you book with Kiwi.com, which is the seller. The walk is AI generated: check opening hours. Your preferences stay in your browser.',
  rFine: 'General information, not legal advice. Exact rules depend on each airline and each country.',
  tipHint: 'Hover or tap an underlined number to see how it’s worked out.', backRes: '← Results',
  tBestH: 'How we pick the best layover', tBest: ['Daylight hours in town', 'Reaching town after 07:00', 'Not too much extra travel', 'Checked bag included', 'Your tastes'],
  tCheapH: 'Cheapest layover', tCheap: h => `The cheapest ticket among itineraries that give you at least ${h} in town.`,
  tDirectH: 'Direct flight', tDirect: (live, p) => live ? `The cheapest nonstop flight that day on ${p}, for comparison.` : 'The cheapest nonstop flight that day (simulated price), for comparison.', tNoDirect: 'No nonstop flight on this route that day.',
  tSaveH: 'Biggest saving', tSaveC: c => `Cheapest layover (${c})`, tFastH: 'Fastest', tFast: 'Length of the shortest trip, from first takeoff to last landing.',
  tExpH: 'How we work out your time to explore', tExpNight: 'Hours between 23:00 and 7:00 don’t count.',
  tDayH: 'Daylight', tDay: x => `Sun up during your time in town: ${x}.`, tNoDayT: 'It will be dark for all your time in town.',
  tPriceH: 'Ticket price', tPrice: (live, tm, p) => live ? `Total for 1 adult, fetched from ${p} at ${tm}.` : 'Total for 1 adult, in euros. Simulated from distance, airline and day.',
  tDeltaH: 'Compared with the direct flight', tThis: 'This ticket', tLess: 'You save', tMoreP: 'You pay extra',
  tDurH: 'Total journey time', tLay: c => `Layover in ${c}`, tTot: 'Whole trip', tFastest: 'Fastest', tMore: 'Extra',
  tVerdictH: 'The badge depends on time to explore', tVerdict: ['Great layover: 5h or more', 'Express escape: 3 to 5h', 'Coffee in town: 1h 30m to 3h', 'Stay at the airport: under 1h 30m'],
  tLocal: c => `Local time in ${c}`, tLand: 'Landing', tTake: 'Takeoff', tInC: 'In the centre', tOutC: 'Leave the centre by',
  tHub: c => `Most time to explore via ${c}. Click to show only ${c}.`, tDayCell: 'Best layover that day: time to explore, city and price. Click to change date.',
  srcAria: 'Flight source', srcDemo: 'Demo', srcLive: 'Real flights', demoLive: p => `Real flights · ${p}`,
  loading: (o, d, p) => `Searching real flights ${o} → ${d} on ${p}…`, loadingRT: 'Outbound and return in progress…',
  liveNote: (tm, p) => `Real ${p} prices and schedules, fetched at ${tm}. Prices can change until you book.`, skipNote: l => ` Also found via ${l}, cities LayGo doesn’t cover yet.`,
  book: 'Book on Kiwi.com ↗', bbFrom: (p, c, h) => `${p} · ${h} in ${c}`, bbFine: 'Price from Kiwi.com, LayGo may earn a commission', bbGuard: 'If these are two separate tickets, your connection is not protected: check on the booking page.', bbEst: 'Indicative price: the final price shows on Kiwi.com.', bookAria: 'Book this flight on Kiwi.com (new tab)',
  eNotConn: 'Kiwi.com isn’t connected to your account. Add it in claude.ai Settings → Connectors, then try again.', eReauth: 'Your Kiwi.com connection expired. Reconnect it in claude.ai Settings → Connectors.', eDenied: 'LayGo isn’t allowed to use Kiwi.com on this page.', eApproval: 'LayGo needs your OK to search Kiwi.com.', eDown: 'Kiwi.com isn’t answering right now.', eTool: (m, p) => `${p} returned an error: ${m}`, eConf: 'Real flight search isn’t set up on this site yet.', eTest: tm => `Duffel test mode: these aren’t real flights (fetched at ${tm}).`, eOther: 'The real flight search failed.', eNA: 'Real flights aren’t available in this view. Here’s the demo.',
  noLive: (o, d, p) => `<b>${o} → ${d}</b>: ${p} finds no connection with a long enough layover on this date. Try another date or lower the minimum time.`,
  retry: 'Try again', allow: 'Allow and search', toDemo: 'Show the demo', bookNote: 'Real price',
  tplPh: { city: '{city}', code: '{airport}', date: '{date}', s0: '{arrival in centre}', s1: '{leave centre by}', avail: '{minutes available}', days: '{daylight hours}', ints: '{interests}', pace: '{pace}', budget: '{budget}' }, noDays: 'none'
 }
};
/* v2 launch polish: shorter, honest copy */
Object.assign(T.fr, {
  headP: (n, h, m) => `Au moins ${h} en ville à chaque fois, calculé porte à porte.`,
  liveNote: (tm, p) => `Prix réels ${p}, relevés à ${tm}.`, skipNote: () => '',
  cArr: (c, h) => `Arrivée à ${c} ${h}`, cArrA: (c, h, x) => `Arrivée à ${c} à ${h}` + (x > 15 ? `, ${hm(x)} de plus que le trajet le plus rapide` : ''),
  tLonger: x => `+${hm(x)} de trajet`, tSameT: 'Aussi rapide',
  moreCities: n => `Voir ${n} ${n > 1 ? 'autres villes' : 'autre ville'}`, altN: n => `+${n} ${n > 1 ? 'autres horaires' : 'autre horaire'}`,
  altH: c => `Autres vols via ${c}`, calcL: 'Comment on calcule ton temps',
  ckH: 'Avant de sortir de l’aéroport', ckBagOne: 'Avec un seul billet, ta valise en soute suit souvent jusqu’à destination, mais ce n’est pas garanti : demande‑le à l’enregistrement.', ckBagUS: 'Aux États‑Unis, tu récupères ta valise en soute à l’arrivée, puis tu la redéposes pour le vol suivant, même avec un seul billet.', ckBagMix: 'Deux billets : récupère ton bagage et réenregistre‑le, ou laisse‑le à la consigne.',
  ckTr: (h, c) => `${h} jusqu’au centre de ${c}.`, ckBack: (a, b, ap, d) => `Quitte le centre à ${a} au plus tard : retour à ${ap} vers ${b}, vol à ${d}.`,
  ckHotel: 'Escale de nuit : prévois un hôtel.',
  eTool: () => 'Les prix des vols n’ont pas chargé cette fois. C’est souvent passager : réessaie dans quelques secondes.', eOther: 'Les prix des vols n’ont pas chargé. Réessaie dans quelques secondes.', eMany: 'Beaucoup de recherches en peu de temps. Attends une minute, puis réessaie.', eDayW: 'Tu as atteint la limite d’itinéraires pour aujourd’hui. Le plan prêt reste là, et tu peux revenir demain.', eDay: 'Tu as atteint la limite de recherches pour aujourd’hui. Reviens demain !', lgC: 'Conditions d’utilisation', eDown: 'Le service de vols ne répond pas pour l’instant. Réessaie dans un moment.',
  jump: { f: 'Vol', r: 'Trajet', p: 'Plan', s: 'À voir', e: 'Manger', t: 'Infos' }, howMore: 'Tout comprendre en 2 minutes →', apSum: 'L’app est gratuite. Plus+ te guide étape par étape le jour de l’escale.', apCmp: 'Comparer gratuit et Plus+', fRef: 'Affiner', fAdj: 'Ajuster le rythme et le budget', fHrs: 'Vérifie les horaires d’ouverture avant d’y aller.',
  liveB: 'Ouvrir LayGo Live', liveS: 'Ton plan du jour J, avec compte à rebours',
});
Object.assign(T.en, {
  headP: (n, h, m) => `At least ${h} in town every time, worked out door to door.`,
  liveNote: (tm, p) => `Real ${p} prices, checked at ${tm}.`, skipNote: () => '',
  cArr: (c, h) => `Lands in ${c} ${h}`, cArrA: (c, h, x) => `Lands in ${c} at ${h}` + (x > 15 ? `, ${hm(x)} longer than the quickest trip` : ''),
  tLonger: x => `+${hm(x)} trip`, tSameT: 'As quick',
  moreCities: n => `See ${n} more ${n === 1 ? 'city' : 'cities'}`, altN: n => `+${n} other ${n === 1 ? 'time' : 'times'}`,
  altH: c => `Other flights via ${c}`, calcL: 'How we work out your time',
  ckH: 'Before you leave the airport', ckBagOne: 'On a single ticket your checked bag usually goes through to your destination, but it is not guaranteed: ask at check‑in.', ckBagUS: 'In the United States you collect your checked bag on arrival and drop it again for the next flight, even on a single ticket.', ckBagMix: 'Two tickets: collect your bag and check it in again, or leave it at left luggage.',
  ckTr: (h, c) => `${h} to central ${c}.`, ckBack: (a, b, ap, d) => `Leave the centre by ${a}: back at ${ap} around ${b}, flight at ${d}.`,
  ckHotel: 'Overnight layover: plan a hotel.',
  eTool: () => 'Flight prices didn’t load this time. It’s usually brief: try again in a few seconds.', eOther: 'Flight prices didn’t load. Try again in a few seconds.', eMany: 'Lots of searches in a short time. Wait a minute, then try again.', eDayW: 'You have reached today’s itinerary limit. The ready plan is still here, and you can come back tomorrow.', eDay: 'You have reached today’s search limit. Come back tomorrow!', lgC: 'Terms of use', eDown: 'The flight service isn’t answering right now. Try again in a moment.',
  jump: { f: 'Flight', r: 'Ride', p: 'Plan', s: 'Sights', e: 'Food', t: 'Tips' }, howMore: 'The full story in 2 minutes →', apSum: 'The app is free. Plus+ guides you step by step on the day.', apCmp: 'Compare free and Plus+', fRef: 'Refine', fAdj: 'Adjust the pace and budget', fHrs: 'Check the opening hours before you go.',
  liveB: 'Open LayGo Live', liveS: 'Your plan on the day, with a countdown',
});
let L = T[lang];
const LOC = () => lang === 'en' ? 'en-GB' : 'fr-FR';
const cn = a => lang === 'en' ? a.cityEN : a.city;
/* cities with several airports: the main one stands for all of them, as in the iPhone app; each can also be picked alone */
const APN = { CDG: 'Paris Charles de Gaulle', HND: 'Tokyo Haneda', JFK: 'New York JFK', IAD: 'Washington Dulles' };
/* "Washington DC", "Washington, D.C.": the same city as "Washington" */
const noDC = v => String(v || '').replace(/^(\s*washington)(?:[\s,]+d\.?\s*c?\.?(?=\s*(,|\(|$))|\s*,\s*$)/i, '$1');
const apMain = a => Escale.list().filter(b => b.cc === a.cc && (a.cityEN === b.cityEN || a.cityEN.startsWith(b.cityEN + ' '))).sort((x, y) => x.cityEN.length - y.cityEN.length)[0] || a;
const apSame = a => { const m = apMain(a); return Escale.list().filter(b => b.cc === a.cc && apMain(b) === m); };
/* other airports of a city that the flight search covers too (it searches by city name) but that have no page of their own here */
const APX = { HND: ['NRT'], JFK: ['EWR', 'LGA'], LHR: ['LGW', 'LTN', 'SEN'], MXP: ['LIN', 'BGY'], IST: ['SAW'], ICN: ['GMP'], PVG: ['SHA'], PEK: ['PKX'], YYZ: ['YTZ'], EZE: ['AEP'], GRU: ['VCP'], DXB: ['SHJ'], IAD: ['DCA', 'BWI'] };
const apMany = a => apSame(a).length > 1 || !!APX[a.c];
const apAll = a => apMain(a) === a && apMany(a);
const apSign = c => { const a = A(c); return a ? `${apAll(a) && APN[c] || cn(a)} (${c})` : c; };
const label = (a, only) => apAll(a) && !only ? `${cn(a)}, ${L.allAp}` : apSign(a.c);
/* the one airport a field asks for, or null for the whole city */
const apOnly = v => { const c = code(v), a = c && A(c); return a && apMany(a) && (!apAll(a) || v.includes(`(${c})`)) ? c : null; };
const relabel = v => { const c = code(v); return c ? label(A(c), apOnly(v)) : v; };
/* keeps the flights of the chosen airports, before any sums are made */
const apKeep = (l, [f, d]) => !f && !d ? l : (l || []).filter(x => { const s = x && x.outbound && x.outbound.segments; return s && s.length && (!f || s[0].from === f) && (!d || s[s.length - 1].to === d); });
const apNote = r => { const [f, d] = r.only || [], c = [f, d].filter(Boolean); return c.length ? `<p class="apnote"><span>${esc(L.onlyAp(c.map(apSign).join(lang === 'en' ? ' and ' : ' et ')))}</span><button type="button" data-allap>${esc(L.anyAp(c.map(x => cn(apMain(A(x)))).join(' + ')))}</button></p>` : ''; };
/* a flight that uses another airport than the main one of the city: worth knowing before you leave home */
const apWarn = (it, O, D) => { const a = it.legs[0].a, b = it.legs[it.legs.length - 1].b; return [a !== O.c ? L.fromAp(apSign(a)) : '', b !== D.c ? L.toAp(apSign(b)) : ''].filter(Boolean); };
const nb = s => String(s).replace(/ /g, ' ');
const hm = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60;
  if (lang === 'en') return h ? `${h}h${r ? ' ' + String(r).padStart(2, '0') + 'm' : ''}` : `${r} min`;
  return h ? `${h} h${r ? ' ' + String(r).padStart(2, '0') : ''}` : `${r} min`; };
const FT = {};
const t = (tz, ms) => { const k = lang + tz; return (FT[k] || (FT[k] = new Intl.DateTimeFormat(LOC(), { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }))).format(new Date(ms)); };
const plus = (tz, ms, ds) => { const d = Escale.localDate(tz, ms); const n = Math.round((Date.parse(d) - Date.parse(ds)) / 86400000); return n > 0 ? `<sup>+${n}</sup>` : ''; };
let CUR = 'EUR'; const NF = {};
/* Partner link: every Kiwi.com booking button opens through our /api/go, which builds a Kiwi.com link for that flight and sends the click
   through Travelpayouts. q = { f, t, d, r }: first departure and final arrival airport, local departure date, local return date (only when
   one booking covers both ways). Plain links: nothing is stored on this site, so they do not depend on the cookie choice. */
const tagBook = (u, q) => {
  if (!/^https:\/\/([\w-]+\.)*kiwi\.com(\/|$)/.test(u || '')) return u;
  const m = /^https:\/\/(?:www\.)?kiwi\.com\/u\/([\w-]{4,40})\/?(?:[?#]|$)/.exec(u), p = new URLSearchParams();
  if (m) p.set('k', m[1]);
  for (const k of ['f', 't', 'd', 'r', 'a']) if (q && q[k]) p.set(k, q[k]);
  return `${mcp ? 'https://laygo.fr' : ''}/api/go?${p}`;
};
/* the same details from an item on the page (a trip with two layovers counts whole), and from a pair as the server sends it */
const bookLegs = (it, O) => { const l = it.trip ? it.trip.legs : it.legs, a = l[0]; return { f: a.a, t: l[l.length - 1].b, d: Escale.localDate((A(a.a) || O).tz, a.dep) }; };
const bookPair = v => { const S = v.outbound.segments; return { f: S[0].from, t: S[S.length - 1].to, d: String(S[0].departureTime).slice(0, 10), r: String(v.inbound.segments[0].departureTime).slice(0, 10) }; };
const bookRel = 'sponsored noopener';
const eur = n => { const k = lang + CUR; let f = NF[k]; if (!f) { try { f = new Intl.NumberFormat(LOC(), { style: 'currency', currency: CUR, minimumFractionDigits: 0, maximumFractionDigits: 0 }); } catch (e) { f = new Intl.NumberFormat(LOC(), { maximumFractionDigits: 0 }); } NF[k] = f; } return f.format(n); };
const syncCur = () => { CUR = (trips && trips.out && trips.out.cur) || 'EUR'; };
const dfmt = (o, d) => new Intl.DateTimeFormat(LOC(), Object.assign({ timeZone: 'UTC' }, o)).format(new Date(d + 'T00:00:00Z'));
const TP = (...ls) => esc(ls.flat().filter(x => x !== null && x !== undefined && x !== false && x !== '').join('\n'));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/*@fair*/
const entryText = (it, H, pass) => pass === 'other' ? L.checkPass : FRX().eu((s => /^(Sans|Libre|Visa|Free)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)(lang === 'en' ? H.entTEN : H.entT));
const stopText = (it, H) => it.stopK === 'ist20' ? L.ist20 : it.stopK === 'ist6' ? L.ist6 : it.stopK === 'hub' ? (lang === 'en' ? H.stopEN : H.stop) : null;

function code(v) {
  v = noDC(v).trim().replace(/,\s*(tous les aéroports|all airports)$/i, ''); const m = v.match(/\(([A-Z]{3})\)/); if (m && A(m[1])) return m[1];
  const u = v.toUpperCase(); if (A(u)) return u;
  const N = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), n = N(v), all = Escale.list();
  if (!n) return null;
  const f = all.find(a => N(a.city) === n || N(a.cityEN) === n) || all.filter(a => N(a.city).startsWith(n) || N(a.cityEN).startsWith(n)).sort((x, y) => y.sz - x.sz)[0];
  return f ? f.c : null;
}
/* folds: what people opened stays open when the page is drawn again */
const FOPEN = new Set();
const fold = (k, cls, sum, body) => `<details class="fold ${cls}" data-fo="${k}"${FOPEN.has(k) ? ' open' : ''}><summary>${sum}</summary>${body}</details>`;
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.fo && d.isConnected) FOPEN[d.open ? 'add' : 'delete'](d.dataset.fo); }, true);
/* the hours a city card counts: 07:00 to 23:00 only, so the times and the length next to them always agree */
const townW = (it, tz) => { let a = it.s0, b = it.s1; if (it.overnight || it.explore >= it.city) return [a, b]; const H = x => +t(tz, x).slice(0, 2), on = x => H(x) >= 7 && H(x) < 23; while (a < b && !on(a)) a += 6e4; while (b > a && !on(b - 6e4)) b -= 6e4; return [a, b]; };
const DEMOS = [['CDG', 'HND'], ['CDG', 'JFK'], ['BER', 'YUL'], ['CDG', 'BKK'], ['LYS', 'GIG'], ['RIX', 'HND']];

// The iPhone app. Paste its App Store link here once Apple has published it: every "coming soon" then becomes a working button.
const APP_URL = '';
function appSec() {
  const w = { store: ['apStore', 'apGet'], year: ['apBuySoon', 'apYear'], pass: ['apBuySoon', 'apPass'] };
  document.querySelectorAll('[data-app]').forEach(el => { const [soon, go] = w[el.dataset.app], n = document.createElement(APP_URL ? 'a' : 'span'); n.textContent = L[APP_URL ? go : soon]; if (APP_URL) { n.href = APP_URL; n.target = '_blank'; n.rel = 'noopener'; } el.replaceChildren(n); });
  document.querySelectorAll('[data-shot]').forEach(i => { i.src = `/img/app/${i.dataset.shot}-${lang}.webp`; i.alt = L[i.dataset.talt]; });
}
const isRights = () => location.hash === '#droits' || location.hash === '#rights';
const isInfo = () => /^#(bon-a-savoir|good-to-know)(\/|$)/.test(location.hash), infoHash = c => `#${lang === 'en' ? 'good-to-know' : 'bon-a-savoir'}${c ? '/' + c : ''}`;
const isSub = () => isRights() || isInfo();
/* p-rights hides the search page for every side page, p-info says which one shows */
let infoY = null;
function route() {
  const was = document.body.classList.contains('p-info'); document.body.classList.toggle('p-rights', isSub()); document.body.classList.toggle('p-info', isInfo());
  if (isInfo()) { try { infoRender(); } catch (e) { } }
  if (isSub()) window.scrollTo({ top: 0, behavior: 'instant' }); else if (was && infoY !== null) { window.scrollTo({ top: infoY, behavior: 'instant' }); infoY = null; }
}
function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(el => { const v = L[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  appSec();
  document.querySelectorAll('[data-ta]').forEach(el => el.setAttribute('aria-label', L[el.dataset.ta]));
  document.querySelectorAll('[data-tp]').forEach(el => el.setAttribute('placeholder', L[el.dataset.tp]));
  try { renderLikes(); } catch (e) { }
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang)); $('.lang').dataset.l = lang;
  $('.skip').textContent = L.skip; document.querySelectorAll('[data-gl]').forEach(a => { a.href = lang === 'en' ? '/layovers/' : '/escales/'; }); document.querySelectorAll('[data-pop]').forEach(a => { a.href = a.dataset[lang]; a.textContent = cn(A(a.dataset.pop)); }); document.querySelectorAll('[data-pt]').forEach(a => { a.href = lang === 'en' ? '/partners' : '/partenaires'; }); document.querySelectorAll('[data-ab]').forEach(a => { a.href = lang === 'en' ? '/about' : '/a-propos'; });
  $('#navR').href = lang === 'en' ? '#rights' : '#droits'; $('#home').href = '#' + lang; $('#moreF span').textContent = $('#filters').hidden ? L.moreF : L.lessF; $('#backR').href = $('#backI').href = '#' + lang; $('#ftInfo').href = infoHash();
  syncSrc();
  const sorted = Escale.list().slice().sort((a, b) => cn(a).localeCompare(cn(b), LOC()));
  try { syncDates(); } catch (e) { }
  try { storyText(); } catch (e) { }
  const v = $('#via').value;
  $('#via').innerHTML = `<option value="">${esc(L.viaAny)}</option>` + sorted.filter(a => a.car || a.c === VIA0).map(a => `<option value="${a.c}">${esc(cn(a))}</option>`).join('');
  $('#via').value = v;
  $('#chips').innerHTML = DEMOS.map(([o, d]) => `<button type="button" data-o="${o}" data-d="${d}">${esc(cn(A(o)))} → ${esc(cn(A(d)))}</button>`).join('');
  ['#from', '#to'].forEach(s => { const v = $(s).value; if (v) $(s).value = relabel(v); });
  $('#tpl').textContent = promptFor(Object.assign({ bag: null }, L.tplPh));
  syncMin();
  try { chText(); } catch (e) { }
  if (isInfo()) { try { infoRender(); } catch (e) { } }
}

let animNext = false, prevR = null;
let state = null, last = null, night = false, trips = {}, cur = 'out';
let src = 'demo', mcp = null, api = null, reqId = 0, busy = false;
const prov = () => mcp ? 'Kiwi.com' : api && api.provider === 'duffel' ? (api.mode === 'test' ? 'Duffel (test)' : 'Duffel') : 'Kiwi.com';
const liveOK = () => !!(mcp || (api && api.flights));
const KIWI = 'Kiwi.com';
function syncSrc() {
  const live = src === 'live';
  $('.demo').textContent = live ? L.demoLive(prov()) : L.demo; $('.demo').classList.toggle('live', live);
  document.querySelectorAll('#srcSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.src === src));
}
const dmy = ds => ds.split('-').reverse().join('/');
const qmin = () => Math.min(12, Math.max(3, Math.floor(+$('#min').value) + 2));
async function kiwi(input) {
  const r = await mcp.callTool(KIWI, 'search-flight', input, { cache: { staleTime: 10 * 60000, gcTime: 30 * 60000 } });
  let p = r && r.payload;
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = null; } }
  if (p && p.error) throw { code: 'tool_error', message: String(p.error) };
  if (!p || !Array.isArray(p.itineraries)) {
    const t = (r && r.content || []).filter(c => c && c.type === 'text').map(c => c.text).join('');
    try { p = JSON.parse(t); } catch (e) { throw { code: 'tool_error', message: 'format' }; }
  }
  return { list: Array.isArray(p.itineraries) ? p.itineraries : [], at: r && r.cache ? r.cache.storedAt : Date.now() };
}
async function kiwiRetry(input) {
  try { return await kiwi(input); }
  catch (e) {
    if (e && e.retryable) { await new Promise(r => setTimeout(r, Math.min(e.retryAfterMs || 0, 8000) || 1200 + Math.random() * 1200)); return kiwi(input); }
    throw e;
  }
}
async function apiTrip(o, d, ds, only) {
  const q = qmin(), via = $('#via').value;
  let res, j = null;
  try { res = await fetch(`/api/flights?from=${o}&to=${d}&date=${ds}&min=${q}${via ? '&via=' + via : ''}`); } catch (e) { throw { code: 'server_unavailable', retryable: true }; }
  try { j = await res.json(); } catch (e) { j = null; }
  if (res.status === 429) throw { code: j && j.error === 'daily_limit' ? 'daily_limit' : 'rate_limited' };
  if (res.status === 503 && j && j.error === 'not_configured') throw { code: 'not_configured' };
  if (res.status === 504) throw { code: 'server_unavailable' };
  if (!res.ok || !j) throw { code: 'tool_error', message: (j && (j.message || j.error)) || String(res.status) };
  const r = Escale.fromReal(o, d, apKeep(j.conn, only) || [], apKeep(j.direct, only) || [], { ...opts(), quick: apKeep(j.fast, only) || [] });
  r.directFailed = !!j.directFailed; r.ds = ds; r.only = only; r.pass = $('#pass').value; r.strip = []; r.qmin = q; r.at = j.at || Date.now(); r.cur = j.currency || 'EUR'; r.test = j.mode === 'test';
  r.st = { sort: sort0(), hub: null, sel: null, shown: 8, open: null };
  return r;
}
async function liveTrip(o, d, ds, only) {
  if (!mcp) return apiTrip(o, d, ds, only);
  const O = A(o), D = A(d), via = $('#via').value || null, q = qmin();
  const baseQ = { flyFrom: O.cityEN, flyTo: D.cityEN, departureDate: dmy(ds), adults: 1, currency: 'EUR', locale: lang, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: q, stopover_to: 24 };
  if (via) baseQ.stopover_airports = via;
  const calls = [kiwiRetry(Object.assign({}, baseQ, { sort: 'price' })), kiwiRetry(Object.assign({}, baseQ, { sort: 'quality' })),
    kiwiRetry({ flyFrom: O.cityEN, flyTo: D.cityEN, departureDate: dmy(ds), adults: 1, currency: 'EUR', locale: lang, max_sector_stopovers: 0, sort: 'price' }).catch(() => ({ list: [], at: Date.now() }))];
  const [a, b, c] = await Promise.all(calls);
  const r = Escale.fromReal(o, d, apKeep([...a.list, ...b.list], only), apKeep(c.list, only), opts());
  r.ds = ds; r.only = only; r.pass = $('#pass').value; r.strip = []; r.qmin = q; r.at = Math.min(a.at, b.at);
  r.st = { sort: sort0(), hub: null, sel: null, shown: 8, open: null };
  if (via && !r.items.some(i => i.hub === via)) r.viaNote = null;
  return r;
}
function liveError(e) {
  const c = e && e.code;
  if (['not_granted', 'capability_disabled', 'capability_removed'].includes(c) || (c === 'held_export' && !e.message)) return { msg: L.eNA, demo: true };
  if (c === 'held_export') return { msg: String(e.message), demo: true };
  if (c === 'server_not_connected' || c === 'selection_required' || c === 'server_not_found') return { msg: L.eNotConn };
  if (c === 'needs_reauth') return { msg: L.eReauth };
  if (c === 'approval_required') return { msg: L.eApproval, allow: true };
  if (c === 'not_in_manifest' || c === 'blocked_by_policy') return { msg: L.eDenied };
  if (c === 'daily_limit') return { msg: L.eDay, retry: false };
  if (c === 'rate_limited') return { msg: L.eMany, retry: true };
  if (c === 'server_unavailable') return { msg: L.eDown, retry: true };
  if (c === 'not_configured') return { msg: L.eConf };
  if (c === 'tool_error') return { msg: L.eTool(String(e.message || '').slice(0, 200), prov()), retry: true };
  return { msg: L.eOther, retry: true };
}
const skel = () => `<div class="rows skel" aria-hidden="true">${'<div class="rw"><span class="rw-ph"></span><span class="rw-in"><span class="rw-m"><span class="sb"></span><span class="sb s"></span><span class="sb s"></span><span class="sb s"></span></span></span></div>'.repeat(4)}</div>`;
let shareURL = ''; const share = (o, d, ds, rs, only = []) => { try { const u = new URL(location.href); u.search = ''; u.hash = lang; u.searchParams.set('o', o); u.searchParams.set('d', d); u.searchParams.set('dt', ds); if (rs) u.searchParams.set('rt', rs); if (only[0]) u.searchParams.set('oa', '1'); if (only[1]) u.searchParams.set('da', '1'); shareURL = u.href; } catch (e) { } }; const shareOld = (o, d, ds, rs) => { try { const u = new URL(location.href); u.search = ''; u.searchParams.set('o', o); u.searchParams.set('d', d); u.searchParams.set('dt', ds); if (rs) u.searchParams.set('rt', rs); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { } };
async function runLive(o, d, ds, rs, only) {
  const id = ++reqId; busy = true;
  $('#res').innerHTML = `<div class="loading" role="status"><img class="lmo" src="/brand/motion.webp" alt="" width="480" height="270"><i></i><div><b>${esc(L.loading(cn(A(o)), cn(A(d)), prov()))}</b>${rs ? `<br><span style="color:var(--mute)">${esc(L.loadingRT)}</span>` : ''}</div></div>` + skel();
  $('#go').disabled = true;
  try {
    const [out, ret] = await Promise.all([liveTrip(o, d, ds, only), rs ? liveTrip(d, o, rs, [only[1], only[0]]) : null]);
    if (id !== reqId) return;
    trips = { out }; if (ret) trips.ret = ret; if (!trips[cur]) cur = 'out'; syncCur();
    save({ src: 'live' });
    view = 'list'; dock(); render(); twLoad(out, rs); if (ret) twLoad(ret, '');
    const n = out.items.filter(i => i.explore >= $('#min').value * 60 && !i.overnight).length;
    $('#live').textContent = L.live(cn(out.O), cn(out.D), n);
  } catch (e) {
    if (id !== reqId) return;
    const x = liveError(e);
    if (x.demo) { mcp = null; $('#srcBox').hidden = true; src = 'demo'; syncSrc(); }
    if (['server_not_connected', 'needs_reauth', 'not_in_manifest', 'blocked_by_policy'].includes(e && e.code)) save({ src: 'demo' });
    if (x.demo) { run(); const m = document.createElement('p'); m.className = 'livenote'; m.textContent = x.msg; $('#res').prepend(m); return; }
    $('#res').innerHTML = `<div class="empty" role="alert">${esc(x.msg)}<div class="btns">${x.allow ? `<button class="more" data-relive style="margin:0">${esc(L.allow)}</button>` : x.retry ? `<button class="more" data-relive style="margin:0">${esc(L.retry)}</button>` : ''}<button class="more" data-todemo style="margin:0">${esc(L.toDemo)}</button></div></div>`;
  } finally { if (id === reqId) { $('#go').disabled = false; busy = false; } }
}
const opts = () => ({ passport: $('#pass').value, serene: $('#serene').checked, via: $('#via').value || null });
function mk(o, d, ds) { const r = Escale.search(o, d, ds, opts()); r.ds = ds; r.pass = $('#pass').value; r.strip = Escale.scan(o, d, ds, opts(), 3); r.st = { sort: sort0(), hub: null, sel: null, shown: 8, open: null }; return r; }

$('#from').value = ''; $('#to').value = ''; $('#date').value = '';
$('#date').min = today(); $('#ret').min = today();
$('#pass').value = S.pass || 'eu'; $('#min').value = S.min || 3; $('#serene').checked = !!S.serene;
const syncMin = () => $('#minO').textContent = hm($('#min').value * 60);

const needHint = (msg, el) => { let h = $('#need'); if (!h) { h = document.createElement('p'); h.id = 'need'; h.className = 'need'; h.setAttribute('role', 'alert'); $('#f').append(h); } h.textContent = msg; h.hidden = false; clearTimeout(needHint.t); needHint.t = setTimeout(() => { h.hidden = true; }, 4000); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); if (el.id === 'dateB') { needHint.go = true; setTimeout(() => el.click(), 0); } else el.focus(); } };
$('#date').addEventListener('change', () => { if (needHint.go && $('#date').value && $('#from').value.trim() && $('#to').value.trim()) { needHint.go = false; run(); toRes(); } });
function ready() {
  if (!$('#from').value.trim()) { needHint(L.needFrom, $('#from')); return false; }
  if (!code($('#from').value)) { needHint(L.noDep, $('#from')); return false; }
  if (!$('#to').value.trim()) { needHint(L.needTo, $('#to')); return false; }
  if (!code($('#to').value)) { needHint(L.noArr, $('#to')); return false; }
  if (!$('#date').value) { needHint(L.needDate, $('#dateB')); return false; }
  const h = $('#need'); if (h) h.hidden = true; return true;
}
function run() {
  if (!ready()) return;
  if (!document.body.classList.contains('searched')) { $('#filters').hidden = true; $('#moreF').setAttribute('aria-expanded', 'false'); $('#moreF span').textContent = L.moreF; }
  document.body.classList.add('searched'); if (window.scrollY > 40) window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  const o = code($('#from').value), d = code($('#to').value), ds = $('#date').value;
  if (!o || !d) { $('#res').innerHTML = `<div class="empty">${esc(!o ? L.noDep : L.noArr)}</div>`; return; }
  if (o === d) { $('#res').innerHTML = `<div class="empty">${esc(L.same)}</div>`; return; }
  const only = [apOnly($('#from').value), apOnly($('#to').value)];
  $('#from').value = label(A(o), only[0]); $('#to').value = label(A(d), only[1]);
  let rs = $('#ret').value; if (rs && rs < ds) { rs = ''; $('#ret').value = ''; }
  save({ from: $('#from').value, to: $('#to').value, date: ds, ret: rs, pass: $('#pass').value, min: $('#min').value, serene: $('#serene').checked, via: $('#via').value });
  share(o, d, ds, rs, only); try { remember(o, d); } catch (e) { }
  if (src === 'live' && liveOK()) { runLive(o, d, ds, rs, only); return; }
  reqId++; busy = false; $('#go').disabled = false;
  trips = { out: mk(o, d, ds) }; if (rs) trips.ret = mk(d, o, rs); view = 'list'; syncCur();
  if (!trips[cur]) cur = 'out';
  dock(); render();
  const x = trips.out, n = x.items.filter(i => i.explore >= $('#min').value * 60 && !i.overnight).length;
  $('#live').textContent = L.live(cn(x.O), cn(x.D), n);
}
function show() { if (!trips.out || busy) return; if (view === 'walk' && walk) renderWalk(); else render(); dock(); }

function tripTabs() {
  if (!trips.ret) return '';
  return `<div class="trip" role="group" aria-label="${esc(L.tripAria)}">${['out', 'ret'].map(k => { const x = twAct(trips[k]), dr = trips[k].st.dir, s = !dr && x.st.sel !== null ? x.items[x.st.sel] : null; return `<button data-trip="${k}" aria-pressed="${cur === k}"><small>${k === 'out' ? L.outL : L.retL} · ${esc(dfmt({ day: 'numeric', month: 'long' }, x.ds))}</small><b>${esc(cn(x.O))} → ${esc(cn(x.D))}</b><em>${dr ? esc(drSay(dr)) : s ? esc(L.chosen(cn(A(s.hub)), nb(hm(s.explore)))) : L.toChoose}</em></button>`; }).join('')}</div>`;
}
/* airline logos (public airline logo CDN, wordmarks); the code comes from the flight number, else from the airline's name */
const ALC = { 'Aegean': 'A3', 'Aer Lingus': 'EI', 'Aeroméxico': 'AM', 'Air Canada': 'AC', 'Air France': 'AF', 'Air India': 'AI', 'American Airlines': 'AA', 'Austrian': 'OS', 'Avianca': 'AV', 'British Airways': 'BA', 'Brussels Airlines': 'SN', 'Cathay Pacific': 'CX', 'China Eastern': 'MU', 'Copa Airlines': 'CM', 'Delta': 'DL', 'EVA Air': 'BR', 'EgyptAir': 'MS', 'Emirates': 'EK', 'Ethiopian Airlines': 'ET', 'Etihad': 'EY', 'Finnair': 'AY', 'ITA Airways': 'AZ', 'Iberia': 'IB', 'Icelandair': 'FI', 'Japan Airlines': 'JL', 'KLM': 'KL', 'Kenya Airways': 'KQ', 'Korean Air': 'KE', 'LATAM': 'LA', 'LOT': 'LO', 'Lufthansa': 'LH', 'Malaysia Airlines': 'MH', 'Qantas': 'QF', 'Qatar Airways': 'QR', 'Royal Air Maroc': 'AT', 'SAS': 'SK', 'Singapore Airlines': 'SQ', 'South African Airways': 'SA', 'Swiss': 'LX', 'TAP Air Portugal': 'TP', 'Thai Airways': 'TG', 'Turkish Airlines': 'TK', 'United': 'UA', 'Vueling': 'VY', 'airBaltic': 'BT', 'Air China': 'CA', 'ANA': 'NH', 'China Southern': 'CZ', 'Hainan Airlines': 'HU', 'easyJet': 'U2', 'Ryanair': 'FR', 'Wizz Air': 'W6', 'Norwegian': 'DY', 'Transavia': 'HV', 'Pegasus': 'PC', 'flydubai': 'FZ', 'Saudia': 'SV', 'Oman Air': 'WY', 'Gulf Air': 'GF', 'Air Europa': 'UX', 'Asiana Airlines': 'OZ', 'Vietnam Airlines': 'VN', 'Philippine Airlines': 'PR', 'Garuda Indonesia': 'GA', 'IndiGo': '6E', 'Air Astana': 'KC', 'Air Arabia': 'G9', 'Eurowings': 'EW', 'Condor': 'DE', 'Air Serbia': 'JU', 'Uzbekistan Airways': 'HY', 'Royal Jordanian': 'RJ' };
const alCode = l => { const m = String(l && l.fn || '').toUpperCase().match(/^([A-Z0-9]{2})(?=\s?\d)/); return m ? m[1] : (ALC[l && l.car] || ''); };
const alLogo = (l, cls = '') => { const c = alCode(l); if (!c) return ''; return `<span class="alw ${cls}" title="${esc(l.car || c)}"><img src="${esc(viaUs(`https://pics.avs.io/120/40/${c}@2x.png`))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i aria-hidden="true">${c}</i></span>`; };
const alNames = it => [...new Set(it.legs.map(l => l.car).filter(Boolean))].join(' + ');
const alPair = it => { const a = it.legs[0], b = it.legs[1]; return alLogo(a, 'sm') + (b && alCode(b) !== alCode(a) ? alLogo(b, 'sm') : ''); };
document.addEventListener('error', e => { const t = e.target, p = t && t.parentNode; if (t && t.tagName === 'IMG' && p && p.classList && p.classList.contains('alw')) p.classList.add('x'); }, true);
const phead = it => { const H = A(it.hub), ph = PHOTOS[H.cityEN], big = ph ? ph.u.replace(/\/(\d+)px-/, '/960px-') : '';
  return `<figure class="phd${ph ? '' : ' nop'}">${ph ? `<img class="phd-i" src="${esc(big)}" data-fb="${esc(ph.u)}" alt="">` : ''}<figcaption><small>${esc(cn(H))}</small><b>${esc(lang === 'en' ? H.stEN : H.st)}</b></figcaption><div class="phs" id="phStrip"></div>${ph ? `<a class="phc" href="${esc(ph.p || '#')}" target="_blank" rel="noopener noreferrer">${esc(ph.a)} · ${esc(ph.l)}</a>` : ''}</figure>`; };
document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset && t.dataset.fb && !t.classList.contains('phd-i')) { const fb = t.dataset.fb; t.dataset.fb = ''; if (t.src !== fb) { t.dataset.fbd = '1'; t.src = fb; return; } } if (t && t.classList && t.classList.contains('phd-i')) { const fb = t.dataset.fb; if (fb && t.src !== fb) { t.src = fb; t.dataset.fb = ''; } else t.remove(); } }, true);
/* the city window, the same for one or two layovers */
function detHtml(det, alts) {
  return `<div class="modal${mEnter ? ' enter' : ''}" role="dialog" aria-modal="true" aria-label="${esc(cn(A(det.hub)))}"><button class="mbg" data-det="-1" tabindex="-1" aria-label="${esc(L.closeDet)}"></button><div class="mpanel detail" id="det"><div class="dhead"><button class="x bk" data-det="-1">${esc(L.backRes)}</button><div class="dh-t">${det.trip ? `<b>${esc(det.trip.stays.map(s => cn(A(s.hub))).join(' + '))}</b><span>${esc(TW().two)} · ${eur(det.price)}</span>` : `<b>${esc(cn(A(det.hub)))}</b><span>${hm(det.explore)} ${esc(L.cTown)} · ${eur(det.price)}</span>`}</div><nav class="djump" aria-label="Sections">${[['f', det.trip ? '.twf' : '.mpanel .card'], ['r', '#tmSec'], ['p', '#guidePh .gd-h'], ['s', '#guidePh .gd-row'], ['e', '#foodSec'], ['t', '#guidePh .gd-good']].map(([k, q]) => `<button type="button" data-jump="${q}">${esc(L.jump[k])}</button>`).join('')}</nav><button class="x xx" data-det="-1" aria-label="${esc(L.closeDet)}">✕</button></div>${det.trip ? twFull(det) : ''}${phead(det)}${card(det, alts)}${tmHtml(det)}<section class="gd" id="guidePh" aria-label="Guide"></section>${ckHtml(det)}${det.book ? `<div class="bbar"><div class="bb-t"><b>${esc(det.trip ? TW().bb(eur(det.price), det.trip) : L.bbFrom(eur(det.price), cn(A(det.hub)), hm(det.explore)))}</b><small><span class="bb-f">${esc(trips.ret ? DR().leg : L.bbFine)}</span> ${esc(det.trip && det.trip.sep || !det.trip && ticket(det).k === 'mix' ? L.bbGuard : '')} ${trips.ret ? '' : ptTag()}</small></div><div class="bb-a"><button type="button" class="bb-live" data-live="${state.det}" title="${esc(L.liveS)}">${esc(L.liveB)}</button>${trips.ret ? `<button type="button" class="bb-go" data-city="${state.det}">${esc(cur === 'out' ? DR().pickO : DR().pickR)}</button>` : `<a class="bb-go" href="${esc(tagBook(det.book, bookLegs(det, trips[cur].O)))}" target="_blank" rel="${bookRel}" aria-label="${esc(L.bookAria)}">${esc(L.book)}</a>`}</div></div>` : `<div class="bbar"><div class="bb-t"><b>${esc(L.bbFrom(eur(det.price), cn(A(det.hub)), hm(det.explore)))}</b><small>${esc(L.liveS)}</small></div><div class="bb-a"><button type="button" class="bb-live" data-live="${state.det}">${esc(L.liveB)}</button></div></div>`}</div></div>`;
}
function detMount(det) {
  document.body.classList.toggle('mopen', !!det); if (det) cityOn(det.hub); else cityOff(); const wasEnter = mEnter; mEnter = false;
  if (det) { try { guideMount($('#guidePh'), det, state.det); } catch (e) { } try { wxFill($('#wxBox'), rawIt(det)); } catch (e) { } try { rideMount(det); } catch (e) { } }
}
function render() {
  try { syncDates(); } catch (e) { }
  hideTip(); syncCur();
  { const lk = document.getElementById('likes'), f = $('#f'); if (lk && f && !f.contains(lk)) f.appendChild(lk); }
  if (trips[cur].two && trips[cur].two.on) { renderTwo(trips[cur]); return; }
  last = trips[cur]; state = last.st; const strip = last.strip;
  const r = last, O = r.O, D = r.D, min = $('#min').value * 60, short = $('#short').checked;
  if (!r.items.length) { $('#res').innerHTML = tripTabs() + `<div class="twph">${twSwitch(r)}</div>${apNote(r)}<div class="empty none">${(r.only || []).some(Boolean) ? esc(L.noAp) : r.live ? L.noLive(esc(cn(O)), esc(cn(D)), esc(prov())) : L.noRoute(esc(cn(O)), esc(cn(D)), r.direct.length)}</div>${usualHtml(r, '')}`; return; }
  const ok = i => i.explore >= min && (night ? true : !i.overnight);
  const sc = i => lscore(i) + (night && i.overnight ? 15 : 0);
  const via = $('#via').value || null;
  const good = r.items.filter(ok).filter(i => !via || i.hub === via);
  if (via && !good.length) {
    const V = A(via), any = r.items.some(i => i.hub === via), vn = r.viaNote;
    const msg = vn ? (vn.code === 'same' ? L.viaSame(cn(V)) : vn.code === 'nocar' ? L.viaNoCar(vn.car, cn(V)) : L.viaDetour(cn(V), vn.pct)) : any ? L.viaShort(cn(V), nb(hm(min))) : L.viaNone(cn(V));
    $('#res').innerHTML = tripTabs() + `<div class="empty none"><b>${esc(L.viaHead(cn(O), cn(D), cn(V)))}</b>${lang === 'en' ? ':' : ' :'} ${esc(msg)}<div style="margin-top:14px"><button class="more" data-clearvia style="margin:0">${esc(L.seeAll)}</button></div></div>${vn || !strip.length ? '' : `<div class="dlab" style="margin-top:18px">${esc(L.nearVia(cn(V)))}</div><div class="days">${strip.map(dayCell).join('')}</div>`}${usualHtml(r, '')}`;
    return;
  }
  let list = (short ? r.items.filter(i => !via || i.hub === via) : good).filter(i => !state.hub || i.hub === state.hub);
  const key = { best: (a, b) => sc(b) - sc(a) || a.price - b.price, price: (a, b) => a.price - b.price || sc(b) - sc(a), fast: (a, b) => a.dur - b.dur, city: (a, b) => b.explore - a.explore }[state.sort];
  list.sort(key);
  if (state.sort === 'best' || state.sort === 'city') list = mix(list);
  const ALT = {}; list.forEach(i => (ALT[i.hub] = ALT[i.hub] || []).push(i));
  if (!state.hub) { const seen = new Set(); list = list.filter(i => !seen.has(i.hub) && seen.add(i.hub)); }
  const best = good.slice().sort((a, b) => sc(b) - sc(a))[0];
  const dmin = r.direct.length ? Math.min(...r.direct.map(x => x.price)) : null;
  const cheapGood = good.slice().sort((a, b) => a.price - b.price)[0];
  const saver = cheapGood, save_ = dmin && saver ? dmin - saver.price : 0;
  let title = L.title(cn(O), cn(D));
  if (best) { title += L.titleBest(hm(best.explore), cn(A(best.hub))); if (dmin && best.price < dmin) title += L.titleSave(eur(dmin - best.price)); }
  else title += L.titleNone(hm(min));
  const hubsCount = {};
  good.forEach(i => hubsCount[i.hub] = Math.max(hubsCount[i.hub] || 0, i.explore));
  const hubList = Object.entries(hubsCount).sort((a, b) => b[1] - a[1]);
  if (state.hub && !hubsCount[state.hub]) { state.hub = null; list = (short ? r.items : good).sort(key); if (state.sort === 'best' || state.sort === 'city') list = mix(list); { const seen = new Set(); list = list.filter(i => !seen.has(i.hub) && seen.add(i.hub)); } }
  const ref = r.direct.length ? (() => { const x = r.direct.slice().sort((a, b) => a.price - b.price)[0], l = x.legs[0]; return `<div class="ref">${L.ref(esc(l.car + (l.fn ? ' ' + l.fn : '')), t(O.tz, l.dep), t(D.tz, l.arr) + plus(D.tz, l.arr, r.ds), hm(x.dur), eur(x.price))}</div>`; })() : '';
  const shown = list.slice(0, state.shown);
  const anim = animNext || r !== prevR; prevR = r; animNext = false;
  const nP = routePicks(list).length, RX = RM[lang];
  const det = state.det != null && r.items[state.det] ? withMode(r.items[state.det]) : null; DETC = det ? { it: det, alts: ALT[det.hub] || [] } : null;
  const dBest = r.direct.length ? r.direct.slice().sort((x, y) => x.price - y.price)[0] : null;
  const shortOne = r.items.filter(i => i.lay <= 240).sort((x, y) => x.dur - y.dur)[0] || r.items.filter(i => i.explore < 90).sort((x, y) => x.lay - y.lay)[0] || null;
  /* the fastest trip a city is compared with is the very one the page shows below the list */
  const quick = dBest ? null : drList(r)[0] || shortOne;
  const base = dBest ? { k: 'direct', price: dBest.price, dur: dBest.dur, bag: dBest.bag } : quick ? { k: 'fast', price: quick.price, dur: quick.dur, bag: quick.bag } : null;
  { const top = list[0], hz = top && A(top.hub);
    const nh = top && base ? { code: top.hub, town: top.explore, wi: top.price, wo: base.price, gate: base.k === 'direct' ? 0 : quick.lay, gap: bagGap(top, base), times: [0, 1, 2, 3].map(i => t(hz.tz, Math.round((top.s0 + (top.s1 - top.s0) * (.06 + i * .22)) / 9e5) * 9e5)), alts: [...new Set(shown.map(x => x.hub))].filter(h => h !== top.hub).slice(0, 9) } : null;
    const changed = JSON.stringify(nh) !== JSON.stringify(HERO); HERO = nh; const hb = $('#hmap'); if (changed && hb && hb._replay) hb._replay(); }
  const uRow = (x, isDirect) => { const l = x.legs[0], l2 = x.legs[x.legs.length - 1], H = isDirect ? null : A(x.hub);
    return `<div class="urow" title="${esc(l.car + (!isDirect && l2.car !== l.car ? ' + ' + l2.car : '') + ' · ' + t(O.tz, l.dep) + ' → ' + t(D.tz, l2.arr))}"><span class="alp">${isDirect ? alLogo(l) : alPair(x)}</span><div class="ui"><b>${esc(isDirect ? L.uDirect : L.uShort(hm(x.lay), cn(H)))} · ${hm(x.dur)}</b><small>${esc(isDirect ? l.car : alNames(x))} · ${esc(isDirect ? L.uNoCity : L.uGate(hm(x.lay)))}</small></div><span class="up">${eur(x.price)}${x.real ? `<small>${esc(bagSay(x.bag))}</small>` : ''}</span></div>`; };
  const usual = usualHtml(r, shortOne ? uRow(shortOne, false) : '');
  const dayN = (tz, ms) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); return Date.parse(p + 'T00:00:00Z') / 864e5; };
  const pool = shown, BEST = pool.length > 2 ? { town: Math.max(...pool.map(x => x.explore)), price: Math.min(...pool.map(x => x.price)), fast: Math.min(...pool.map(x => x.extra || 0)) } : null;
  const why = it => !BEST ? null : it.explore === BEST.town ? 'town' : it.price === BEST.price ? 'price' : (it.extra || 0) === BEST.fast ? 'fast' : it.explore >= 240 && (it.day || 0) >= it.explore - 10 ? 'day' : null;
  /* what each city is known for: its strongest taste, the least common one among the cards on screen */
  const n3 = {}; shown.forEach(x => { const g = hubLk(A(x.hub)); LKK.forEach(k => { if (g(k) >= 3) n3[k] = (n3[k] || 0) + 1; }); });
  const known = H => { const g = hubLk(H); return LKK.filter(k => g(k) >= 3).sort((p, q) => (n3[p] || 0) - (n3[q] || 0))[0] || null; };
  const circ = (it, ci) => {
    const id = r.items.indexOf(it), H = A(it.hub);
    const delta = base ? it.price - base.price : null;
    const xt = Math.max(0, it.extra || 0), nAlt = state.hub ? 0 : ((ALT[it.hub] || []).length - 1);
    const ph = PHOTOS[H.cityEN], tag = lang === 'en' ? H.stEN : H.st, emo = (tag.match(/(\p{Extended_Pictographic}\uFE0F?)\s*$/u) || [, '✈️'])[1], [l1, l2] = it.legs, x = PXL();
    const best = (f => f ? `${LKE[f]} ${L.forYou[f]}` : why(it) ? L.cBest[why(it)] : (k => k ? `${LKE[k]} ${L.forYou[k]}` : L.verdict[it.vk])(known(H)))(likeTop(H));
    const leg = (l, a, b) => `<span class="rw-l">${alLogo(l, 'sm')}<span><b>${t(a.tz, l.dep)}${plus(a.tz, l.dep, r.ds)} ${esc(l.a)} → ${t(b.tz, l.arr)}${plus(b.tz, l.arr, r.ds)} ${esc(l.b)}</b><small>${esc(l.car + (l.fn ? ' ' + l.fn : ''))} · ${hm(l.dur)}</small></span></span>`;
    return `<div class="rwx" style="--i:${ci};${cityCss(H.c)}"><button class="rw${ph ? '' : ' nop'}" data-det="${id}" aria-pressed="${state.det === id}" aria-label="${esc(nb(L.cAria(cn(H), hm(it.explore) + (ticket(it).k === 'mix' ? ', ' + XL().tkRisk : ''), eur(it.price) + (delta === null ? '' : ', ' + (delta < 0 ? L.vsLess(eur(-delta), base.k) : delta > 0 ? L.vsMore(eur(delta), base.k) : L.vsSame(base.k)) + fairSay(it, base).map(s => ', ' + s).join(''))) + (it.real ? ', ' + bagSay(it.bag) : '')) + ', ' + alNames(it))}"><span class="rw-ph">${ph ? `<img src="${esc(ph.u)}" alt="" loading="lazy" decoding="async">` : `<i aria-hidden="true">${emo}</i>`}</span><span class="rw-in"><span class="rw-m"><span class="rw-c"><b>${esc(cn(H))}</b><small>${esc(tag)}</small></span><span class="rw-a"><span class="rw-al">${alPair(it)}</span><small>${esc([alNames(it), ...(it.real ? apWarn(it, r.O, r.D) : [])].join(' · ').replace(/\.$/, ''))}${ticket(it).k === 'mix' ? ` <i class="crisk" title="${esc(XL().tkRisk)}">!</i>` : ''}</small>${it.real ? `<small class="rw-b">${esc(bagSay(it.bag))}</small>` : ''}</span><span class="rw-h"><b>${hm(it.explore)}</b><small>${esc(L.cTown)} · ${t(H.tz, townW(it, H.tz)[0])} → ${t(H.tz, townW(it, H.tz)[1])}</small>${nAlt > 0 ? `<em class="rw-n">${esc(x.moreN(nAlt))}</em>` : ''}</span><span class="rw-p"><b>${eur(it.price)}</b>${delta === null ? '' : `<small class="${delta < 0 && !bagGap(it, base) ? 'save' : ''}">${esc(delta < 0 ? L.vsLess(eur(-delta), base.k) : delta > 0 ? L.vsMore(eur(delta), base.k) : L.vsSame(base.k))}</small>${fairHtml(it, base)}`}</span></span><span class="rw-x" aria-hidden="true"><span class="rw-xi"><span class="rw-ls">${leg(l1, r.O, H)}${leg(l2, H, r.D)}</span><span class="rw-f"><em>${esc(best)}</em><em>${esc(xt > 15 ? L.tLonger(xt) : L.tSameT)}</em><strong>${esc(x.open)} →</strong></span></span></span></span></button>${ph ? sgBtn(H.c) : ''}</div>`;
  };
  $('#res').innerHTML = tripTabs() + `
   <div class="head${anim ? ' anim' : ''}"><button class="shr" data-share>${esc(L.share)}</button><h2>${hubList.length ? `${esc(L.citiesOn(hubList.length, cn(D)))} <span class="q">${esc(L.whichOne)}</span>` : esc(title)}</h2><p>${esc(L.headP(good.length, nb(hm(min)), hubList.length))}</p></div>
   <div class="twph">${twSwitch(r)}</div>
   ${apNote(r)}
   ${r.live ? `<p class="livenote">${r.test ? `<b>${esc(L.eTest(t(Intl.DateTimeFormat().resolvedOptions().timeZone, r.at)))}</b>` : esc(L.liveNote(t(Intl.DateTimeFormat().resolvedOptions().timeZone, r.at), prov()))}${r.skipped && r.skipped.length ? esc(L.skipNote(r.skipped.slice(0, 4).join(', '))) : ''}</p>` : ''}
   ${list.length ? `<h3 class="vh">${esc(L.laygoH)}</h3>${refHtml()}` : ''}
   ${list.length ? `<div class="rows${anim ? ' anim' : ''}">${shown.map(circ).join('')}</div>${credits(shown)}` : `<div class="empty none">${esc(L.emptyList(nb(hm(min)), !!state.hub))}</div>`}
   ${list.length > state.shown ? `<button class="more" data-more>${state.hub ? L.more(list.length - state.shown) : L.moreCities(list.length - state.shown)}</button>` : ''}
   ${usual}
   ${det ? detHtml(det, ALT[det.hub] || []) : ''}
   <details class="xtra"${state.xtra ? ' open' : ''}><summary>${esc(L.moreInfo)}</summary>
   <div class="kpis">
    <div class="kpi hot" tabindex="0" data-tip="${TP(L.tBestH, L.tBest.map(x => '• ' + x), best ? `${cn(A(best.hub))}\t${hm(best.explore)} · ${eur(best.price)}` : '')}"><span>${L.kBest}</span><strong>${best ? esc(cn(A(best.hub))) : L.kNoneF}</strong><em>${best ? L.kBestSub(hm(best.explore), eur(best.price)) : L.kLower}</em></div>
    <div class="kpi" tabindex="0" data-tip="${TP(L.tCheapH, L.tCheap(hm(min)))}"><span>${L.kCheap}</span><strong>${cheapGood ? eur(cheapGood.price) : '–'}</strong><em>${cheapGood ? L.kCheapSub(esc(cn(A(cheapGood.hub))), hm(cheapGood.explore)) : ''}</em></div>
    <div class="kpi" tabindex="0" data-tip="${TP(L.tDirectH, r.direct.length ? L.tDirect(!!r.live, prov()) : L.tNoDirect)}"><span>${L.kDirect}</span><strong>${dmin ? eur(dmin) : L.kNoneM}</strong><em>${r.direct.length ? L.kDirectSub(hm(r.direct[0].dur)) : L.kConn}</em></div>
    ${dmin && save_ > 0 ? `<div class="kpi" tabindex="0" data-tip="${TP(L.tSaveH, `${L.kDirect}\t${eur(dmin)}`, `${L.tSaveC(cn(A(saver.hub)))}\t− ${eur(saver.price)}`, `= ${L.tLess}\t${eur(save_)}`)}"><span>${L.kSave}</span><strong>${eur(save_)}</strong><em>${L.kSaveSub(esc(cn(A(saver.hub))))}${fairSay(saver, dBest && { ...dBest, k: 'direct' }).map(s => ', ' + esc(s)).join('')}</em></div>` : `<div class="kpi" tabindex="0" data-tip="${TP(L.tFastH, L.tFast)}"><span>${L.kFast}</span><strong>${hm(r.fastest.dur)}</strong><em>${r.fastest.hub ? L.kFastVia(esc(cn(A(r.fastest.hub)))) : L.kFastDirect}</em></div>`}
   </div>
   ${ref}
   ${strip.length ? `<div class="dlab">${L.otherDates}</div>
   <div class="days" role="group" aria-label="${esc(L.datesAria)}">${strip.map(dayCell).join('')}</div>` : ''}
   <div class="hubs" role="group" aria-label="${esc(L.hubsAria)}" ${via ? 'hidden' : ''}><button data-hub="" aria-pressed="${!state.hub}">${L.all}</button>${hubList.map(([h, m]) => `<button data-hub="${h}" aria-pressed="${state.hub === h}" data-tip="${TP(L.tHub(cn(A(h))))}">${esc(cn(A(h)))}<small>${hm(m)}</small></button>`).join('')}</div>
   </details>`;
  { const ph = $('#res .lkph'), lk = document.getElementById('likes'); if (ph && lk) ph.replaceWith(lk); }
  detMount(det);
  try { photosFor([...new Set(shown.map(i => (A(i.hub) || {}).cityEN))]).then(ch => { if (ch && view !== 'walk' && last === r) show(); }); } catch (e) { }
}
function credits(items) {
  const seen = new Set(), rows = [];
  items.forEach(it => { const H = A(it.hub), p = H && PHOTOS[H.cityEN]; if (p && !seen.has(H.cityEN)) { seen.add(H.cityEN); rows.push(`<a href="${esc(p.p)}" target="_blank" rel="noopener">${esc(cn(H))}</a> : ${esc(p.a)}, ${esc(p.l)}${/wikimedia\.org/.test(p.p || '') ? ', Wikimedia Commons' : ''}`); } });
  return rows.length ? `<details class="pcred"><summary>${esc(L.photoCred)}</summary><p>${rows.join(' · ')}</p></details>` : '';
}
function mix(list) {
  const g = {}, order = [];
  list.forEach(i => { if (!g[i.hub]) { g[i.hub] = []; order.push(i.hub); } g[i.hub].push(i); });
  const out = []; let k = 0;
  while (out.length < list.length) { order.forEach(h => { if (g[h][k]) out.push(g[h][k]); }); k++; }
  return out;
}
function dayCell({ d, r }) {
  const min = $('#min').value * 60, via = $('#via').value || null;
  const g = r.items.filter(i => i.explore >= min && (night || !i.overnight) && (!via || i.hub === via)).sort((a, b) => b.explore - a.explore)[0];
  return `<button data-day="${d}" aria-pressed="${d === last.ds}" class="${g ? '' : 'none'}" data-tip="${TP(L.tDayCell)}"><small>${esc(dfmt({ weekday: 'short', day: 'numeric', month: 'short' }, d))}</small><b>${g ? hm(g.explore) : '–'}</b><i>${g ? esc(cn(A(g.hub))) : L.dayNone}</i>${g ? `<em>${eur(g.price)}</em>` : ''}</button>`;
}
function why(it, H, delta) {
  const x = it.explore, lead = L.leads[x >= 480 ? 0 : x >= 300 ? 1 : x >= 180 ? 2 : x >= 90 ? 3 : 4];
  let s = esc(L.whyBody(lead, cn(H), t(H.tz, it.legs[0].arr), t(H.tz, it.legs[1].dep)));
  if (delta !== null && delta < 0) { s += L.whySave(eur(-delta)); const ref = cheapest(last.direct); if (bagGap(it, ref)) s += ` (${esc(FRX().noHold('direct'))})`; }
  s += '.';
  if (it.dark) s += L.whyDark; else if (it.overnight) s += L.whyNight;
  return s;
}
/* before you leave the airport: the last thing in the window, right above the booking bar */
function ckHtml(it) {
  const r = last, H = A(it.hub), tz = H.tz, l2 = it.legs[1], ap = it.trip || !it.real ? [] : apWarn(it, r.O, r.D), ent = it.ent === 'ok' && r.pass !== 'other', stp = stopText(it, H);
  return `<div class="ck"><h4>${esc(L.ckH)}</h4><ul>
    ${ap.map(x => `<li class="warn"><span aria-hidden="true">!</span>${esc(x)}</li>`).join('')}
    <li class="${ent ? 'ok' : 'warn'}"><span aria-hidden="true">${ent ? '✓' : '!'}</span><span class="pt">${esc(entryText(it, H, r.pass).replace(/\.?$/, '.'))} ${iataLink()}</span></li>
    <li class="warn"><span aria-hidden="true">!</span><span class="pt">${esc(it.trip && it.trip.sep ? TW().bag : ticket(it).k === 'mix' ? L.ckBagMix : H.cc === 'US' ? L.ckBagUS : L.ckBagOne)}${it.real ? ` <em class="ck-b">${esc(bagSay(it.bag || (it.trip && it.trip.bag)))}</em>` : ''}</span></li>
    ${it.city ? `<li><span aria-hidden="true">→</span>${esc(L.ckTr(tmBy(it), cn(H)))}</li><li class="key"><span aria-hidden="true">⏱</span><b>${esc(L.ckBack(t(tz, it.s1), t(tz, it.s1 + it.tr * 60000), l2.a, t(tz, l2.dep)))}</b></li>` : ''}
    ${it.city ? `<li><span aria-hidden="true">→</span><span class="pt">${ptLink('bags')}</span></li>` : ''}
    ${it.overnight ? `<li class="warn"><span aria-hidden="true">!</span>${esc(L.ckHotel)}</li>` : ''}
    ${stp ? `<li class="ok"><span aria-hidden="true">★</span>${esc(stp)}</li>` : ''}
   </ul></div>`;
}
/* train, bus and taxi seen from the front, drawn for LayGo as one solid set (48 by 48) */
const TMP = {
  train: '<path fill-rule="evenodd" d="M16 3h16c5 0 7.500 2.500 8 7l1.200 18c.3 5-2.200 8-7.200 8H14c-5 0-7.500-3-7.200-8L8 10c.5-4.500 3-7 8-7zM20.300 5.500a1.200 1.200 0 0 0 0 2.400h7.400a1.200 1.200 0 0 0 0-2.400zM13.500 11c-1.600 0-2.500.8-2.600 2.400l-.6 8c-.1 1.800.8 2.600 2.600 2.600h22.200c1.800 0 2.700-.8 2.600-2.600l-.6-8c-.1-1.600-1-2.400-2.600-2.400zM14 27.600a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM34 27.600a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/><path d="M12.800 38h5L10.200 46.500H3.600z"/><path d="M12.800 38h5L10.200 46.500H3.600z" transform="matrix(-1 0 0 1 48 0)"/><path d="M19 38.600h10l1.200 2.300H17.800zM16.400 43h15.200l1.400 2.600H15z"/>',
  bus: '<path fill-rule="evenodd" d="M13.500 3h21c4.500 0 6.500 2 6.500 6v27c0 2-1 3-2.500 3.200V43c0 1.500-.8 2.300-2.200 2.300h-2.600c-1.400 0-2.200-.8-2.200-2.300v-3.700h-15V43c0 1.500-.8 2.300-2.200 2.300h-2.600c-1.400 0-2.200-.8-2.200-2.300v-3.800C8 39 7 38 7 36V9c0-4 2-6 6.500-6zM19 5.400a1.100 1.100 0 0 0 0 2.200h10a1.100 1.100 0 0 0 0-2.200zM12 10.500c-1.300 0-2 .7-2 2V25c0 1.600 1 2.500 2.600 2.800 7.400 1 15.400 1 22.800 0C37 27.500 38 26.600 38 25V12.500c0-1.300-.7-2-2-2zM10 31.500v3.700c0 1 .5 1.500 1.500 1.500h4.200c1.100 0 1.800-.7 1.300-1.900-1-2.100-4-3.200-7-3.300zM38 31.500c-3 .1-6 1.200-7 3.300-.5 1.200.2 1.900 1.300 1.900h4.200c1 0 1.500-.5 1.500-1.500z"/><path d="M7 9.500H5.500c-2.100 0-3.200 1.300-3.300 3.200h-.7c-.8 0-1.200.5-1.100 1.300L1 19.600c.1.900.6 1.300 1.400 1.300h1.400c.8 0 1.300-.4 1.400-1.300l.5-5.600c.1-.8-.3-1.300-1.100-1.300H4c.1-.9.600-1.400 1.500-1.400H7z"/><path d="M7 9.500H5.500c-2.100 0-3.200 1.300-3.300 3.200h-.7c-.8 0-1.200.5-1.100 1.300L1 19.600c.1.900.6 1.300 1.400 1.300h1.400c.8 0 1.300-.4 1.400-1.300l.5-5.600c.1-.8-.3-1.300-1.100-1.300H4c.1-.9.600-1.400 1.500-1.400H7z" transform="matrix(-1 0 0 1 48 0)"/>',
  taxi: '<path fill-rule="evenodd" d="M17.200 2.500h13.600l2 8.700H15.200zM17.300 4.800v1h1.100V9h1V5.800h1.100v-1zM22.100 4.800 20.800 9h1l.25-.9h1.300l.25.9h1l-1.300-4.200zM22.700 6l.35 1.300h-.7zM25.100 4.800l1.150 2.050L25.050 9h1.100l.7-1.350.7 1.350h1.100l-1.200-2.150L28.600 4.800h-1.100l-.65 1.250-.65-1.250zM29.700 4.800V9h1V4.800z"/><path fill-rule="evenodd" d="M17 12.800h14c2.500 0 4 .8 5 3l3.600 7.700c3 1 4.900 3.500 4.900 7V42c0 1.500-.8 2.300-2.300 2.300h-3.400c-1.500 0-2.300-.8-2.300-2.300v-2.300h-25V42c0 1.500-.8 2.300-2.300 2.300H5.800c-1.500 0-2.300-.8-2.300-2.300V30.500c0-3.500 1.900-6 4.900-7L12 15.800c1-2.200 2.500-3 5-3zM17.500 15.800c-1.300 0-2 .4-2.500 1.500L12.300 23h23.400L33 17.300c-.5-1.100-1.200-1.500-2.500-1.500zM7.500 28.500c-.7 1.100-.3 2.400.5 3.100 2 1.600 5.700 1.700 8.500.2-2-2.500-5.500-3.600-9-3.300zM40.500 28.500c-3.500-.3-7 .8-9 3.300 2.800 1.500 6.500 1.400 8.500-.2.800-.7 1.200-2 .5-3.100zM17.500 33.600v3.200h13v-3.200z"/><path d="M10 19.500l-1.300 2.800H5.500c-1.500 0-2.500-.8-2.500-2s1-2 2.500-2h3c1 0 1.600.4 1.500 1.200z"/><path d="M10 19.500l-1.300 2.800H5.500c-1.500 0-2.500-.8-2.500-2s1-2 2.500-2h3c1 0 1.600.4 1.500 1.200z" transform="matrix(-1 0 0 1 48 0)"/>'
};
/* what each part of the time bar stands for */
const TBI = {
  fly: '<path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0v4.7l-8 5v2l8-2.5v5.2l-2 1.5V21l3.5-1 3.5 1v-1.3l-2-1.5V13z" fill="currentColor" stroke="none" transform="rotate(90 12 12)"/>',
  exit: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.2"/><path d="M9 17h6"/>',
  train: `<g fill="currentColor" stroke="none" transform="scale(.5)">${TMP.train}</g>`,
  bus: `<g fill="currentColor" stroke="none" transform="scale(.5)">${TMP.bus}</g>`,
  taxi: `<g fill="currentColor" stroke="none" transform="scale(.5)">${TMP.taxi}</g>`,
  city: '<path d="M3 21h18M5 21V10l5-3v14M10 21V4l6 3v14M16 11h3v10M13 10v.01M13 14v.01M7.500 13v.01M7.500 17v.01"/>',
  safe: '<path d="M12 3 5 6v5.500c0 4.500 3 7.800 7 9.500 4-1.700 7-5 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>'
};
function card(it, alts = []) {
  const r = last, O = it.O || r.O, D = it.D || r.D, H = A(it.hub), [l1, l2] = it.legs, tot = l2.arr - l1.dep, id = r.items.indexOf(rawIt(it)), ST = L.segT;
  const tz = H.tz, rng = (a, b) => `${t(tz, a)} → ${t(tz, b)}`, C = L.calc;
  /* in a trip with two layovers the flights are in the big bar above, so this one shows the stay alone */
  const T0 = it.trip ? l1.arr : l1.dep, T1 = it.trip ? l2.dep : l2.arr, len = T1 - T0;
  const track = it.trip ? barStay(it, len, r.pass) : barFly(l1, O, H, l1.dur * 6e4 / len, r.ds) + barStay(it, len, r.pass) + barFly(l2, H, D, l2.dur * 6e4 / len, r.ds);
  const dayTxt = it.days.map(([a, b]) => rng(a, b)).join(L.and);
  const tipExp = TP(L.tExpH, `${C[0]}\t${hm(it.lay)}`, `${C[1]}\t− ${hm(it.exit)}`, `${C[2]}\t− ${hm(it.tr * 2)}`, `${C[3]}\t− ${hm(it.buf)}`, `= ${C[4]}\t${hm(it.city)}`, it.explore < it.city ? [`${C[5]}\t${hm(it.explore)}`, L.tExpNight] : '', L.tLocal(cn(H)));
  const tipDay = TP(L.tDayH, dayTxt ? L.tDay(dayTxt) : L.tNoDayT);
  const fd = r.fastest, tipDur = it.trip ? TP(L.tDurH, ...it.trip.legs.flatMap((l, i) => [`${l.a} → ${l.b}\t${hm(l.dur)}`, it.trip.stays[i] ? `${L.tLay(cn(A(it.trip.stays[i].hub)))}\t${hm(it.trip.stays[i].lay)}` : '']), `= ${L.tTot}\t${hm(it.dur)}`) : TP(L.tDurH, `${ST.f1}\t${hm(l1.dur)}`, `${L.tLay(cn(H))}\t${hm(it.lay)}`, `${ST.f2}\t${hm(l2.dur)}`, `= ${L.tTot}\t${hm(it.dur)}`, it.extra > 0 ? [`${L.tFastest} (${fd.hub ? L.kFastVia(cn(A(fd.hub))) : L.kFastDirect})\t${hm(fd.dur)}`, `= ${L.tMore}\t${hm(it.extra)}`] : '');
  const dref = cheapest(r.direct), dmin = dref ? dref.price : null, delta = dmin && !it.trip ? it.price - dmin : null;
  const ent = it.ent === 'ok' && r.pass !== 'other', stp = stopText(it, H);
  const badges = [`<span class="badge ${ent ? 'ok' : 'warn'}">${ent ? '✓ ' : '! '}${esc(entryText(it, H, r.pass))}</span>`,
    stp ? `<span class="badge star">★ ${esc(stp)}</span>` : '',
    tkBadge(it),
    it.overnight ? `<span class="badge warn">${L.bHotel}</span>` : '',
    it.explore ? `<span class="badge tip" tabindex="0" data-tip="${tipDay}">${it.day >= Math.min(it.city, it.explore) * .7 ? L.bDayT : L.bEve}</span>` : ''].join('');
  const open = state.open === id;
  return `<article class="card${state.sel === id ? ' sel' : ''}">
   <div class="c1"><div><h3 class="city">${esc(cn(H))}<span class="pill${it.explore < 180 ? ' low' : ''}" tabindex="0" data-tip="${TP(L.tVerdictH, L.tVerdict.map(x => '• ' + x))}">${esc(L.verdict[it.vk])}</span></h3><div class="tag">${esc(lang === 'en' ? H.tagEN : H.tag)}</div>
     <div class="big"><span class="tip" tabindex="0" data-tip="${tipExp}">${L.toExplore(hm(it.explore))}</span></div><div class="why">${why(it, H, delta)}</div></div>
    ${it.trip ? '' : `<div class="price">${it.real && !r.test ? `<span>${L.bookNote}</span>` : ''}<strong class="tip" tabindex="0" data-tip="${TP(L.tPriceH, L.tPrice(!!r.live, r.live ? t(Intl.DateTimeFormat().resolvedOptions().timeZone, r.at) : '', prov()))}">${eur(it.price)}</strong>${delta !== null ? `<span class="tip${delta < 0 ? ' cheap' : ''}" tabindex="0" data-tip="${TP(L.tDeltaH, `${L.kDirect}\t${eur(dmin)}`, `${L.tThis}\t${eur(it.price)}`, `= ${delta < 0 ? L.tLess : L.tMoreP}\t${eur(Math.abs(delta))}`)}">${delta < 0 ? L.lessDirect(eur(-delta)) : L.moreDirect(eur(delta))}</span>${fairSay(it, dref).map(s => `<span>${esc(s)}</span>`).join('')}` : ''}${it.real ? `<span class="pbag">${esc(bagSay(it.bag))}</span>` : ''}<span class="tip" tabindex="0" data-tip="${tipDur}">${L.journey(hm(it.dur))}${it.extra > 0 ? L.moreFast(hm(it.extra)) : ''}</span></div>`}</div>
   ${it.trip ? '' : timesHtml(it, alts)}
   <div class="tl"><div class="track xb" role="group" aria-label="${esc(nb(L.tlAria(hm(l1.dur), it.city ? L.inTown(hm(it.city)) : L.atAirport(hm(it.lay)), hm(l2.dur))))}">${track}</div>
    ${it.trip ? `<div class="ticks"><div><b>${t(tz, l1.arr)}${plus(tz, l1.arr, r.ds)}</b> ${esc(l1.b)}<small>${esc(PXL().landed(cn(H)))}</small></div><div class="m"><b>${t(tz, it.s0)} → ${t(tz, it.s1)}</b><small>${esc(it.city ? L.inTown(hm(it.city)) : L.atAirport(hm(it.lay)))}</small></div><div class="r"><b>${t(tz, l2.dep)}${plus(tz, l2.dep, r.ds)}</b> ${esc(l2.a)}<small>${esc(BXL().dep)}</small></div></div>` : `<div class="ticks"><div><b>${t(O.tz, l1.dep)}</b> ${esc(l1.a)}<small>${esc(PXL().local(cn(O)))}</small></div><div class="m"><b>${t(tz, l1.arr)}${plus(tz, l1.arr, r.ds)} → ${t(tz, l2.dep)}${plus(tz, l2.dep, r.ds)}</b> ${esc(l1.b)}<small>${esc(PXL().landed(cn(H)))} · ${esc(tzSay(tzGap(tz, O.tz, l1.arr), cn(O)))}</small></div><div class="r"><b>${t(D.tz, l2.arr)}${plus(D.tz, l2.arr, r.ds)}</b> ${esc(l2.b)}<small>${esc(PXL().local(cn(D)))}</small></div></div>`}${barHint()}</div>
   ${qkHtml(it, alts)}
   <div class="acts"${trips && trips.ret ? '' : ' hidden'}>${trips && trips.ret ? `<button class="pick" data-pick="${id}">${state.sel === id ? L.picked : L.pick}</button>${state.sel === id && it.city >= 60 ? `<button data-walk>${L.walkPlan}</button>` : ''}` : ''}</div>
  </article>`;
}

/* what is chosen for each leg: a layover city, or a direct flight (dir: true, no city to visit) */
function picks() { return ['out', 'ret'].filter(k => trips[k] && (trips[k].st.dir || twAct(trips[k]).st.sel !== null)).map(k => { const d = trips[k].st.dir, x = twAct(trips[k]); return d ? { k, x: trips[k], it: d, dir: true } : { k, x, it: x.items[x.st.sel] }; }); }
const stays = () => picks().filter(p => !p.dir);
function dock() {
  const p = picks(), on = p.length > 0 && view !== 'walk'; $('#dock').classList.toggle('on', on); if (!on) return;
  $('#dockT').textContent = nb(p.map(({ k, it, dir }) => `${trips.ret ? (k === 'out' ? L.dOut : L.dRet) : L.dEsc}${dir ? drSay(it) : `${cn(A(it.hub))}, ${hm(it.explore)}`}`).join(' · '));
  const tot = p.reduce((n, { it }) => n + it.price, 0), need = trips.ret && p.length < 2;
  $('#dockS').textContent = nb(need ? L.dSoFar(eur(tot), p[0].k === 'out' ? 'ret' : 'out') : `${eur(tot)} ${trips.ret ? L.dRT : ''} · ${p.length > 1 && !p.some(q => q.dir) ? L.bonus2 : cn(trips.out.O) + ' → ' + cn(trips.out.D)}`);
  $('#nextT').hidden = !need; $('#nextT').textContent = p[0] && p[0].k === 'out' ? L.nextRet : L.nextOut;
  $('#walkBtn').hidden = !stays().length; drDock(p);
}
function summary() {
  const lines = picks().map(({ k, x, it, dir }) => { if (dir) return nb(DR().sLine(k === 'out' ? L.sOut : L.sRet, x.ds, cn(x.O), cn(x.D), `${drSay(it)}, ${alNames(it)}`, eur(it.price))); const H = A(it.hub); return nb(L.sLine(trips.ret ? (k === 'out' ? L.sOut : L.sRet) : L.sFlight, x.ds, cn(x.O), cn(x.D), cn(H), hm(it.explore), t(H.tz, it.s0), t(H.tz, it.s1), it.legs[0].car, eur(it.price))); });
  const wl = Object.entries(plans).flatMap(([key, pl_]) => { const [k] = key.split('|'); const pk = stays().find(x => x.k === k && wkey(k, x.it) === key); if (!pk) return []; const H = A(pk.it.hub); const Ly = layout(pl_, pk.it); return [L.sWalk(cn(H)), ...Ly.out.map(z => `  ${t(H.tz, z.a)} ${z.e.nom}`), `  ${t(H.tz, pk.it.s1)} ${L.sLeave}`]; });
  return ['LayGo', ...lines, ...wl, nb(L.sTotal(eur(picks().reduce((n, p) => n + p.it.price, 0))))].join('\n');
}

// ---------- city walk (AI) ----------
let view = 'list', walk = null, sampler; const plans = {};
const wkey = (k, it) => `${k}|${it.hub}|${it.legs[0].dep}|${it.legs[1].dep}`;
const W = (() => { try { return JSON.parse(localStorage.getItem('escale_walk') || '{}'); } catch (e) { return {}; } })();
const OLD = { 'Incontournables': 'must', 'Food': 'food', 'Art et musées': 'art', 'Architecture': 'arch', 'Shopping': 'shop', 'Nature': 'nature', 'Insolite': 'quirky', 'Vues': 'views', 'Tranquille': 'slow', 'Normal': 'normal', 'Sportif': 'brisk', 'Petit': 'low', 'Moyen': 'mid', 'Large': 'high' };
const keyOf = v => OLD[v] || v;
const wp = { ints: (W.ints || ['must']).map(keyOf).filter(k => T.fr.ints[k]), pace: keyOf(W.pace || 'normal'), budget: W.bv === 2 ? keyOf(W.budget || 'low') : 'low', bv: 2, eat: (W.eat && typeof W.eat === 'object') ? W.eat : {}, bag: W.bag ?? true, skip: (W.skip && typeof W.skip === 'object') ? W.skip : {}, pin: (W.pin && typeof W.pin === 'object') ? W.pin : {}, tm: (W.tm && typeof W.tm === 'object') ? W.tm : {} };
const getSampler = async () => { if (sampler !== undefined) return sampler; try { sampler = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sampler = null; } return sampler; };
function openWalk() {
  const p = stays(); if (!p.length) return;
  const pk = p.find(x => x.k === cur) || p[0];
  walk = { k: pk.k, it: pk.it, plan: plans[wkey(pk.k, pk.it)] || null, err: null, busy: false, sim: 0 };
  try { if (history.state && history.state.lg === 'det') history.replaceState({ lg: 'walk' }, ''); else if (!history.state || history.state.lg !== 'walk') history.pushState({ lg: 'walk' }, ''); } catch (e) { }
  view = 'walk'; dock(); renderWalk(); $('#res').focus(); $('#res').scrollIntoView({ behavior: 'smooth' });
}
function renderWalk() {
  document.body.classList.remove('mopen');
  hideTip(); syncCur();
  walk.it = withMode(rawIt(walk.it));   // timed for the chosen ride
  const it = walk.it, H = A(it.hub), x = trips[walk.k], tz = H.tz;
  const days = it.days.map(([a, b]) => L.range(t(tz, a), t(tz, b))).join(L.and);
  const chip = (g, k, txt, on) => `<button class="c" data-${g}="${esc(k)}" aria-pressed="${on}">${esc(txt)}</button>`;
  $('#res').innerHTML = `<div class="wk">
   <button class="back" data-back>${L.back}</button>
   <h2>${esc(L.wTitle(cn(H)))}</h2>
   <p class="note">${esc(L.wNote(cn(x.O), cn(x.D), dfmt({ day: 'numeric', month: 'long' }, x.ds), cn(H)))}</p>
   <div class="sum">
    <div class="kpi hot" tabindex="0" data-tip="${TP(L.tLocal(cn(H)), `${L.tLand}\t${t(tz, it.legs[0].arr)}`, `+ ${L.calc[1]}\t${hm(it.exit)}`, `+ ${L.segT.toC}\t${hm(it.tr)}`, `= ${L.tInC}\t${t(tz, it.s0)}`)}"><span>${L.wIn}</span><strong>${t(tz, it.s0)} → ${t(tz, it.s1)}</strong><em>${L.wTotal(hm(it.city))}</em></div>
    <div class="kpi" tabindex="0" data-tip="${TP(L.tDayH, days ? L.tDay(days) : L.tNoDayT)}"><span>${L.wDay}</span><strong>${days ? esc(days) : L.wNoDay}</strong><em>${L.wLight(hm(Math.min(it.day, it.city)))}</em></div>
    <div class="kpi" tabindex="0" data-tip="${TP(L.tLocal(cn(H)), `${L.tTake}\t${t(tz, it.legs[1].dep)}`, `− ${L.segT.margin}\t${hm(it.buf)}`, `− ${L.segT.back}\t${hm(it.tr)}`, `= ${L.tOutC}\t${t(tz, it.s1)}`)}"><span>${L.wLeave}</span><strong>${t(tz, it.s1)}</strong><em>${L.wFlight(t(tz, it.legs[1].dep))}</em></div>
   </div>
   <div class="prefs" aria-label="${esc(L.prefsAria)}"><div class="prefs-l">
    <div class="row"><span>${L.likes}</span>${Object.keys(L.ints).map(k => chip('int', k, L.ints[k], wp.ints.includes(k))).join('')}</div>
    <div class="row"><span>${L.paceL}</span>${Object.keys(L.paces).map(k => chip('pace', k, L.paces[k], wp.pace === k)).join('')}</div>
    <div class="row"><span>${L.budL}</span>${Object.keys(L.buds).map(k => chip('bud', k, L.buds[k], wp.budget === k)).join('')}<p class="gp-bn">${esc(FDL().note3[wp.budget] || FDL().note3.low)}</p></div>
    <div class="row"><span>${L.bagL}</span>${chip('bag', '1', L.bagC, wp.bag)}</div></div>
    <div class="prefs-r"><button class="gen${walk.busy ? ' busy' : ''}" data-gen ${walk.busy ? 'disabled' : ''}><i aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M10 3l1.9 5.6L17.5 10.5l-5.6 1.9L10 18l-1.9-5.6L2.5 10.5l5.6-1.9zM18.5 14l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9zM18 2l.7 1.9 1.9.7-1.9.7L18 7.2l-.7-1.9-1.9-.7 1.9-.7z"/></svg></i>${walk.busy ? L.genBusy : walk.plan ? L.genAgain : L.gen}</button>
    <div class="note" id="wstat" aria-live="polite">${walk.err ? esc(walk.err) : walk.busy ? esc(walk.prog || '') : L.wHint}</div></div>
   </div>
   ${walk.plan ? planHtml() : walk.busy ? `<div class="plan ai-sk" aria-busy="true">${'<div class="ai-skr"><span></span><div><b></b><i></i><i></i></div></div>'.repeat(3)}</div>` : ''}
   <div class="xpl"><div id="wxBox"></div><div id="mapPh"></div></div>
   <section class="gd" id="guidePh" aria-label="Guide"></section>
  </div>`;
  try { wxFill($('#wxBox'), it); mapMount($('#mapPh'), it, walk.plan); } catch (e) { }
  try { guideMount($('#guidePh'), it, null); } catch (e) { }
}
function layout(plan, itx) {
  const it = itx || walk.it; let tt = it.s0; const out = [], cut = [];
  const lim = it.s1 - 10 * 60000;
  for (const e of plan.etapes || []) {
    const mv = Math.max(0, +((e.trajet_avant || {}).minutes) || 0), du = Math.max(10, +e.duree || 30);
    const a = tt + mv * 60000, b = a + du * 60000;
    if (b > lim) { cut.push(e.nom); continue; }
    const lit = it.days.reduce((n, [x, y]) => n + Math.max(0, Math.min(b, y) - Math.max(a, x)), 0) >= (b - a) / 2;
    out.push({ e, mv, a, b, lit }); tt = b;
  }
  return { out, cut, free: Math.round((it.s1 - tt) / 60000) };
}
function planHtml() {
  const it = walk.it, H = A(it.hub), tz = H.tz, p = walk.plan, Ly = layout(p);
  const now = it.s0 + walk.sim * 60000, left = Math.round((it.s1 - now) / 60000);
  const curI = Ly.out.findIndex(s => now >= s.a && now < s.b), nxt = Ly.out.find(s => s.a > now);
  const sig = left > 60 ? ['', L.sig[0]] : left > 20 ? ['w', L.sig[1]] : left > 0 ? ['r', L.sig[2]] : ['r', L.sig[3]];
  const doing = curI >= 0 ? L.atStop(Ly.out[curI].e.nom) : nxt ? L.toStop(nxt.e.nom) : L.endWalk;
  return `<div class="plan gp ai-gp">
   <div class="gp-h"><div><b>✨ ${esc(p.titre || L.wYour)}</b><span>${esc(FDL().mine)}. ${esc(FDL().mineS)}</span></div><div class="gp-a"><button type="button" class="gp-map" data-aidrop="${esc(wkey(walk.k, walk.it))}">${esc(FDL().back)}</button></div></div>
   ${aiSteps(it, p, curI)}
   <p class="note">${L.aiNote}</p>
   <div class="sim"><label for="simR" style="color:#fff;font-weight:700">${L.simL}</label>
    <input id="simR" type="range" min="0" max="${Math.round(it.city)}" step="5" value="${walk.sim}">
    <div class="big2">${L.simBig(t(tz, now), hm(Math.max(left, 0)))}</div>
    <div>${esc(doing)}</div><div style="margin-top:10px"><span class="sig ${sig[0]}">${esc(sig[1])}</span></div></div>
  </div>`;
}
const JSONFMT = '{"titre":"…","depart":"…","budget_estime":"…","etapes":[{"nom":"…","type":"…","duree":45,"trajet_avant":{"minutes":10,"mode":"…"},"pourquoi":"…","conseil":"…","interieur":false,"repas":false,"prix":[0,0],"wiki":"…","lat":0,"lon":0}],"retour":{"depuis":"…","mode":"…"}}';
function promptFor(c) {
  const bagFr = c.bag === null ? '{bagage : oui ou non}' : c.bag ? 'Il porte un bagage cabine : évite les lieux qui refusent les bagages ou propose une consigne au départ.' : 'Il voyage sans bagage.';
  const bagEn = c.bag === null ? '{luggage: yes or no}' : c.bag ? 'They carry hand luggage: avoid places that refuse bags, or suggest left luggage at the start.' : 'They travel without luggage.';
  if (lang === 'en') return `You are the guide of LayGo, an app that turns long flight connections into city visits. Suggest a route on foot and by public transport through central ${c.city} for a traveller on a layover.

Context:
- Date: ${c.date}. They reach the centre at ${c.s0} (local time) coming from airport ${c.code}, and must leave the centre by ${c.s1} at the latest.
- Time available for the stops and the moves between them: ${c.avail} minutes at most, no more.
- Daylight hours: ${c.days}. Favour outdoor places in daylight and covered places after dark.
- Interests: ${c.ints}. Pace: ${c.pace}. Budget: ${c.budget}. ${bagEn}${c.wx ? '\n' + c.wx : ''}

Rules:
- Only real, well known places, easy to reach from where the airport transport arrives. Invent nothing. Take usual opening days and hours for that day and season into account.
- The total of durations and moves must not exceed ${c.avail} minutes. Finish near where transport to the airport leaves.
- Include at least one stop to eat or drink something typical. The budget covers the whole day: match the places to eat, the sights and the way to get around to it. At every budget, eat what the city is known for, where people who live there eat: markets, street food, canteens, family restaurants, regional cooking. No international chains, no hotel restaurants, no foreign cuisine unless it is part of the city's own food culture. Name the dish to order in "conseil".
- When the visit covers lunch time (12:00 to 14:00) or dinner time (18:30 to 20:30), plan one proper sit down meal then, not only a snack.
- Leave real time to eat: at least 60 minutes for a lunch or a dinner, 75 to 90 at a relaxed pace, about 30 for a coffee or a snack.
- For a stop where they eat or drink, "repas" is true and "prix" is [low, high], the price per person in euros. Otherwise "repas" is false and "prix" is the entry price: [0,0] only when you are sure that going in is free, and null when you are not sure. Big museums and palaces are almost never free.
- "wiki" is the exact title of the English Wikipedia article about the place or, for a meal, about the dish to try. Leave it empty when there is none.
- 3 to 7 stops. Short sentences in English, friendly tone. "depart" is only the name of the starting place, and "budget_estime" only a short amount, such as "about €20 per person".
- For each stop give lat and lon: its approximate GPS coordinates, as numbers.

Reply only with this JSON, no text around it (keep the keys exactly as written):
${JSONFMT}`;
  return `Tu es le guide de LayGo, une application qui transforme les longues correspondances en visites de ville. Propose un parcours à pied et en transports dans le centre de ${c.city} pour un voyageur en escale.

Contexte :
- Date : ${c.date}. Il arrive dans le centre à ${c.s0} (heure locale) en venant de l’aéroport ${c.code}, et doit quitter le centre à ${c.s1} au plus tard.
- Temps disponible pour les étapes et les trajets entre elles : ${c.avail} minutes au maximum, pas plus.
- Heures de jour : ${c.days}. Privilégie le plein air de jour et les lieux couverts à la nuit tombée.
- Intérêts : ${c.ints}. Rythme : ${c.pace}. Budget : ${c.budget}. ${bagFr}${c.wx ? '\n' + c.wx : ''}

Règles :
- Uniquement des lieux réels et connus, faciles d’accès depuis l’arrivée des transports de l’aéroport. N’invente rien. Tiens compte des jours et horaires d’ouverture habituels pour ce jour et cette saison.
- La somme des durées et des trajets ne dépasse pas ${c.avail} minutes. Termine près du point de départ des transports vers l’aéroport.
- Inclus au moins une étape pour manger ou boire quelque chose de typique. Le budget vaut pour toute la journée : les repas, les visites et les déplacements doivent le respecter. Quel que soit le budget, fais goûter la cuisine de la ville, là où mangent ses habitants : marchés, cuisine de rue, cantines, restaurants de famille, plats régionaux. Pas de chaîne internationale, pas de restaurant d’hôtel, pas de cuisine étrangère sauf si elle fait partie de la culture de la ville. Donne le plat à commander dans "conseil".
- Si la visite couvre l’heure du déjeuner (12 h à 14 h) ou du dîner (18 h 30 à 20 h 30), prévois à ce moment un vrai repas assis, pas seulement un en‑cas.
- Laisse un vrai temps pour manger : au moins 60 minutes pour un déjeuner ou un dîner, 75 à 90 si le rythme est tranquille, environ 30 pour un café ou un en‑cas.
- Pour une étape où l’on mange ou boit, "repas" vaut true et "prix" donne [bas, haut], le prix par personne en euros. Sinon "repas" vaut false et "prix" donne le prix d’entrée : [0,0] seulement si tu es sûr que l’entrée est gratuite, et null si tu n’es pas sûr. Les grands musées et les palais ne sont presque jamais gratuits.
- "wiki" est le titre exact de l’article Wikipédia en anglais sur le lieu ou, pour un repas, sur le plat à goûter. Laisse vide s’il n’y en a pas.
- 3 à 7 étapes. Phrases courtes en français, tutoiement. "depart" est seulement le nom du lieu de départ, et "budget_estime" seulement un montant court, comme « environ 20 € par personne ».
- Pour chaque étape, donne lat et lon : ses coordonnées GPS approximatives, en nombres.

Réponds uniquement avec ce JSON, sans texte autour (garde les clés exactement) :
${JSONFMT}`;
}
async function genWalk() {
  const it = walk.it, H = A(it.hub), tz = H.tz;
  const s = await getSampler();
  if (!s && !(api && api.ai)) { walk.err = L.errNA; renderWalk(); return; }
  walk.busy = true; walk.err = null; walk.prog = L.think; renderWalk();
  const wd = new Intl.DateTimeFormat(LOC(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(new Date(it.s0));
  const avail = Math.round(it.city) - 10;
  const prompt = promptFor({ city: cn(H), code: H.c, date: wd, s0: t(tz, it.s0), s1: t(tz, it.s1), avail, days: it.days.map(([a, b]) => L.range(t(tz, a), t(tz, b))).join(', ') || L.noDays, ints: wp.ints.map(k => L.ints[k]).join(', ') || L.ints.must, pace: L.paces[wp.pace], budget: L.budP[wp.budget] || L.budP.low, bag: wp.bag, wx: (w => w ? XL().wxLine(w) : '')(wxFor(it)) });
  try {
    let text = '';
    if (s) {
      const r = await s(prompt, { modelTier: 'default', onText: ({ text }) => { const n = (text.match(/"nom"/g) || []).length; const el = $('#wstat'); if (el) el.textContent = n ? L.found(n) : L.think; } });
      text = r.text || '';
    } else {
      const body = { lang, hub: H.c, day: Escale.localDate(tz, it.s0), s0: t(tz, it.s0), s1: t(tz, it.s1), avail, days: it.days.map(([a, b]) => [t(tz, a), t(tz, b)]), ints: wp.ints, pace: wp.pace, budget: wp.budget, bag: !!wp.bag, wx: (w => w ? { k: w.k, lo: w.lo, hi: w.hi, p: w.p, typ: w.typ } : null)(wxFor(it)) };
      let res; try { res = await fetch('/api/walk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw {}; }
      const j = await res.json().catch(() => null); if (res.status === 429) throw { code: j && j.error === 'daily_limit' ? 'daily_limit' : 'rate_limited' }; if (!res.ok || !j) throw {};
      text = j.text || '';
    }
    const m = text.match(/\{[\s\S]*\}/);
    const plan = m ? JSON.parse(m[0]) : null;
    if (!plan || !Array.isArray(plan.etapes) || !plan.etapes.length) throw { message: 'format' };
    const str = (v, n) => { v = String(v == null ? '' : v).trim(); return v.length > n ? v.slice(0, n).replace(/[\s,;:(]+\S*$/, '') + '…' : v; };
    plan.etapes = plan.etapes.slice(0, 8).filter(e => e && e.nom).map(e => ({ nom: str(e.nom, 80), type: str(e.type, 44), duree: Math.min(240, Math.max(e.repas === true ? 25 : 10, parseInt(e.duree, 10) || 30)), trajet_avant: { minutes: Math.min(60, Math.max(0, parseInt((e.trajet_avant || {}).minutes, 10) || 0)), mode: str((e.trajet_avant || {}).mode || L.onFoot, 30) }, pourquoi: str(e.pourquoi, 220), conseil: str(e.conseil, 160), interieur: e.interieur === true, repas: e.repas === true, wiki: String(e.wiki || '').slice(0, 90), prix: Array.isArray(e.prix) && e.prix.length === 2 && e.prix.every(v => isFinite(+v)) && (e.repas !== true || +e.prix[1] > 0) ? e.prix.map(v => Math.round(Math.max(0, Math.min(500, +v)))) : null, ...(isFinite(+e.lat) && isFinite(+e.lon) && Math.abs(+e.lat) <= 90 && Math.abs(+e.lon) <= 180 && (+e.lat || +e.lon) ? { lat: +e.lat, lon: +e.lon } : {}) }));
    ['titre', 'depart', 'budget_estime'].forEach(k => plan[k] = str(plan[k], 90));
    plan.retour = { depuis: str((plan.retour || {}).depuis, 60), mode: str((plan.retour || {}).mode, 80) };
    if (!plan.etapes.length) throw { message: 'format' };
    /* the main meal gets a full hour when there is time for it */
    const ml = plan.etapes.filter(e => e.repas).sort((a, b) => b.duree - a.duree)[0]; if (ml && ml.duree < 60 && avail >= 240) ml.duree = 60;
    walk.plan = plan; walk.sim = 0; plans[wkey(walk.k, walk.it)] = plan;
    /* wait a moment for the pictures, so the page is drawn once and can scroll to the itinerary */
    await Promise.race([aiDone(walk.it, plan), new Promise(f => setTimeout(f, 2500))]);
  } catch (e) {
    walk.err = e && e.code === 'not_granted' ? L.errNG : e && e.code === 'daily_limit' ? L.eDayW : e && e.code === 'rate_limited' ? L.errRL : L.errFail;
  }
  walk.busy = false; renderWalk();
  if (walk.plan && !walk.err) { const p = document.querySelector('.wk .plan'); if (p) p.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }
}
/* pictures arrive after the text: first from the city guide, then from Wikipedia */
async function aiDone(it, plan) {
  const d = await guideLoad(A(it.hub).c).catch(() => null); await aiPics(plan, d);
  if (view === 'walk' && walk && walk.plan === plan && !walk.busy) { const y = scrollY; renderWalk(); scrollTo({ top: y, behavior: 'instant' }); }
}
const saveW = () => { try { localStorage.setItem('escale_walk', JSON.stringify(wp)); } catch (e) { } };
/* tastes: shared by the search row, the ranking, the cards, the ready plan and the AI walk */
const LKK = ['food', 'art', 'arch', 'nature', 'shop', 'views', 'quirky'];
const LKE = { food: '🍜', art: '🎨', arch: '🏛️', nature: '🌳', shop: '🛍️', views: '🌆', quirky: '🎭' };
const liked = () => LKK.filter(k => wp.ints.includes(k));
const hubLk = h => { const s = (h && h.lk) || ''; return k => +(s[LKK.indexOf(k)] || 1); };
const likeB = hub => { const ks = liked(); if (!ks.length) return 0; const g = hubLk(Escale.get(hub)); return ks.reduce((t, k) => t + (g(k) - 1.5), 0) / ks.length * 18; };
const likeTop = H => { const ks = liked(), g = hubLk(H); let best = null, bv = 2; ks.forEach(k => { if (g(k) > bv) { bv = g(k); best = k; } }); return best; };
function renderLikes() {
  const el = $('#likes'); if (!el) return;
  el.setAttribute('aria-label', L.likesAria);
  el.innerHTML = `<span class="lkq">${esc(L.likesQ)}</span><span class="lkc">${LKK.map(k => `<button type="button" data-like="${k}" aria-pressed="${wp.ints.includes(k)}">${LKE[k]} ${esc(L.ints[k])}</button>`).join('')}</span>`;
}
$('#likes').addEventListener('click', e => {
  const b = e.target.closest('button[data-like]'); if (!b) return;
  const k = b.dataset.like; wp.ints = wp.ints.includes(k) ? wp.ints.filter(x => x !== k) : [...wp.ints, k];
  saveW(); renderLikes(); { const hb = $('#hmap'); if (hb && hb._redraw) hb._redraw(); }
  if (trips && trips[cur] && document.body.classList.contains('searched')) { render(); const h = document.querySelector('#res .rows'); if (h) { h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash'); } }
});
renderLikes();

// ---------- tooltips: how each number is worked out ----------
const tipEl = document.createElement('div'); tipEl.id = 'tip'; tipEl.setAttribute('role', 'tooltip'); document.body.append(tipEl);
let tipOn = null;
function hideTip() { if (tipOn) tipOn.removeAttribute('aria-describedby'); tipOn = null; tipEl.classList.remove('on'); }
function showTip(el) {
  const src_ = el.getAttribute('data-tip'); if (!src_) { hideTip(); return; }
  if (tipOn === el) return; hideTip();
  const parts_ = src_.split('\n'); tipEl.replaceChildren();
  parts_.forEach((ln, i) => {
    if (ln.includes('\t')) {
      const [a, b] = ln.split('\t'), row = document.createElement('div'), x = document.createElement('span'), y = document.createElement('b');
      row.className = 'tp-r' + (a.startsWith('= ') ? ' tot' : ''); x.textContent = a.replace(/^= /, ''); y.textContent = b; row.append(x, y); tipEl.append(row);
    } else { const p = document.createElement(i === 0 && parts_.length > 1 ? 'strong' : 'p'); p.textContent = ln; tipEl.append(p); }
  });
  tipEl.classList.add('on'); tipOn = el; el.setAttribute('aria-describedby', 'tip');
  const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let top = r.top - h - 10; if (top < 8) top = r.bottom + 10;
  const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
  tipEl.style.top = top + 'px'; tipEl.style.left = left + 'px';
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = e.target.closest('[data-tip]'); if (el && el.getAttribute('data-tip')) showTip(el); else if (tipOn && !(document.activeElement && document.activeElement === tipOn)) hideTip(); });
document.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') return; const el = e.target.closest('[data-tip]'); if (el && !el.closest('button') && el.getAttribute('data-tip')) { if (tipOn === el) hideTip(); else showTip(el); } else hideTip(); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && !el.matches('button') && el.getAttribute('data-tip')) showTip(el); else hideTip(); });
document.addEventListener('focusout', e => { if (e.target === tipOn) hideTip(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
addEventListener('scroll', hideTip, { passive: true }); addEventListener('resize', hideTip);

// ---------- events ----------
const pagePath = () => /^(\/|\/en)$/.test(location.pathname) ? (lang === 'en' ? '/en' : '/') : location.pathname;
function setLang(l) {
  if (l === lang) return;
  const swap = () => {
    lang = l; L = T[lang]; save({ lang }); setTimeout(() => { try { downLab(); } catch (e) { } }, 0);
    const pin = anchorNow();
    if (isRights()) { try { history.replaceState(history.state, '', pagePath() + location.search + (lang === 'en' ? '#rights' : '#droits')); } catch (e) { } }
    else if (isInfo()) { try { history.replaceState(history.state, '', pagePath() + location.search + infoHash(INFO)); } catch (e) { } }
    else { try { history.replaceState(history.state, '', pagePath() + location.search + '#' + lang); } catch (e) { location.hash = lang; } }
    document.body.classList.add('lswap'); try { sugClose(); calClose(); } catch (e) { }
    const ae = document.activeElement, fid = ae && ae.id;
    applyStatic(); show();
    if (pin) { const el = document.querySelectorAll(pin.s)[pin.i]; if (el) { const y = el.getBoundingClientRect().top; if (Math.abs(y - pin.y) > 1) window.scrollBy(0, y - pin.y); } }
    if (fid && document.activeElement !== $('#' + fid) && $('#' + fid)) $('#' + fid).focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('lswap')));
  };
  $('.lang').dataset.l = l;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) { swap(); return; }
  if (document.startViewTransition) { try { document.startViewTransition(swap); return; } catch (e) { } }
  document.body.classList.add('lfade'); setTimeout(() => { swap(); requestAnimationFrame(() => document.body.classList.remove('lfade')); }, 160);
}
function anchorNow() {
  const sels = ['.rw', '.detail', '#res .head', '.kpi', '.card', '.step', '.hcenter', '.hiw h2', '.rights h2', 'section', 'footer'];
  for (const y of [90, 140, 220, 320]) {
    const e = document.elementFromPoint(innerWidth / 2, y); if (!e) continue;
    for (const s of sels) { const el = e.closest(s); if (el) { const i = [...document.querySelectorAll(s)].indexOf(el); if (i >= 0) return { s, i, y: el.getBoundingClientRect().top }; } }
  }
  return null;
}
document.querySelector('.lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.lang); });
window.addEventListener('hashchange', () => { route(); if (location.hash === '#en' || location.hash === '#fr') setLang(location.hash.slice(1)); });
const toRes = () => { if (!document.body.classList.contains('searched')) return; setTimeout(() => { const r = $('#res'); if (r) r.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }, 120); };
$('#f').addEventListener('submit', e => { e.preventDefault(); run(); toRes(); });
$('#moreF').addEventListener('click', () => { const f = $('#filters'); f.hidden = !f.hidden; $('#moreF').setAttribute('aria-expanded', !f.hidden); $('#moreF span').textContent = f.hidden ? L.moreF : L.lessF; });
const toHow = () => { if (!isSub() && document.body.classList.contains('searched')) { howOpen(); return; } if (isSub()) { location.hash = lang; setTimeout(() => $('#how').scrollIntoView({ behavior: 'smooth' }), 80); } else $('#how').scrollIntoView({ behavior: 'smooth' }); };
const toApp = () => { const go = () => $('#app').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); if (isSub()) { location.hash = lang; setTimeout(go, 80); } else go(); };
$('#navApp').addEventListener('click', e => { e.preventDefault(); toApp(); });
if (location.hash === '#app') setTimeout(toApp, 400);
$('#down').addEventListener('click', () => { if (document.body.classList.contains('searched') && $('#res') && !isSub()) $('#res').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); else toHow(); });
const downLab = () => { const s = $('#down span'); if (s) s.textContent = document.body.classList.contains('searched') ? L.downRes : L.downT; };
new MutationObserver(downLab).observe(document.body, { attributes: true, attributeFilter: ['class'] }); downLab();
$('#res').addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('xtra')) state.xtra = e.target.open; }, true);
$('#swap').addEventListener('click', () => { const a = $('#from').value; $('#from').value = $('#to').value; $('#to').value = a; });
$('#legal').addEventListener('click', e => { const l = e.target.closest('a:not([data-good])'); if (l) l.hash = lang; });
$('#campGo').addEventListener('click', () => { scrollTo({ top: 0, behavior: calm() ? 'instant' : 'smooth' }); setTimeout(() => $($('#from').value ? '#to' : '#from').focus({ preventScroll: true }), calm() ? 0 : 700); });
$('#min').addEventListener('input', () => { syncMin(); if (last && !busy && view === 'list') { state.shown = 8; render(); } });
$('#short').addEventListener('change', () => last && !busy && view === 'list' && render());
$('#nightSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; night = b.dataset.night === '1'; document.querySelectorAll('#nightSeg button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (last && !busy && view === 'list') { state.shown = 8; render(); } });
$('#srcSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.src === src) return; src = b.dataset.src; if (src === 'demo') save({ src: 'demo' }); syncSrc(); run(); });
$('#min').addEventListener('change', () => { if (src === 'live' && liveOK() && last && last.live && qmin() !== last.qmin) run(); });
$('#pass').addEventListener('change', () => save({ passSet: 1 }));   // a choice, not the preselected value: the chat may then rely on it
['#pass', '#serene', '#date', '#ret', '#via'].forEach(s => $(s).addEventListener('change', () => last && run()));
$('#walkBtn').addEventListener('click', openWalk);
$('#cpT').addEventListener('click', async () => { const b = $('#cpT'); try { await navigator.clipboard.writeText($('#tpl').textContent); b.textContent = L.copied; } catch (e) { b.textContent = L.copyFail; } setTimeout(() => b.textContent = L.copyPrompt, 1800); });
$('#res').addEventListener('input', e => { if (e.target.id === 'simR' && walk) { walk.sim = +e.target.value; const y = window.scrollY; renderWalk(); window.scrollTo(0, y); const r = $('#simR'); if (r) r.focus(); } });
$('#nextT').addEventListener('click', () => { cur = picks()[0].k === 'out' ? 'ret' : 'out'; render(); dock(); $('#res').scrollIntoView({ behavior: 'smooth' }); });
$('#copy').addEventListener('click', async () => { const b = $('#copy'); try { await navigator.clipboard.writeText(summary()); b.textContent = L.copied; } catch (e) { b.textContent = L.copyFail; } setTimeout(() => b.textContent = L.copy, 1800); });
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#from').value = label(A(b.dataset.o)); $('#to').value = label(A(b.dataset.d)); if (!$('#date').value) { setTimeout(() => needHint(L.needDate, $('#dateB')), calm() ? 0 : 2000); return; } run(); setTimeout(toRes, calm() ? 0 : 2000); });
$('#res').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('allap' in b.dataset) { ['#from', '#to'].forEach(s => { const c = code($(s).value); if (c) $(s).value = label(apMain(A(c))); }); run(); return; }
  if ('relive' in b.dataset) { run(); return; }
  if ('share' in b.dataset) { const u = shareURL || location.href, ok = () => { b.textContent = L.shared; setTimeout(() => { b.textContent = L.share; }, 1800); }; try { navigator.clipboard.writeText(u).then(ok, () => { prompt('', u); }); } catch (e) { prompt('', u); } return; }
  if (b.dataset.rsel !== undefined && view === 'list') { const v = +b.dataset.rsel; if (state.rsel === v) openDet(v, String(v)); else rSelect(v); return; }
  if (b.dataset.jump) { const tg = document.querySelector(b.dataset.jump); if (tg) for (let d = tg.querySelector(':scope>.fold') || tg.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true; if (tg) tg.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); return; }
  if (b.dataset.live !== undefined) { const it = last && withMode(last.items[+b.dataset.live]); if (it) openLive(it); return; }
  if (b.dataset.det !== undefined && view === 'list') { const v = +b.dataset.det; if (b.classList.contains('twb')) { twGo(v); return; } if (v < 0 || state.det === v) closeDet(); else if (b.classList.contains('ot-b')) swapTime(v); else openDet(v, b.dataset.det); return; }
  if ('todemo' in b.dataset) { src = 'demo'; save({ src: 'demo' }); syncSrc(); run(); return; }
  if (view === 'walk') {
    if ('back' in b.dataset) { if (history.state && history.state.lg === 'walk') { history.back(); return; } view = 'list'; render(); dock(); return; }
    if ('gen' in b.dataset) { genWalk(); return; }
    if (b.dataset.int) { const v = b.dataset.int; wp.ints = wp.ints.includes(v) ? wp.ints.filter(x => x !== v) : [...wp.ints, v]; }
    else if (b.dataset.pace) wp.pace = b.dataset.pace;
    else if (b.dataset.bud) { wp.budget = b.dataset.bud; wp.eat = {}; }
    else if (b.dataset.bag) wp.bag = !wp.bag;
    else return;
    saveW(); renderWalk(); return;
  }
  if (b.dataset.two) { twSet(b.dataset.two === '2'); return; }
  if (b.dataset.day) { const k = cur, x = trips[k]; $(k === 'out' ? '#date' : '#ret').value = b.dataset.day; trips[k] = mk(x.O.c, x.D.c, b.dataset.day); if (k === 'out' && trips.ret && trips.ret.ds < b.dataset.day) { delete trips.ret; $('#ret').value = ''; } dock(); render(); return; }
  if ('walk' in b.dataset) { openWalk(); return; }
  if (b.dataset.gplan) { trips[cur].st.dir = null; state.sel = +b.dataset.gplan; state.det = null; dock(); openWalk(); if (walk && !walk.plan && !walk.busy) genWalk(); return; }
  if ('clearvia' in b.dataset) { $('#via').value = ''; run(); return; }
  if (b.dataset.trip) { cur = b.dataset.trip; render(); $('#res').scrollIntoView({ behavior: 'smooth' }); return; }
  if (b.dataset.sort) { state.sort = b.dataset.sort; animNext = true; render(); }
  else if ('hub' in b.dataset) { state.hub = b.dataset.hub || null; state.shown = 8; animNext = true; render(); }
  else if ('more' in b.dataset) { state.shown += 8; render(); }
  else if (b.dataset.calc) { const i = +b.dataset.calc; state.open = state.open === i ? null : i; render(); }
  else if (b.dataset.dir) drPick(+b.dataset.dir);
  else if (b.dataset.city) drCity(+b.dataset.city);
  else if (b.dataset.pick) { const i = +b.dataset.pick; state.sel = state.sel === i ? null : i; if (state.sel !== null) trips[cur].st.dir = null; render(); dock(); }
});
addEventListener('popstate', e => {
  if (isInfo()) return;   // the open city waits behind the Good to know page
  const s = e.state && e.state.lg;
  if (s !== 'det' && document.querySelector('.modal')) closeDetNow();
  if (view === 'walk' && s !== 'walk') { view = 'list'; render(); dock(); }
});
applyStatic(); route();
const firstRun = () => { if (!trips.out) run(); };
try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { const a = $('#jAnim'); a.pauseAnimations(); a.setCurrentTime(8.5); } } catch (e) { }
/*@pick*/
/*@extras*/
/*@routemap*/
/*@story*/
/*@guide*/
$('#via').value = VIA0 || S.via || '';
if (VIA0) { $('#filters').hidden = false; $('#moreF').setAttribute('aria-expanded', 'true'); $('#moreF span').textContent = L.lessF; try { const u = new URL(location.href); u.searchParams.delete('via'); history.replaceState(history.state, '', u.href); } catch (e) { } }
const QP = (() => { try { const q = new URLSearchParams(location.search), o = (q.get('o') || '').toUpperCase(), d = (q.get('d') || '').toUpperCase(); if (!A(o) || !A(d) || o === d) return null; $('#from').value = label(A(o), q.has('oa')); $('#to').value = label(A(d), q.has('da')); const dt = q.get('dt'); if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt) && dt >= today()) $('#date').value = dt; const rt = q.get('rt'); if (rt && /^\d{4}-\d{2}-\d{2}$/.test(rt) && rt >= $('#date').value) $('#ret').value = rt; try { syncDates(); } catch (e) { } try { const u = new URL(location.href); u.search = ''; history.replaceState(history.state, '', u.href); } catch (e) { } return !!$('#date').value; } catch (e) { return null; } })();
(async () => {
  if (window.claude && window.claude.use) {
    try { mcp = await window.claude.use('mcp'); } catch (e) { mcp = null; }
  } else if (/^https?:$/.test(location.protocol)) {
    try { const r = await fetch('/api/health', { cache: 'no-store' }); if (r.ok) api = await r.json(); } catch (e) { api = null; }
  }
  chReady();
  if (!liveOK()) { if (QP) { run(); toRes(); } return; }
  $('#srcBox').hidden = false; syncSrc();
  if (S.src !== 'demo') { src = 'live'; syncSrc(); }
  if (QP) { run(); toRes(); } else if (src === 'live' && trips.out) run();
})();
/*@live*/
/*@sights*/
/*@face*/
/*@chat*/
/*@how*/
$('#navHow').addEventListener('click', e => { e.preventDefault(); howOpen(); });
{ const hb = document.getElementById('howMore'); if (hb) hb.addEventListener('click', howOpen); }
}
