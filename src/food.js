/* ---------- places to eat: price levels, pictures, details ----------
   In the guide each place has l (1 under 15 €, 2 from 15 to 35 €, 3 above), e (what one person pays), t (meal, cafe, snack, bar),
   img (a photo of the place) or dimg + dish (a photo of the food it serves),
   loc (2 = a local classic, 0 = not local cooking, so always last; nothing = plain). d.dishes: two dishes to try in the city. From tools/food. */
const FD = {
  fr: { h: 'Où manger', p: 'Ces adresses suivent ton budget de la journée. Change‑le et tout le plan s’adapte.', lv: ['', p => `jusqu’à ≈ ${p}`, (a, b) => `≈ ${a} à ${b}`, p => `≈ ${p} et plus`], aria: 'Budget de la journée', per: 'par personne', about: (a, b) => a === b ? `≈ ${a}` : `≈ ${a} à ${b}`, dish: n => `Photo d’exemple : ${n}`, spec: 'À goûter',
    k: { breakfast: 'Petit déjeuner', lunch: 'Déjeuner', dinner: 'Dîner', coffee: 'Pause' }, t: { meal: 'Restaurant', cafe: 'Café', snack: 'Sur le pouce', bar: 'Bar' }, other: 'Autres budgets à côté', none: 'Aucune adresse de ce niveau de prix dans le guide. Essaie un autre budget.', hours: 'Horaires', addr: 'Adresse', site: 'Site du restaurant ↗', maps: 'Ouvrir dans Maps ↗', more: n => `Voir ${n} autres adresses`,
    day: (a, b) => `Environ ${a} à ${b} pour les repas et les trajets aéroport. Entrées non comprises.`, dayM: (a, b) => `Environ ${a} à ${b} pour les repas. Trajets et entrées non compris.`, dayR: a => `Environ ${a} pour les trajets aéroport. Entrées et repas non compris.`,
    note3: { low: 'Repas pas chers, plus de marche, moins de visites payantes, et le trajet le moins cher depuis l’aéroport.', mid: 'Repas à prix moyen, visites gratuites et payantes, et transports en commun.', high: 'Meilleurs restaurants, grands musées et monuments, taxis entre les étapes, et le trajet le plus rapide depuis l’aéroport.' }, how: 'Comment LayGo choisit : la cuisine d’ici d’abord, avec des adresses du guide Wikivoyage, proches de ton parcours et dans ton budget.', loc: 'Classique d’ici', try: 'À goûter ici', note: 'Prix par personne pour un repas normal sans alcool, estimés par LayGo à partir du guide. Vérifie les prix et les horaires avant d’y aller.', km: k => k < .15 ? 'en plein centre' : `à ${k < 1 ? Math.round(k * 10) * 100 + ' m' : String(k).replace('.', ',') + ' km'} du centre`, mine: 'Ton itinéraire personnalisé', mineS: 'Il remplace le plan de base.', back: 'Revenir au plan de base', open: 'Modifier mon itinéraire →', free: 'Gratuit', entry: p => `Entrée ${p}` },
  en: { h: 'Where to eat', p: 'These places follow your budget for the day. Change it and the whole plan adapts.', lv: ['', p => `up to ≈ ${p}`, (a, b) => `≈ ${a} to ${b}`, p => `≈ ${p} and up`], aria: 'Budget for the day', per: 'per person', about: (a, b) => a === b ? `≈ ${a}` : `≈ ${a} to ${b}`, dish: n => `Example photo: ${n}`, spec: 'Worth trying',
    k: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', coffee: 'Break' }, t: { meal: 'Restaurant', cafe: 'Café', snack: 'Quick bite', bar: 'Bar' }, other: 'Other budgets nearby', none: 'The guide has no place at this price level. Try another budget.', hours: 'Opening hours', addr: 'Address', site: 'Restaurant website ↗', maps: 'Open in Maps ↗', more: n => `See ${n} more places`,
    day: (a, b) => `About ${a} to ${b} for meals and airport rides. Tickets not counted.`, dayM: (a, b) => `About ${a} to ${b} for meals. Rides and tickets not counted.`, dayR: a => `About ${a} for the airport rides. Tickets and food not counted.`,
    note3: { low: 'Cheap meals, more walking, fewer paid sights, and the cheapest good ride from the airport.', mid: 'Mid-range meals, a mix of free and paid sights, and public transport.', high: 'Nicer restaurants, big museums and sights, taxis between stops, and the fastest ride from the airport.' }, how: 'How LayGo chooses: local cooking first, with places from the Wikivoyage guide, close to your route and in your budget.', loc: 'Local classic', try: 'Taste it here', note: 'Prices per person for a normal meal without alcohol, estimated by LayGo from the guide. Check prices and opening hours before you go.', km: k => k < .15 ? 'right in the centre' : `${k < 1 ? Math.round(k * 10) * 100 + ' m' : k + ' km'} from the centre`, mine: 'Your personal itinerary', mineS: 'It replaces the basic plan.', back: 'Back to the basic plan', open: 'Edit my itinerary →', free: 'Free', entry: p => `Entry ${p}` }
};
/* these prices are always in euros, whatever the flight currency */
/* our own estimates are in euros; shown in pounds, rounded, next to a search in pounds */
const eu = n => { const uk = CUR === 'GBP', v = uk ? n * .845 : n; return new Intl.NumberFormat(LOC(), { style: 'currency', currency: uk ? 'GBP' : 'EUR', maximumFractionDigits: 0 }).format(uk && v > 20 ? Math.round(v / 5) * 5 : v); };
/* a price inside a sentence, "dim sum for €8", in pounds when the trip is in pounds */
const euIn = s => CUR === 'GBP' ? s.replace(/€(\d+(?:\.\d+)?)|(\d+(?:,\d+)?)[\s\u00a0\u202f]€/g, (m, a, b) => eu(+(a || b.replace(',', '.')))) : s;
const FDL = () => FD[lang], FLV = { low: 1, mid: 2, high: 3 }, FSY = ['', '€', '€€', '€€€'], fWant = () => FLV[wp.budget] || 1;
const fLvT = l => { const f = FDL().lv[l]; return l === 2 ? f(eu(15), eu(35)) : f(eu(l === 1 ? 15 : 35)); };
const fEur = x => x.e ? FDL().about(eu(x.e[0]), eu(x.e[1])) : '';
const fSy = l => l ? `<i class="fl l${l}" title="${esc(fLvT(l))}">${FSY[l]}</i>` : '';
const fPrice = x => x.l ? `<span class="fp">${fSy(x.l)}${x.e ? `<b>${esc(fEur(x))}</b> <small>${esc(FDL().per)}</small>` : ''}</span>` : '';
const fSrc = x => x.img || x.dimg || '';
const fPic = x => { const u = fSrc(x); return u ? `<img src="${esc(gim(u))}" data-fb="${esc(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">${!x.img && x.dish ? `<em class="fd-ph">${esc(FDL().dish(x.dish))}</em>` : ''}` : `<span class="fd-no">${GMEAL[x.t === 'cafe' ? 'coffee' : 'lunch']}</span>`; };
const FDAY = [['Monday|Mon', 'lun.'], ['Tuesday|Tues|Tue', 'mar.'], ['Wednesday|Wed', 'mer.'], ['Thursday|Thurs|Thu', 'jeu.'], ['Friday|Fri', 'ven.'], ['Saturday|Sat', 'sam.'], ['Sunday|Sun', 'dim.'], ['daily|every day', 'tous les jours'], ['holidays', 'jours fériés'], ['closed', 'fermé'], ['kitchen', 'cuisine'], ['from', 'dès'], ['and', 'et'], ['to', 'à'], ['noon', 'midi'], ['midnight', 'minuit'], ['late', 'tard']];
const fHours = h => !h ? '' : lang === 'en' ? h : FDAY.reduce((s, [a, b]) => s.replace(new RegExp('\\b(' + a + ')\\b', 'gi'), b), h);
const fMaps = x => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n)}%20${(+x.lat).toFixed(5)}%2C${(+x.lon).toFixed(5)}`;
const fOpen = x => !/closed (temporar|permanent|until)|(temporar|permanent)\w* closed|fermé (temporair|définitiv)/i.test((x.h || '') + ' ' + (x.d || ''));
const fFor = (x, kind) => { const k = x.t || 'meal'; return kind === 'coffee' ? k === 'cafe' || k === 'snack' : kind === 'breakfast' ? k === 'cafe' : k === 'meal'; };
/* the place for a meal: close to where you are, at your price level. low never goes above €€ */
const fCost = (z, want) => { const l = z.x.l || 2, d = l - want, r = fRate(z.x); return z.k + (d === 0 ? 0 : d > 0 ? d * 1.1 + (want === 1 && l === 3 ? 9 : 0) : -d * .5) - r; };
const fRate = x => (gEatGood.test((x.d || '') + ' ' + (x.dish || '')) ? .45 : 0) + (x.img ? .3 : 0) + ((x.d || '').length > 60 ? .15 : 0) - (gEatBad.test((x.n || '') + ' ' + (x.d || '')) ? .8 : 0) + (x.loc === 2 ? .9 : x.loc === 0 ? -3 : 0);
/* in a cheap city "over 35 €" is only fine dining, so there the budget follows local prices: what a normal cheap meal costs, then about 2 and 5 times that.
   0 = not a cheap city, the fixed price levels do the job */
const fMid = x => (x.e[0] + x.e[1]) / 2;
const fBase = d => { const c = (d.eats || []).filter(x => x.l === 1 && x.e && (x.t || 'meal') === 'meal'), h = c.filter(x => x.loc !== 0), p = (h.length < 3 ? c : h).map(fMid).sort((a, b) => a - b), m = p.length < 3 ? 0 : p[p.length >> 1]; return m < 9 ? m : 0; };
const fLocal = (z, want, base) => { const g = Math.log2(fMid(z.x) / (base * [0, .8, 2.2, 5][want])); return z.k * (want === 1 ? 1 : 1.3) + (want === 1 ? Math.max(0, g) : Math.abs(g)) * 3 - fRate(z.x); };
function fPick(d, kind, pos, taken, hub) {
  const want = fWant(), pin = ((wp.eat || {})[hub] || {})[kind], km_ = x => Escale.km({ lat: pos[0], lon: pos[1] }, { lat: x.lat, lon: x.lon });
  const all = (d.eats || []).filter(x => fOpen(x) && fFor(x, kind) && !taken.includes(x)).map(x => ({ x, k: km_(x) })), by = w => (a, b) => fCost(a, w) - fCost(b, w);
  const near = all.filter(z => z.k <= 1.3), far = all.filter(z => z.k <= 2.2), wide = all.filter(z => z.k <= 3), ok = l => want !== 1 || (l.x.l || 2) < 3;
  /* local cooking first: in your budget nearby, then a longer walk, then a cheaper local place, then a short ride, then a local place one step dearer when a meal there stays under about 24 €. Anything else only when the city has nothing local to offer there */
  const home = z => z.x.loc !== 0, lv = z => z.x.l || 2, best = (L_, f) => L_.filter(ok).filter(f).sort(by(want))[0];
  const base = kind === 'lunch' || kind === 'dinner' ? fBase(d) : 0, cheap = base ? all.filter(z => z.k <= 3.5 && z.x.e) : [], fits = cheap.filter(z => (z.x.l || 2) <= Math.max(2, want)), loc = base ? (fits.length ? fits : cheap).sort((a, b) => fLocal(a, want, base) - fLocal(b, want, base))[0] : null;
  const top = all.find(z => z.x.n === pin && z.k <= 5) || loc || best(near, z => home(z) && lv(z) === want) || best(far, z => home(z) && lv(z) === want) || best(far, z => home(z) && lv(z) < want) || best(wide, z => home(z) && lv(z) <= want) || best(far, z => home(z) && lv(z) === 2 && z.x.e && fMid(z.x) <= 24) || best(near, z => lv(z) === want) || best(near, () => true) || best(far, () => true) || null;
  if (!top) return null;
  /* one place for each price level, to compare */
  const alts = [1, 2, 3].map(l => (top.x.l || 2) === l ? top : all.filter(z => z.k <= 2.5 && (z.x.l || 2) === l).sort(by(l))[0]).filter(Boolean);
  return { ...top, alts: alts.map(z => z.x) };
}
const fBud = cls => `<div class="gp-pace gp-bud ${cls || ''}" role="group" aria-label="${esc(FDL().aria)}">${Object.keys(FLV).map(k => `<button type="button" data-gbud="${k}" aria-pressed="${fWant() === FLV[k]}"><b>${FSY[FLV[k]]}</b>${cls ? ` ${esc(fLvT(FLV[k]))}` : ''}</button>`).join('')}</div>`;
/* a meal in the plan */
function fMeal(x, tz, H, mv) {
  const f = FDL(), g = GL[lang], p = x.place, alts = (x.alts || []).filter(a => a !== p);
  return `<li class="gp-s key fdm k-${x.kind}"><span class="gp-t">${t(tz, x.arrive)}</span><div class="gp-hc"><button type="button" class="gp-hi" data-gfood="${esc(p.n)}" aria-label="${esc(p.n)}">${fPic(p)}</button><div class="gp-ht"><span class="fd-k">${GMEAL[x.kind]} ${esc(f.k[x.kind])}</span><b><button type="button" class="fd-n" data-gfood="${esc(p.n)}">${esc(p.n)}</button></b>${fPrice(p)}${p.d ? `<p>${esc(gCap(p.d))}</p>` : ''}<small>${t(tz, x.arrive)}–${t(tz, x.leave)} · ${x.mv ? esc(mv(x.mv, x.mk)) + ' · ' : ''}${esc(g.stay(hm(x.dur)))}</small>${alts.length ? fold('alt-' + x.kind, 'fd-altf', esc(f.other), `<span class="fd-alt">${alts.map(a => `<button type="button" data-geat="${esc(x.kind)}" data-n="${esc(a.n)}">${fSy(a.l || 2)}<b>${esc(a.n)}</b>${a.e ? `<small>${esc(fEur(a))}</small>` : ''}</button>`).join('')}</span>`) : ''}</div></div></li>`;
}
/* what the day costs: the meals in the plan and the airport ride, there and back */
const fDay = (P, it) => {
  const m = P.steps.filter(x => x.type === 'meal' && x.place && x.place.e), o = tmOpts(it), k = it.mode || tmKey(it), v = o && o.list.find(x => x.k === k), r = v ? v.p * 2 : 0, sum = i => eu(r + m.reduce((n, x) => n + x.place.e[i], 0));
  return m.length ? FDL()[r ? 'day' : 'dayM'](sum(0), sum(1)) : r ? FDL().dayR(eu(r)) : '';
};
/* all the places, one price level at a time */
let FALL = false;
function foodHtml(d) {
  const f = FDL(), all = (d.eats || []).filter(x => fOpen(x) && x.l), taste = (d.dishes || []).length ? `<div class="fd-ds"><span class="fd-k">${esc(f.try)}</span><ul>${d.dishes.map(x => `<li><b>${esc(x.n)}</b> ${esc(x.d)}</li>`).join('')}</ul></div>` : '';
  if (all.length < 3) return taste ? `<section class="fd" id="foodSec"><h4>${esc(f.h)}</h4>${taste}</section>` : '';
  const want = fWant(), L_ = all.filter(x => x.l === want).sort((a, b) => ((b.t || 'meal') === 'meal') - ((a.t || 'meal') === 'meal') || (a.km - fRate(a)) - (b.km - fRate(b))).map((x, i, A_) => ({ x, r: A_.findIndex(y => fSrc(y) === fSrc(x)) === i ? 0 : 1 })).sort((a, b) => (a.x.loc === 0) - (b.x.loc === 0) || a.r - b.r).map(z => z.x), n = FALL ? L_.length : 3;
  return `<section class="fd" id="foodSec">${fold('food', 'fd-f', `<h4>${esc(f.h)}</h4><span>${esc(f.p)}</span>`, `${taste}${fBud('big')}
   ${L_.length ? `<div class="fd-g">${L_.slice(0, n).map(x => `<button type="button" class="fd-c" data-gfood="${esc(x.n)}"><span class="fd-im">${fPic(x)}</span><span class="fd-tx"><span class="fd-k">${esc(x.loc === 2 ? f.loc : f.t[x.t || 'meal'])} · ${esc(f.km(x.km))}</span><b>${esc(x.n)}</b>${fPrice(x)}${x.d ? `<span class="fd-d">${esc(gCap(x.d))}</span>` : ''}</span></button>`).join('')}</div>${L_.length > n ? `<button type="button" class="more fd-m" data-gmore>${esc(f.more(L_.length - n))}</button>` : ''}` : `<p class="gd-note">${esc(f.none)}</p>`}
   <p class="fd-note">${esc(f.how)} ${esc(f.note)}</p>`)}</section>`;
}
function popFood(n) {
  const d = GM && GD[gKey(A(GM.it.hub).c)], x = d && (d.eats || []).find(y => y.n === n), f = FDL(); if (!x) return; const u = fSrc(x), L2 = gimL(u);
  pop(x.n, `${u ? `<span class="pop-fi"><img class="pop-im" src="${esc(L2)}" data-fb="${esc(gim(u))}" alt="" referrerpolicy="no-referrer">${!x.img && x.dish ? `<em class="fd-ph">${esc(f.dish(x.dish))}</em>` : ''}</span>` : ''}<p class="pop-k">${esc(f.t[x.t || 'meal'])}${x.loc === 2 ? ' · ' + esc(f.loc) : ''} · ${esc(f.km(x.km))}</p>${fPrice(x)}${x.d ? `<p class="pop-p">${esc(gCap(x.d))}</p>` : ''}<dl class="fd-dl">${x.dish ? `<dt>${esc(f.spec)}</dt><dd>${esc(x.dish)}</dd>` : ''}${x.h ? `<dt>${esc(f.hours)}</dt><dd>${esc(fHours(x.h))}</dd>` : ''}${x.a ? `<dt>${esc(f.addr)}</dt><dd>${esc(x.a)}</dd>` : ''}</dl><p class="fd-ln"><a class="pop-a" href="${esc(fMaps(x))}" target="_blank" rel="noopener noreferrer">${esc(f.maps)}</a>${x.u ? `<a class="pop-a" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${esc(f.site)}</a>` : ''}</p><p class="fd-note">${esc(f.note)}</p>`, 'pic');
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-gbud],[data-gfood],[data-geat],[data-gmore]'); if (!b) return;
  if (b.dataset.gfood) { popFood(b.dataset.gfood); return; }
  if ('gmore' in b.dataset) { FALL = true; gRe(); return; }
  const inSec = !!b.closest('#foodSec'), y0 = b.getBoundingClientRect().top;
  if (b.dataset.gbud) { wp.budget = b.dataset.gbud; wp.eat = {}; FALL = false; }
  else { const h = A(GM.it.hub).c; wp.eat = wp.eat || {}; wp.eat[h] = { ...(wp.eat[h] || {}), [b.dataset.geat]: b.dataset.n }; }
  saveW();
  /* another budget can mean another airport ride, and so other times in town */
  if (b.dataset.gbud && view === 'walk') renderWalk(); else if (b.dataset.gbud && DETC && document.querySelector('.mpanel') && tmKey(DETC.it) !== DETC.it.mode) detRe(); else gRe();
  const p = document.querySelector('.mpanel');
  /* the plan above may have changed height: keep the buttons where they were */
  const n = b.dataset.gbud ? document.querySelector(`${inSec ? '#foodSec' : '.gp-bar'} [data-gbud="${b.dataset.gbud}"]`) : null; if (n) { (p || window).scrollBy({ top: n.getBoundingClientRect().top - y0, behavior: 'instant' }); n.focus({ preventScroll: true }); }
});

/* ---------- the itinerary written by the AI, with pictures: it takes the place of the basic plan ---------- */
const aiPlan = it => { const k = `|${it.hub}|${it.legs[0].dep}|${it.legs[1].dep}`; const f = Object.keys(plans).find(x => x.endsWith(k)); return f ? { key: f, plan: plans[f] } : null; };
const aiN = s => norm(String(s || '')).replace(/[^a-z0-9]+/g, ' ').trim();
/* a step of the AI plan found again in the guide: same name, or the same spot on the map */
function aiFind(e, d) {
  if (!d || d === 'err') return null; const n = aiN(e.nom), L_ = (e.repas ? d.eats : d.sights) || [];
  const same = s => [s.n, s.o].filter(Boolean).some(v => { const m = aiN(v.replace(/\(.*?\)/g, '')), q = (v.match(/\((.*?)\)/) || [])[1]; return (m.length > 4 && (n.includes(m) || m.includes(n))) || (q && aiN(q).length > 4 && n.includes(aiN(q))); });
  return L_.find(same) || (!e.repas && e.lat != null ? (d.sights || []).find(s => s.img && s.lat != null && Escale.km({ lat: s.lat, lon: s.lon }, { lat: e.lat, lon: e.lon }) < .09) : null) || null;
}
const AIW = {};
/* the other pictures come from Wikipedia, by the article title the AI gave */
async function aiPics(plan, d) {
  const need = [...new Set(plan.etapes.filter(e => e.wiki && !(aiFind(e, d) && fSrc(aiFind(e, d))) && AIW[e.wiki] === undefined).map(e => e.wiki))].slice(0, 12); if (!need.length) return false;
  need.forEach(w => { AIW[w] = null; });
  try {
    const q = await wq({ action: 'query', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '480', redirects: '1', titles: need.join('|') }); if (!q || !q.query) return false;
    const hop = {}; [...(q.query.normalized || []), ...(q.query.redirects || [])].forEach(n => { hop[n.from] = n.to; });
    const im = {}; (q.query.pages || []).forEach(p => { if (p.thumbnail && !/\.svg/i.test(p.thumbnail.source)) im[p.title] = p.thumbnail.source; });
    need.forEach(w => { let x = hop[w] || w; x = hop[x] || x; AIW[w] = im[x] || null; }); return true;
  } catch (e) { return false; }
}
const aiPic = (e, d) => { const s = aiFind(e, d), u = (s && fSrc(s)) || AIW[e.wiki] || ''; return u; };
function aiSteps(it, plan, cur_ = -1) {
  const H = A(it.hub), tz = H.tz, Ly = layout(plan, it), d = GD[gKey(H.c)], ok = d && !(d instanceof Promise) ? d : null, ret = plan.retour || {};
  return `<ol class="gp-l ai-l">
   <li class="gp-s edge"><span class="gp-t">${t(tz, it.s0)}</span><span class="gp-im">🏁</span><div><b>${L.startPt}${esc(plan.depart || L.center)}</b>${plan.budget_estime ? `<small>${esc(L.budEst.replace(/^[\s·.]+/, ''))}${esc(plan.budget_estime)}</small>` : ''}</div></li>
   ${Ly.out.map((s, i) => { const e = s.e, u = aiPic(e, ok), food = e.repas, g0 = food && u ? aiFind(e, ok) : null, ex = food && u && !(g0 && g0.img) ? ((g0 && g0.dish) || e.wiki) : '', lv = food && e.prix ? (e.prix[1] + e.prix[0]) / 2 <= 15 ? 1 : (e.prix[1] + e.prix[0]) / 2 <= 35 ? 2 : 3 : 0;
     return `<li class="gp-s key ai${i === cur_ ? ' cur' : ''}${food ? ' fdm' : ''}"><span class="gp-t">${t(tz, s.a)}</span><div class="gp-hc"><span class="gp-hi">${u ? `<img src="${esc(gim(u))}" data-fb="${esc(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">${ex ? `<em class="fd-ph">${esc(FDL().dish(ex))}</em>` : ''}` : food ? `<span class="fd-no">${GMEAL.lunch}</span>` : gIco('pin')}</span><div class="gp-ht">${e.type ? `<span class="fd-k">${food ? '🍽️ ' : ''}${esc(e.type)}</span>` : ''}<b>${esc(e.nom)}${!s.lit && !e.interieur ? ` <span class="dark">${L.dark}</span>` : ''}</b>${lv ? `<span class="fp">${fSy(lv)}<b>${esc(FDL().about(eu(e.prix[0]), eu(e.prix[1])))}</b> <small>${esc(FDL().per)}</small></span>` : !food && e.prix ? `<span class="fp"><i class="fl l1">${esc(e.prix[1] ? FDL().entry(FDL().about(eu(e.prix[0] || e.prix[1]), eu(e.prix[1]))) : FDL().free)}</i></span>` : ''}${e.pourquoi ? `<p>${esc(e.pourquoi)}</p>` : ''}${e.conseil ? `<p class="ai-tip">💡 ${esc(e.conseil)}</p>` : ''}<small>${t(tz, s.a)}–${t(tz, s.b)} · ${s.mv ? `${s.mv} min ${esc((e.trajet_avant || {}).mode || L.onFoot)} · ` : ''}${esc(GL[lang].stay(hm((s.b - s.a) / 60000)))}${e.lat != null ? ` · <a href="${esc(fMaps({ n: e.nom, lat: e.lat, lon: e.lon }))}" target="_blank" rel="noopener noreferrer">Maps ↗</a>` : ''}</small></div></div></li>`; }).join('')}
   ${Ly.free > 15 ? `<li class="gp-s edge"><span class="gp-t"></span><span class="gp-im">🌿</span><div><b>${L.free(hm(Ly.free - 10))}</b></div></li>` : ''}
   <li class="gp-s edge"><span class="gp-t">${t(tz, it.s1)}</span><span class="gp-im">✈️</span><div><b>${L.headAir}</b><small>${esc(nb(L.retLine(ret.mode || L.transport, ret.depuis, hm(it.tr), t(tz, it.legs[1].dep))))}</small></div></li></ol>
   ${Ly.cut.length ? `<p class="note">${esc(L.cut(Ly.cut.join(', ')))}</p>` : ''}`;
}
/* in the city window */
const aiCard = (it, a, id) => `<div class="gp ai-gp"><div class="gp-h"><div><b>✨ ${esc(a.plan.titre || FDL().mine)}</b><span>${esc(FDL().mine)}. ${esc(FDL().mineS)}</span></div><div class="gp-a"><button type="button" class="gp-map" data-aidrop="${esc(a.key)}">${esc(FDL().back)}</button>${id != null ? `<button type="button" class="gp-ai" data-gplan="${id}">${esc(FDL().open)}</button>` : ''}</div></div>${aiSteps(it, a.plan)}<p class="note">${L.aiNote}</p></div>`;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-aidrop]'); if (!b) return; delete plans[b.dataset.aidrop]; if (view === 'walk' && walk) { walk.plan = null; walk.sim = 0; renderWalk(); } else gRe(); });
