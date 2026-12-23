/* ---------- the chat assistant ----------
   A button in the corner opens it. Claude writes the answers on the server (/api/chat), and its tools run here,
   on the page's own search, engine and day plan, so the chat and the page always show the same trips and prices. */
const CHT = {
  fr: { open: 'Une question ?', openA: 'Ouvrir l’assistant LayGo', title: 'Assistant LayGo', sub: 'IA · vols réels', close: 'Fermer l’assistant', fresh: 'Nouvelle discussion', ph: 'Où vas-tu, et quand ?', send: 'Envoyer', stop: 'Arrêter',
    hi: 'Salut ! Dis‑moi où tu vas et quand, je cherche les meilleures escales et je prépare ta visite.', hi2: 'Je suis une IA : je peux me tromper, vérifie les infos importantes.',
    s0: ['C’est quoi une escale LayGo ?', 'Paris → Tokyo, le moins cher', 'J’ai déjà une longue escale'], s1: ['Laquelle choisir ?', 'La moins chère de jour', 'Avec deux villes ?'], s2: c => [`Que faire ${aV(c)} ?`, 'Fais‑moi un programme tranquille', 'Ça vaut le coup ?'],
    think: 'Je réfléchis…', write: 'Je t’écris…', tools: { search_layovers: i => `Je cherche les vols ${i}…`, two_layovers: () => 'Je regarde les trajets à deux escales…', city_guide: i => `J’ouvre le guide : ${i}…`, make_plan: () => 'Je prépare ton programme…' },
    town: h => `${h} en ville`, dep: d => `départ ${d}`, plan: c => `Ton programme ${aV(c)}`, go: 'Voir l’escale', goP: 'Ouvrir le programme', leave: 'Retour vers l’aéroport', two: 'les deux villes', night: 'nuit sur place',
    err: 'Je n’ai pas pu répondre. Réessaie dans un instant.', day: 'Tu as atteint la limite de messages pour aujourd’hui. Reviens demain !', busy: 'Beaucoup de demandes en ce moment. Réessaie dans une minute.', long: 'Cette discussion est devenue longue. Commence‑en une nouvelle pour continuer.', no: 'Je ne peux pas t’aider sur ce sujet. Parlons plutôt de ton escale !', retry: 'Réessayer', you: 'Toi', gone: 'Je relance la recherche pour ce trajet…' },
  en: { open: 'Ask us', openA: 'Open the LayGo assistant', title: 'LayGo assistant', sub: 'AI · real flights', close: 'Close the assistant', fresh: 'New chat', ph: 'Where are you going, and when?', send: 'Send', stop: 'Stop',
    hi: 'Hi! Tell me where you’re going and when. I’ll find the best layovers and plan your visit.', hi2: 'I’m an AI and can make mistakes, so check anything important.',
    s0: ['What is a LayGo layover?', 'London → Bangkok, the cheapest', 'I already have a long layover'], s1: ['Which one should I pick?', 'The cheapest in daytime', 'What about two cities?'], s2: c => [`What can I do in ${c}?`, 'Make me a relaxed plan', 'Is it worth it?'],
    think: 'Thinking…', write: 'Writing…', tools: { search_layovers: i => `Searching flights ${i}…`, two_layovers: () => 'Looking at trips with two layovers…', city_guide: i => `Opening the guide: ${i}…`, make_plan: () => 'Building your plan…' },
    town: h => `${h} in town`, dep: d => `leaves ${d}`, plan: c => `Your plan in ${c}`, go: 'See this layover', goP: 'Open the plan', leave: 'Head back to the airport', two: 'both cities', night: 'night in the city',
    err: 'I couldn’t answer. Please try again in a moment.', day: 'You have reached today’s message limit. Come back tomorrow!', busy: 'Lots of questions right now. Please try again in a minute.', long: 'This chat has become long. Start a new one to continue.', no: 'I can’t help with that one. Let’s talk about your layover instead!', retry: 'Try again', you: 'You', gone: 'Searching this trip again…' }
};
const CX = () => CHT[lang];
const CH = { msgs: [], log: [], on: false, busy: false, ctl: null, ids: {}, n: 0, key: new Map(), fails: 0 };

/* trips the chat has seen get a short id that stays valid, even after another search */
function chId(it, r, k) {
  const raw = it.stays ? it : rawIt(it); if (CH.key.has(raw)) return CH.key.get(raw);
  const id = 'T' + (++CH.n); CH.key.set(raw, id);
  CH.ids[id] = { it: raw, r, k, o: trips.out.O.c, d: trips.out.D.c, ds: trips.out.ds, rs: trips.ret ? trips.ret.ds : '' }; return id;
}
const chItem = id => { const x = CH.ids[id]; return x ? (x.it.stays ? x.it.stays.slice().sort((a, b) => b.explore - a.explore)[0] : x.it) : null; };
const chTime = (a, ms) => `${Escale.localDate(a.tz, ms)} ${t(a.tz, ms)}`;
function chStay(it) {
  const H = A(it.hub), w = withMode(it) || it;
  return { city: H.cityEN, code: H.c, free_hours_in_city: +(w.explore / 60).toFixed(1), in_city_from: chTime(H, w.s0), leave_city_by: chTime(H, w.s1), daylight_hours: +(w.day / 60).toFixed(1), night_in_city: !!w.overnight,
    entry: entryText(it, H, $('#pass').value), ...(stopText(it, H) ? { stopover_offer: stopText(it, H) } : {}) };
}
function chTrip(it, r, k) {
  const O = it.O || r.O, D = it.D || r.D, L0 = it.legs[0], L1 = it.legs[it.legs.length - 1];
  return { id: chId(it, r, k), price: it.price, ...chStay(it), departs: chTime(O, L0.dep), arrives: chTime(D, L1.arr), total_hours: +(it.dur / 60).toFixed(1), airlines: alNames(it), ...(ticket(it).k === 'mix' ? { tickets: 'two different airlines, check bags and the guarantee' } : {}) };
}
const chWait = (f, ms) => new Promise(ok => { const t0 = Date.now(), go = () => f() ? ok(true) : Date.now() - t0 > ms ? ok(false) : setTimeout(go, 120); go(); });
const chDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && v >= today() && Date.parse(v) < Date.now() + 354 * 864e5;
const chFail = m => { throw new Error(m); };
const chCheap = (l, f) => { const s = new Set(); return l.filter(f).sort((a, b) => a.price - b.price).filter(i => !s.has(i.hub) && s.add(i.hub)); };
function chSum(r, k) {
  const min = $('#min').value * 60, day = chCheap(r.items, i => i.explore >= min && !i.overnight), nt = chCheap(r.items, i => i.explore >= min && i.overnight), d = r.direct.slice().sort((a, b) => a.price - b.price)[0];
  return { from: r.O.cityEN, to: r.D.cityEN, date: r.ds, currency: r.cur || 'EUR', trips: day.slice(0, 9).map(i => chTrip(i, r, k)), trips_with_a_night: nt.slice(0, day.length < 4 ? 5 : 2).map(i => chTrip(i, r, k)),
    cheapest_direct: d ? { price: d.price, hours: +(d.dur / 60).toFixed(1), airline: alNames(d) } : null };
}
const chTaste = v => { if (Array.isArray(v)) { wp.ints = [...wp.ints.filter(k => !LKK.includes(k)), ...LKK.filter(k => v.includes(k))]; saveW(); renderLikes(); } };
const CHX = {
  async search_layovers(i) {
    const o = String(i.from || '').toUpperCase(), d = String(i.to || '').toUpperCase(), v = String(i.via || '').toUpperCase();
    if (!A(o)) chFail(`LayGo does not cover the airport ${o}. Use a code from the city list.`); if (!A(d)) chFail(`LayGo does not cover the airport ${d}. Use a code from the city list.`);
    if (o === d) chFail('Departure and destination are the same.');
    if (v && (v === o || v === d)) chFail('The layover city cannot be the departure or the destination. Search again without via.');
    if (!chDay(i.date)) chFail(`The date must be between ${today()} and a year from now.`);
    if (i.return_date && (!chDay(i.return_date) || i.return_date < i.date)) chFail('The return date must be after the departure date.');
    if (document.querySelector('.modal')) closeDetNow();
    if (isSub()) { location.hash = lang; route(); }
    view = 'list'; $('#from').value = label(A(o)); $('#to').value = label(A(d)); $('#date').value = i.date; $('#ret').value = i.return_date || ''; $('#via').value = A(v) ? v : '';
    $('#min').value = Math.min(10, Math.max(3, +i.min_hours || 3)); syncMin(); try { syncDates(); } catch (e) { }
    night = false; document.querySelectorAll('#nightSeg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.night === '0')); cur = 'out';
    if (liveOK() && src !== 'live') { src = 'live'; syncSrc(); }
    const old = trips.out; run(); await chWait(() => !busy, 60000);
    if (!trips.out || trips.out === old || trips.out.O.c !== o || trips.out.D.c !== d) chFail('The flight search is not answering right now. Suggest trying again in a moment.');
    if (trips.out.items.length && !trips.out.items.some(x => x.explore >= $('#min').value * 60 && !x.overnight) && trips.out.items.some(x => x.overnight)) { night = true; document.querySelectorAll('#nightSeg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.night === '1')); render(); }
    return { outbound: chSum(trips.out, 'out'), ...(trips.ret ? { return: chSum(trips.ret, 'ret'), note: 'Outbound and return are separate one way prices.' } : {}) };
  },
  async two_layovers(i) {
    const k = i.direction === 'return' ? 'ret' : 'out', r = trips[k]; if (!r) chFail('Search a trip first with search_layovers.');
    if (!r.two) twLoad(r);
    if (!r.two) chFail('Two layovers need a live search. Use search_layovers first.');
    if (r.two.st === 'err') twLoad(r);
    await chWait(() => r.two.st !== 'load', 60000);
    if (r.two.st === 'load' || r.two.st === 'err') chFail('The search with two layovers is not answering right now.');
    const L2 = r.two.st === 'ok' ? twFit(r.two.r) : [], s = new Set();
    return { from: r.O.cityEN, to: r.D.cityEN, date: r.ds, cheapest_with_one_layover: twOne(r), trips: L2.slice().sort((a, b) => a.price - b.price).filter(x => { const q = twKey(x); return !s.has(q) && s.add(q); }).slice(0, 6).map(x => ({ id: chId(x, r, k), price: x.price, total_hours: +(x.dur / 60).toFixed(1), airlines: alNames(x), separate_tickets: !!x.sep, cities: x.stays.map(chStay) })) };
  },
  async city_guide(i) {
    const H = A(String(i.city || '').toUpperCase()); if (!H) chFail('Unknown city code. Use a code from the city list.');
    const d = await guideLoad(H.c); if (!d || d === 'err') chFail(`No guide is available for ${H.cityEN} right now.`);
    const cut = (s, n) => String(s || '').slice(0, n), C = GCC[H.cc];
    return { city: H.cityEN, local_dishes: (d.dishes || []).map(x => `${x.n}: ${x.d}`), sights: d.sights.slice(0, 12).map(s => ({ name: s.n, about: cut(s.d, 180), km_from_centre: s.km })), eat: (d.eats || []).filter(s => !s.l || s.l <= Math.max(2, fWant())).sort((a, b) => (a.loc === 0) - (b.loc === 0) || Math.abs((a.l || 2) - fWant()) - Math.abs((b.l || 2) - fWant()) || (b.loc === 2) - (a.loc === 2)).slice(0, 10).map(s => ({ name: s.n, about: cut(s.d, 140), ...(s.dish ? { dish: s.dish } : {}), ...(s.loc === 2 ? { local_classic: true } : s.loc === 0 ? { not_local_cooking: true } : {}), ...(s.e ? { euros_per_person: s.e.join(' to ') } : {}) })),
      tips: Object.fromEntries(Object.entries(d.tips || {}).map(([k, v]) => [k, cut(gFresh(v), 350)]).filter(x => x[1])), ...(C ? { pay_in: C.en, emergency: C.sos.join(' / ') } : {}), source: 'Wikivoyage' };
  },
  async make_plan(i) {
    const it0 = chItem(i.trip); if (!it0) chFail('Unknown trip ID. Use an ID from a search result.');
    const H = A(it0.hub), d = await guideLoad(H.c); if (!d || d === 'err' || !d.sights.length) chFail(`No plan can be made for ${H.cityEN} right now, because its guide is not available.`);
    if (GPACE[i.pace]) wp.pace = i.pace; if (FLV[i.budget] && i.budget !== wp.budget) { wp.budget = i.budget; wp.eat = {}; } chTaste(i.tastes); wp.skip = wp.skip || {};
    wp.pin = wp.pin || {};
    if (i.restore) { delete wp.skip[H.c]; delete wp.pin[H.c]; }
    const N = v => norm(v), hits = l => Array.isArray(l) ? d.sights.map(s => s.n).filter(n => l.some(v => N(v) === N(n))) : [], add = hits(i.add), off = hits(i.remove), miss = (Array.isArray(i.add) ? i.add : []).filter(v => !add.some(n => N(n) === N(v)));
    wp.skip[H.c] = [...new Set([...(wp.skip[H.c] || []), ...off])].filter(n => !add.includes(n)); if (!wp.skip[H.c].length) delete wp.skip[H.c];
    wp.pin[H.c] = [...new Set([...(wp.pin[H.c] || []), ...add])].filter(n => !off.includes(n)); if (!wp.pin[H.c].length) delete wp.pin[H.c];
    saveW(); if (DETC && document.querySelector('.mpanel') && tmKey(DETC.it) !== DETC.it.mode) detRe(); else gRe();
    const it = withMode(it0), P = gPlan(d, it, H), tm = ms => t(H.tz, ms);
    if (!P.steps.length) chFail('There is too little time in the city for a plan.');
    return { trip: i.trip, city: H.cityEN, date: Escale.localDate(H.tz, it.s0), pace: wp.pace, budget: wp.budget, tastes: liked(), start_in_centre: tm(it.s0), leave_centre_by: tm(it.s1), next_flight: tm(it.legs[1].dep),
      stops: P.steps.map(x => x.type === 'meal' ? { at: tm(x.arrive), until: tm(x.leave), what: x.kind, ...(x.place ? { place: x.place.n } : {}) } : { at: tm(x.arrive), until: tm(x.leave), sight: x.s.n, about: String(x.s.d || '').slice(0, 120) }),
      other_sights: d.sights.filter(s => !P.steps.some(x => x.s === s)).slice(0, 8).map(s => s.n), ...(miss.length ? { not_in_the_guide: miss } : {}), ...(gPinL(H.c).some(n => !P.steps.some(x => x.type === 'sight' && x.s.n === n)) ? { did_not_fit: gPinL(H.c).filter(n => !P.steps.some(x => x.type === 'sight' && x.s.n === n)) } : {}), note: 'This plan is now the one shown on the page.' };
  }
};

/* what the visitor sees right now, sent with each message */
function chPage() {
  const p = { today: today(), weekday: new Date().toLocaleDateString('en-GB', { weekday: 'long' }), site_language: lang, tastes: liked(), pace: wp.pace, budget: wp.budget, passport: $('#pass').value === 'other' ? 'not EU' : S.passSet ? 'EU' : 'unknown' };
  if (trips.out && !busy) { const r = trips.out; p.search_on_page = { from: r.O.c, to: r.D.c, date: r.ds, ...(trips.ret ? { return: trips.ret.ds } : {}), min_hours: +$('#min').value, ...(r.live ? {} : { demo: 'example data, not real prices: search again to get real ones' }) };
    const it = state && state.det != null ? last.items[state.det] : null;
    if (it) p.open_layover = it.trip ? { id: chId(it.trip, last, cur), price: it.price, separate_tickets: !!it.trip.sep, cities: it.trip.stays.map(chStay) } : chTrip(it, last, cur);
    else if (r.live) p.cheapest_on_screen = chSum(trips[cur], cur).trips.slice(0, 6).map(x => ({ id: x.id, city: x.city, price: x.price, free_hours_in_city: x.free_hours_in_city, in_city_from: x.in_city_from })); }
  return `<page>${JSON.stringify(p)}</page>`;
}

/* ---------- the window ---------- */
const chB = document.createElement('button'), chP = document.createElement('section');
chB.type = 'button'; chB.id = 'chB'; chB.hidden = true; chB.setAttribute('aria-expanded', 'false'); chB.setAttribute('aria-controls', 'chP');
chP.id = 'chP'; chP.hidden = true; chP.setAttribute('role', 'dialog');
const chX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', chNew = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>';
const chUp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', chSq = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/></svg>';
chP.innerHTML = `<header class="ch-h">${fcSvg('f-top')}<div><b></b><small></small></div><button type="button" class="ch-i" data-ch="new">${chNew}</button><button type="button" class="ch-i" data-ch="close">${chX}</button></header><div class="ch-l" id="chL" role="log" tabindex="0"></div><form class="ch-f" novalidate><textarea id="chT" rows="1" maxlength="1000" enterkeyhint="send"></textarea><button class="ch-s"></button></form>`;
document.body.append(chB, chP);
const chL = chP.querySelector('#chL'), chT = chP.querySelector('#chT'), chS = chP.querySelector('.ch-s');
const chRich = s => esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => {
  const out = []; let ul = null; p.split('\n').forEach(l => { const m = l.match(/^\s*(?:[-•]|\d+\.)\s+(.*)/); if (m) { if (!ul) { ul = []; out.push(ul); } ul.push(m[1]); } else { ul = null; out.push(l.replace(/^#+\s*/, '')); } });
  return out.map(x => Array.isArray(x) ? `<ul>${x.map(y => `<li>${y}</li>`).join('')}</ul>` : `<p>${x}</p>`).join('');
}).join('');
function chCard(id) {
  const X = CH.ids[id]; if (!X) return ''; const x = CX(), it = X.it, S = it.stays || [it], O = S[0].O || X.r.O, ph = S.map(s => PHOTOS[A(s.hub).cityEN]).filter(Boolean);
  const dep = new Intl.DateTimeFormat(LOC(), { timeZone: O.tz, day: 'numeric', month: 'short' }).format(it.legs[0].dep) + ' ' + t(O.tz, it.legs[0].dep);
  return `<button type="button" class="ch-c" data-cho="${id}" style="${cityCss(S[0].hub)}"><span class="ch-ph${ph.length > 1 ? ' two' : ''}">${ph.map(p => `<img src="${esc(p.u)}" alt="" decoding="async">`).join('')}</span><span class="ch-ct"><b>${esc(S.map(s => cn(A(s.hub))).join(' + '))}</b><span>${esc(x.town(S.map(s => hm(withMode(s).explore)).join(' + ')))}${S.some(s => s.overnight) ? ` · ${esc(x.night)}` : ''}</span><small>${esc(x.dep(dep))} · ${esc(alNames(it))}</small></span><span class="ch-cp"><b>${eur(it.price)}</b><em>${esc(x.go)}</em></span></button>`;
}
function chPlan(id) {
  const it0 = chItem(id), x = CX(); if (!it0) return ''; const H = A(it0.hub), d = GD[gKey(H.c)], it = withMode(it0);
  if (!d || d === 'err') return ''; if (d instanceof Promise) { d.then(chDraw); return ''; }
  const P = gPlan(d, it, H), g = GL[lang], tz = H.tz; if (!P.steps.length) return '';
  return `<div class="ch-p"><b>${esc(x.plan(cn(H)))}</b><ol>${P.steps.map(s => `<li><time>${t(tz, s.arrive)}</time><span>${s.type === 'meal' ? `${GMEAL[s.kind]} ${esc(s.place ? g.mealAt[s.kind](s.place.n) : s.near ? g.mealNear[s.kind](s.near) : g.meals[s.kind])}` : esc(s.s.n)}</span></li>`).join('')}<li class="end"><time>${t(tz, it.s1)}</time><span>✈️ ${esc(x.leave)}</span></li></ol><button type="button" data-cho="${id}" data-plan="1">${esc(x.goP)}</button></div>`;
}
/* [[trip:T1]], [[plan:T1]] and [[ask:…]] lines become cards and quick answers; a half written one stays hidden */
function chBody(txt, live) {
  if (live) txt = txt.replace(/\[{1,2}[^\]]*\]?$/, '');
  txt = txt.replace(/\s*\(T\d+\)/g, ''); const asks = []; let out = '', buf = '';
  txt.split(/(\[\[[a-z]+:[^\]\n]+\]\])/).forEach(p => { const m = p.match(/^\[\[([a-z]+):([^\]\n]+)\]\]$/); if (!m) { buf += p; return; }
    if (m[1] === 'ask') { asks.push(m[2].trim()); return; } const c = m[1] === 'trip' ? chCard(m[2].trim()) : m[1] === 'plan' ? chPlan(m[2].trim()) : ''; out += chRich(buf) + c; buf = ''; });
  return { html: out + chRich(buf), asks: asks.slice(0, 3) };
}
function chDraw() {
  const x = CX(), n = CH.log.length; let asks = [];
  const it = state && state.det != null && last ? last.items[state.det] : null;
  let h = `${n ? '' : `<div class="ch-hi">${fcSvg('f-hi')}</div>`}<div class="ch-m bot"><p>${esc(x.hi)}</p><p class="ch-n">${esc(x.hi2)}</p></div>`;
  CH.log.forEach((m, i) => {
    if (m.me) { h += `<div class="ch-m me"><span class="vh">${esc(x.you)}: </span>${esc(m.txt)}</div>`; return; }
    const b = chBody(m.txt, m.live); if (b.html) h += `<div class="ch-m bot">${b.html}</div>`;
    if (m.live) h += `<div class="ch-w${m.txt ? ' wr' : ''}" role="status">${fcSvg('f-big', true)}<span>${esc(m.st || (m.txt ? x.write : x.think))}</span></div>`;
    if (m.err) h += `<div class="ch-e" role="alert">${esc(x[m.err])}${m.err === 'err' || m.err === 'busy' ? `<button type="button" data-ch="retry">${esc(x.retry)}</button>` : m.err === 'long' ? `<button type="button" data-ch="new">${esc(x.fresh)}</button>` : ''}</div>`;
    if (i === n - 1 && !m.live && !m.err) asks = b.asks;
  });
  if (!n) asks = it ? x.s2(cn(A(it.hub))) : trips.out && trips.out.items.length ? x.s1 : x.s0;
  if (asks.length) h += `<div class="ch-q">${asks.map(a => `<button type="button" data-cha="${esc(a)}">${esc(a)}</button>`).join('')}</div>`;
  chL.innerHTML = h; chL.setAttribute('aria-busy', String(CH.busy)); if (CH.pin) { const q = [...chL.querySelectorAll('.ch-m.me')].pop(); chL.scrollTop = q ? q.offsetTop - chL.offsetTop - 12 : 0; } else if (CH.jump) chL.scrollTop = chL.scrollHeight; CH.jump = false;
  chS.innerHTML = CH.busy ? chSq : chUp; chS.setAttribute('aria-label', CH.busy ? x.stop : x.send); chP.querySelector('[data-ch=new]').hidden = !n; fcDraw();
}
let chRaf = 0; const chSoon = () => { if (!chRaf) chRaf = requestAnimationFrame(() => { chRaf = 0; chDraw(); }); };
function chText() {
  const x = CX(); chB.innerHTML = `${fcSvg('f-btn')}<span>${esc(x.open)}</span>`; chB.setAttribute('aria-label', x.openA); chP.setAttribute('aria-label', x.title);
  chP.querySelector('.ch-h b').textContent = x.title; chP.querySelector('.ch-h small').textContent = x.sub; chT.placeholder = x.ph; chT.setAttribute('aria-label', x.ph);
  [['new', x.fresh], ['close', x.close]].forEach(([k, l]) => { const b = chP.querySelector(`.ch-h [data-ch=${k}]`); b.title = l; b.setAttribute('aria-label', l); }); if (CH.on) chDraw();
}
function chOpen() { if (CH.on) return; CH.on = true; CH.jump = true; chP.hidden = false; chB.setAttribute('aria-expanded', 'true'); document.body.classList.add('chon'); hideTip(); chDraw(); if (matchMedia('(hover:hover)').matches) chT.focus({ preventScroll: true }); else chL.focus({ preventScroll: true }); }
function chClose(quiet) { if (!CH.on) return; CH.on = false; chP.hidden = true; chB.setAttribute('aria-expanded', 'false'); document.body.classList.remove('chon'); if (!quiet) chB.focus({ preventScroll: true }); }
function chReset() { if (CH.ctl) CH.ctl.abort(); CH.msgs = []; CH.log = []; CH.busy = false; CH.ctl = null; CH.jump = true; fcMood('idle'); chDraw(); chT.focus({ preventScroll: true }); }

/* opening a card: the trip is still on the page, or its search runs again first */
async function chGo(id, plan) {
  const X = CH.ids[id]; if (!X) return; const raw = X.it, stay = chItem(id); chClose(true);
  const now = () => { const b = trips[X.k], r = b && (raw.stays ? b.two && b.two.r : b); return r && r.items.includes(stay) ? r : null; };
  let want = stay;
  if (!now()) {
    $('#from').value = label(A(X.o)); $('#to').value = label(A(X.d)); $('#date').value = X.ds; $('#ret').value = X.rs || ''; $('#via').value = ''; run(); toRes(); await chWait(() => !busy, 60000);
    const b = trips[X.k]; if (b && raw.stays && !b.two) twLoad(b); if (b && raw.stays && b.two) await chWait(() => b.two.st !== 'load', 60000);
    const r = b && (raw.stays ? b.two && b.two.r : b); want = r && r.items.filter(i => i.hub === stay.hub).sort((p, q) => Math.abs(p.s0 - stay.s0) - Math.abs(q.s0 - stay.s0))[0]; if (!want) return;
  }
  const b = trips[X.k], two = !!raw.stays; if (document.querySelector('.modal')) state.det = null;
  view = 'list'; cur = X.k; if (b.two) b.two.on = two; render(); openDet(last.items.indexOf(want), null); dock();
  if (plan) { const at = () => document.querySelector('#guidePh .gp'); await chWait(at, 8000); const e = at(); if (e) setTimeout(() => e.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }), 350); }
}

/* one request: streams the text into the log and returns the full turn */
async function chTurn(m, sig) {
  const ask = () => fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: CH.msgs }), signal: sig });
  let res = await ask(); if (res.status >= 500) { await new Promise(r => setTimeout(r, 900)); res = await ask(); } /* the server was just waking up: one more try before saying sorry */
  if (!res.ok || !res.body) throw { k: res.status === 429 ? ((await res.json().catch(() => null)) || {}).error === 'daily_limit' ? 'day' : 'busy' : res.status === 413 ? 'long' : 'err' };
  const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', end = null;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
    while ((i = buf.indexOf('\n\n')) >= 0) { const l = buf.slice(0, i).replace(/^data: /, ''); buf = buf.slice(i + 2); let o; try { o = JSON.parse(l); } catch (e) { continue; }
      if (o.t) { m.txt += o.t; m.st = ''; fcMood('talk'); chSoon(); } else if (o.error) throw { k: o.error === 'rate_limited' ? 'busy' : 'err', again: o.error === 'model_error' }; else if (o.done) end = o; }
  }
  if (!end) throw { k: 'err', again: true }; return end;
}
async function chRun() {
  const x = CX(), m = { txt: '', live: true, st: '' }, ctl = CH.ctl = new AbortController(), keep = CH.msgs.length; CH.busy = true; CH.log.push(m); CH.pin = true; fcMood('think'); chDraw();
  try {
    for (let n = 0; ; n++) {
      if (n > 7) throw { k: 'err' };
      const go = () => chTurn(m, ctl.signal), r = await go().catch(e => { if (!e || !e.again || m.txt || ctl.signal.aborted) throw e; return go(); }); /* it broke before the first word: one silent second try */
      if (r.stop === 'refusal') throw { k: 'no' };
      if (!r.content.length) throw { k: 'err' };
      CH.msgs.push({ role: 'assistant', content: r.content });
      const use = r.content.filter(c => c.type === 'tool_use'); if (r.stop !== 'tool_use' || !use.length) { if (use.length) throw { k: 'err' }; break; }
      const i = use[0].input || {}, nm = c => A(String(c || '').toUpperCase()) ? cn(A(String(c).toUpperCase())) : ''; m.txt = ''; fcMood('think'); /* only the final answer stays */
      m.st = x.tools[use[0].name](use[0].name === 'city_guide' ? nm(i.city) : `${nm(i.from)} → ${nm(i.to)}`); chDraw();
      const out = []; /* one after the other: they share the page */
      for (const u of use) { let c, bad = false; try { c = JSON.stringify(await CHX[u.name](u.input || {})); } catch (e) { bad = true; c = e && e.message ? String(e.message).slice(0, 300) : 'failed'; } if (ctl.signal.aborted) throw { k: 'stop' }; out.push({ type: 'tool_result', tool_use_id: u.id, content: c.slice(0, 13900), ...(bad ? { is_error: true } : {}) }); }
      CH.msgs.push({ role: 'user', content: out }); m.st = ''; fcMood('think'); chDraw();
    }
  } catch (e) {
    if (CH.ctl !== ctl) return; /* the chat was reset */
    CH.msgs.length = keep; m.txt = ''; const stop = ctl.signal.aborted; if (!stop) m.err = (e && e.k) || 'err';
    if (stop || m.err === 'no') CH.msgs.pop(); /* this question is dropped, the chat goes on */
  }
  if (CH.ctl !== ctl) return; m.live = false; CH.busy = false; CH.ctl = null; if (m.err || !m.txt) fcMood('idle'); else { fcMood('talk', 1100, 'happy'); clearTimeout(CH.ft); CH.ft = setTimeout(() => { if (!CH.busy && FC.mood === 'happy') fcMood('happy', 1500); }, 1250); } chDraw();
}
function chSend(txt) {
  txt = String(txt || '').trim().slice(0, 1000); if (!txt || CH.busy) return; const L_ = CH.msgs[CH.msgs.length - 1]; if (L_ && L_.role === 'user') CH.msgs.pop();
  /* the two questions everybody asks have a fixed answer, at once and without the AI */
  const fix = { [CX().s0[0]]: CL().whatA, [CX().s0[2]]: CL().ownTell }[txt]; if (fix) { CH.log.push({ me: true, txt }, { txt: fix }); CH.pin = true; chDraw(); return; }
  CH.msgs.push({ role: 'user', content: [{ type: 'text', text: chPage().slice(0, 2500) }, { type: 'text', text: txt }] }); CH.log.push({ me: true, txt }); chRun();
}
const chFit = () => { chT.style.height = 'auto'; chT.style.height = Math.min(120, chT.scrollHeight) + 'px'; };
/* a new question goes to the top and its answer is read from its first line, until the visitor scrolls */
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(k => chL.addEventListener(k, () => { CH.pin = false; }, { passive: true }));
chB.addEventListener('click', () => CH.on ? chClose() : chOpen());
chT.addEventListener('input', () => { chFit(); if (!CH.busy) fcMood('read', 1400); });
chB.addEventListener('pointerenter', () => { if (!CH.busy) fcMood('happy', 1400); });
chT.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!CH.busy) chP.querySelector('form').requestSubmit(); } });
chP.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (CH.busy) { CH.ctl && CH.ctl.abort(); return; } const v = chT.value; if (!v.trim()) { chT.focus(); return; } chT.value = ''; chFit(); chSend(v); });
chP.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cho) chGo(b.dataset.cho, !!b.dataset.plan); else if (b.dataset.cha) chSend(b.dataset.cha);
  else if (b.dataset.ch === 'close') chClose(); else if (b.dataset.ch === 'new') chReset();
  else if (b.dataset.ch === 'retry') { CH.log.pop(); chRun(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && CH.on && !document.querySelector('dialog[open]')) { e.stopPropagation(); chClose(); } }, true);
const chReady = () => { if (api && api.ai && !mcp) { chText(); chB.hidden = false; fcGo(); } };
