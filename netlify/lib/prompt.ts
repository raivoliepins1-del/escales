// Same prompt the page shows in its footer (kept in sync with app.js promptFor).
const JSONFMT = '{"titre":"…","depart":"…","budget_estime":"…","etapes":[{"nom":"…","type":"…","duree":45,"trajet_avant":{"minutes":10,"mode":"…"},"pourquoi":"…","conseil":"…","interieur":false}],"retour":{"depuis":"…","mode":"…"}}';
export function promptFor(c: any, lang: string) {
  const bagFr = c.bag === null ? '{bagage : oui ou non}' : c.bag ? 'Il porte un bagage cabine : évite les lieux qui refusent les bagages ou propose une consigne au départ.' : 'Il voyage sans bagage.';
  const bagEn = c.bag === null ? '{luggage: yes or no}' : c.bag ? 'They carry hand luggage: avoid places that refuse bags, or suggest left luggage at the start.' : 'They travel without luggage.';
  if (lang === 'en') return `You are the guide of Escale, an app that turns long flight connections into city visits. Suggest a route on foot and by public transport through central ${c.city} for a traveller on a layover.

Context:
- Date: ${c.date}. They reach the centre at ${c.s0} (local time) coming from airport ${c.code}, and must leave the centre by ${c.s1} at the latest.
- Time available for the stops and the moves between them: ${c.avail} minutes at most, no more.
- Daylight hours: ${c.days}. Favour outdoor places in daylight and covered places after dark.
- Interests: ${c.ints}. Pace: ${c.pace}. Budget: ${c.budget}. ${bagEn}

Rules:
- Only real, well known places, easy to reach from where the airport transport arrives. Invent nothing. Take usual opening days and hours for that day and season into account.
- The total of durations and moves must not exceed ${c.avail} minutes. Finish near where transport to the airport leaves.
- Include at least one stop to eat or drink something typical.
- 3 to 7 stops. Short sentences in English, friendly tone.

Reply only with this JSON, no text around it (keep the keys exactly as written):
${JSONFMT}`;
  return `Tu es le guide d’Escale, une application qui transforme les longues correspondances en visites de ville. Propose un parcours à pied et en transports dans le centre de ${c.city} pour un voyageur en escale.

Contexte :
- Date : ${c.date}. Il arrive dans le centre à ${c.s0} (heure locale) en venant de l’aéroport ${c.code}, et doit quitter le centre à ${c.s1} au plus tard.
- Temps disponible pour les étapes et les trajets entre elles : ${c.avail} minutes au maximum, pas plus.
- Heures de jour : ${c.days}. Privilégie le plein air de jour et les lieux couverts à la nuit tombée.
- Intérêts : ${c.ints}. Rythme : ${c.pace}. Budget : ${c.budget}. ${bagFr}

Règles :
- Uniquement des lieux réels et connus, faciles d’accès depuis l’arrivée des transports de l’aéroport. N’invente rien. Tiens compte des jours et horaires d’ouverture habituels pour ce jour et cette saison.
- La somme des durées et des trajets ne dépasse pas ${c.avail} minutes. Termine près du point de départ des transports vers l’aéroport.
- Inclus au moins une étape pour manger ou boire quelque chose de typique.
- 3 à 7 étapes. Phrases courtes en français, tutoiement.

Réponds uniquement avec ce JSON, sans texte autour (garde les clés exactement) :
${JSONFMT}`;
}
