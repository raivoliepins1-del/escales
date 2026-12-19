/* ---------- fair comparisons: what the fare includes, how results are ranked, where entry rules come from ----------
   Baggage comes from Kiwi.com with each fare ({ personalItem, cabinBag, checkedBag }). Inserted into app.js scope by build.py */
const FRT = {
  fr: { bag: { all: '🧳 Cabine et soute incluses', hold: '🧳 Valise en soute incluse', cabin: '🎒 Bagage cabine, sans soute', small: '🎒 Petit sac seulement', none: 'Bagages : à vérifier' },
    time: h => `${h} de trajet en plus`, noHold: k => `sans valise en soute, ${k === 'fast' ? 'le plus rapide' : 'le direct'} en inclut une`, noHoldS: k => `${k === 'fast' ? 'le plus rapide' : 'le direct'} inclut une valise en soute`, noHold2: 'sans valise en soute', noHold1: 'une seule réservation inclut une valise en soute, pas ces deux billets',
    sort: { price: 'Moins cher', best: 'Meilleure escale' }, sortA: 'Trier les escales', sub: { price: 'Du moins cher au plus cher.', best: 'De la meilleure escale à la moins bonne.' },
    rankH: 'Comment on classe les résultats', rank: ['<b>Moins cher</b> (choix de départ) : du prix le plus bas au plus haut, une ligne par ville.', '<b>Meilleure escale</b> : plus d’heures de jour en ville, une arrivée en ville après 7 h, assez de temps sur place, moins de trajet en plus, une valise en soute incluse, et tes goûts si tu en as choisi. À égalité, le moins cher passe devant.', 'Les vols et les prix viennent de Kiwi.com seulement, pas de tout le marché : un autre site peut avoir mieux. Les prix sont pour un adulte.', 'LayGo peut toucher une commission si tu réserves chez un partenaire. Elle ne change jamais l’ordre des résultats.'],
    eu: x => `Pour un passeport UE : ${x}`, iata: 'Autre passeport ? Vérifie tes règles sur le site de l’IATA ↗' },
  en: { bag: { all: '🧳 Cabin and checked bag included', hold: '🧳 Checked bag included', cabin: '🎒 Cabin bag, no checked bag', small: '🎒 Small bag only', none: 'Bags: check before you book' },
    time: h => `${h} longer journey`, noHold: k => `no checked bag, the ${k === 'fast' ? 'fastest trip' : 'direct flight'} includes one`, noHoldS: k => `the ${k === 'fast' ? 'fastest trip' : 'direct flight'} includes a checked bag`, noHold2: 'no checked bag', noHold1: 'one booking includes a checked bag, these two tickets don’t',
    sort: { price: 'Cheapest', best: 'Best layover' }, sortA: 'Sort the layovers', sub: { price: 'Cheapest first.', best: 'Best layover first.' },
    rankH: 'How results are ranked', rank: ['<b>Cheapest</b> (the starting choice): lowest price first, one line per city.', '<b>Best layover</b>: more daylight hours in town, reaching town after 07:00, enough time there, less extra travel time, a checked bag included, and your tastes if you picked any. When two are equal, the cheaper one comes first.', 'Flights and prices come from Kiwi.com only, not the whole market: another site may have something better. Prices are for one adult.', 'LayGo may earn a commission if you book with a partner. It never changes the order of the results.'],
    eu: x => `With an EU passport: ${x}`, iata: 'Another passport? Check your rules on IATA’s site ↗' }
};
const FRX = () => FRT[lang];
const bagK = b => !b ? 'none' : b.checkedBag ? (b.cabinBag ? 'all' : 'hold') : b.cabinBag ? 'cabin' : b.personalItem ? 'small' : 'none';
const bagSay = b => FRX().bag[bagK(b)];
/* true when the fare x has no checked bag and the one it is compared with does: the two prices are not for the same thing */
const bagGap = (x, ref) => !!(x && ref && ref.bag && ref.bag.checkedBag && x.bag && !x.bag.checkedBag);
/* what goes next to a price difference: the extra travel time, and the missing bag */
const fairSay = (x, ref, short) => [ref && ref.dur && x.dur - ref.dur > 15 ? FRX().time(nb(hm(x.dur - ref.dur))) : '', bagGap(x, ref) ? (short ? FRX().noHoldS : FRX().noHold)(ref.k) : ''].filter(Boolean);
const fairHtml = (x, ref) => fairSay(x, ref, true).map((s, i, l) => `<small class="rw-nb${i === l.length - 1 && bagGap(x, ref) ? ' gap' : ''}">${esc(s)}</small>`).join('');
/* order in one tap; tastes and how the ranking works open on demand */
const refHtml = () => `<div class="rf">${sortHtml()}${fold('rf', 'rff', `${esc(L.fRef)}${liked().length ? `<em>${esc(liked().map(k => L.ints[k]).join(', '))}</em>` : ''}`, `<div class="rff-b"><div class="lkph"></div>${rankHtml()}</div>`)}</div>`;
const cheapest = l => l && l.length ? l.slice().sort((a, b) => a.price - b.price)[0] : null;

/* "best layover": the criteria written in FRT.rank, nothing else */
const lscore = it => {
  const x = it.explore / 60, d = Math.min(x, (it.day || 0) / 60), h = +t(A(it.hub).tz, it.s0).slice(0, 2), b = it.bag || (it.trip && it.trip.bag);
  return 10 * Math.min(d, 8) + 4 * Math.min(Math.max(x - d, 0), 4) - (h < 7 || h >= 21 ? 25 : 0) - (it.overnight ? 15 : 0) - 1.5 * Math.max(0, it.extra || 0) / 60 + (b && b.checkedBag ? 6 : 0) + likeB(it.hub);
};
const sort0 = () => S.sort === 'best' ? 'best' : 'price';
const sortHtml = () => `<div class="seg srt" role="group" aria-label="${esc(FRX().sortA)}">${['price', 'best'].map(k => `<button type="button" data-sort="${k}" aria-pressed="${sort0() === k}">${esc(FRX().sort[k])}</button>`).join('')}</div>`;
const rankHtml = () => `<details class="rank"><summary>${esc(FRX().rankH)}</summary><ul>${FRX().rank.map(x => `<li>${x}</li>`).join('')}</ul></details>`;
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sort]'); if (!b || b.dataset.sort === sort0()) return;
  save({ sort: b.dataset.sort }); Object.values(trips).forEach(r => { r.st.sort = b.dataset.sort; });
  animNext = true; render(); const n = document.querySelector(`[data-sort="${b.dataset.sort}"]`); if (n) n.focus({ preventScroll: true });
});
/* entry rules are kept for EU passports only: say so every time, and send everybody else to IATA */
const IATA = 'https://www.iata.org/en/travel-centre/';
const iataLink = () => `<a class="pt-l" href="${IATA}" target="_blank" rel="noopener noreferrer">${esc(FRX().iata)}</a>`;
const ptTag = () => `<small class="pt-t">(${esc(PTT[lang].tag)})</small>`;
