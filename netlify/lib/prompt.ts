// Same prompt the page shows in its footer (kept in sync with app.js promptFor).
const JSONFMT = '{"titre":"…","depart":"…","budget_estime":"…","etapes":[{"nom":"…","type":"…","duree":45,"trajet_avant":{"minutes":10,"mode":"…"},"pourquoi":"…","conseil":"…","interieur":false,"repas":false,"prix":[0,0],"wiki":"…","lat":0,"lon":0}],"retour":{"depuis":"…","mode":"…"}}';
export function promptFor(c: any, lang: string) {
  const bagFr = c.bag === null ? '{bagage : oui ou non}' : c.bag ? 'Il porte un bagage cabine : évite les lieux qui refusent les bagages ou propose une consigne au départ.' : 'Il voyage sans bagage.';
  const bagEn = c.bag === null ? '{luggage: yes or no}' : c.bag ? 'They carry hand luggage: avoid places that refuse bags, or suggest left luggage at the start.' : 'They travel without luggage.';
  if (lang === 'en') return `You are the guide of LayGo, an app that turns long flight connections into city visits. Suggest a route on foot and by public transport through central ${c.city} for a traveller on a layover.

Context:
- Date: ${c.date}. They reach the centre at ${c.s0} (local time) coming from airport ${c.code}, and must leave the centre by ${c.s1} at the latest.
- Time available for the stops and the moves between them: ${c.avail} minutes at most, no more.
- Daylight hours: ${c.days}. Favour outdoor places in daylight and covered places after dark.
- Interests: ${c.ints}. Pace: ${c.pace}. Budget: ${c.budget}. ${bagEn}${c.wx ? '\n' + c.wx : ''}${c.guide ? '\n- Places from the Wikivoyage city guide (use them first when they fit the time and tastes): ' + c.guide + '.' : ''}${c.eats ? '\n- Places to eat from the same guide that fit the budget, with the price per person (pick the meals here when one is close to the route, the local classics first): ' + c.eats + '.' : ''}${c.dishes ? '\n- Local dishes to try, work in at least one: ' + c.dishes + '.' : ''}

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
- Intérêts : ${c.ints}. Rythme : ${c.pace}. Budget : ${c.budget}. ${bagFr}${c.wx ? '\n' + c.wx : ''}${c.guide ? '\n- Lieux repérés dans le guide Wikivoyage de la ville (utilise-les en priorité s’ils collent au temps et aux goûts) : ' + c.guide + '.' : ''}${c.eats ? '\n- Adresses du même guide pour manger dans le budget, avec le prix par personne (choisis les repas ici quand l’une est proche du parcours, les classiques d’ici d’abord) : ' + c.eats + '.' : ''}${c.dishes ? '\n- Plats d’ici à goûter, places‑en au moins un : ' + c.dishes + '.' : ''}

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

const WXK: Record<string, Record<string, string>> = {
  fr: { clear: "ciel dégagé", cloud: "nuageux", fog: "brouillard", rain: "pluie probable", snow: "neige", storm: "orages" },
  en: { clear: "clear sky", cloud: "cloudy", fog: "fog", rain: "rain likely", snow: "snow", storm: "storms" },
}
// Builds the weather line from validated numbers only (never from free text sent by the page).
export function wxLine(w: any, lang: string): string {
  if (!w || typeof w !== "object") return ""
  const k = String(w.k || ""), lo = Math.round(+w.lo), hi = Math.round(+w.hi)
  if (!(k in WXK.fr) || !Number.isFinite(lo) || !Number.isFinite(hi) || lo < -60 || hi > 60 || lo > hi) return ""
  const p = w.p == null ? null : Math.round(+w.p)
  const pp = p != null && Number.isFinite(p) && p >= 0 && p <= 100 ? p : null
  if (lang === "en") return `- ${w.typ ? "Usual weather on this date" : "Forecast"}: ${lo} to ${hi} °C, ${WXK.en[k]}${pp != null ? `, ${pp}% chance of rain` : ""}. If rain is likely, favour covered places.`
  return `- Météo ${w.typ ? "habituelle à cette date" : "prévue"} : ${lo} à ${hi} °C, ${WXK.fr[k]}${pp != null ? `, risque de pluie ${pp} %` : ""}. S’il risque de pleuvoir, privilégie les lieux couverts.`
}
