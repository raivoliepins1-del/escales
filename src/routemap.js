/* LayGo route map: origin → layover cities → destination, plus the popup. Inserted into app.js scope by build.py */
const RM = {
  fr: { n: ['', 'Un chemin', 'Deux chemins', 'Trois chemins', 'Quatre chemins', 'Cinq chemins'], to: d => `vers ${d}.`, q: 'Lequel passe par ta ville ?', inC: 'Arrive en ville', outC: 'Quitte le centre à', margin: 'Marge', border: 'Frontière', see: 'Voir cette escale', all: 'Toutes les escales', noTown: 'Reste à l’aéroport', mapAria: 'Carte des escales possibles' },
  en: { n: ['', 'One way', 'Two ways', 'Three ways', 'Four ways', 'Five ways'], to: d => `to ${d}.`, q: 'Which one goes through your city?', inC: 'In town at', outC: 'Leave the centre at', margin: 'Margin', border: 'Border', see: 'See this layover', all: 'All layovers', noTown: 'Stay at the airport', mapAria: 'Map of possible layovers' }
};
const RCOL = ['#4c6ef5', '#e8590c', '#2f9e44', '#ae3ec9', '#1098ad'];
const rVert = () => window.innerWidth < 700;
function routePicks(list) { const seen = new Set(), out = []; for (const it of list) { if (seen.has(it.hub)) continue; seen.add(it.hub); out.push(it); if (out.length === 5) break; } return out; }
function rGeo(n, vert) {
  const W = vert ? 400 : 1000, H = vert ? 440 : 520;
  const O = vert ? [W / 2, 48] : [110, H / 2], D = vert ? [W / 2, H - 48] : [W - 110, H / 2];
  const gap = vert ? Math.min(100, (W - 40) / n) : Math.min(110, (H - 60) / n);
  const pos = Array.from({ length: n }, (_, i) => vert ? [W / 2 + (i - (n - 1) / 2) * gap, H / 2] : [W / 2, H / 2 + (i - (n - 1) / 2) * gap]);
  return { W, H, O, D, pos };
}
function rPath(a, h, b, vert) {
  if (vert) return `M${a[0]},${a[1]} C${a[0]},${a[1] + (h[1] - a[1]) * .5} ${h[0]},${h[1] - (h[1] - a[1]) * .35} ${h[0]},${h[1]} C${h[0]},${h[1] + (b[1] - h[1]) * .35} ${b[0]},${b[1] - (b[1] - h[1]) * .5} ${b[0]},${b[1]}`;
  return `M${a[0]},${a[1]} C${a[0] + (h[0] - a[0]) * .5},${a[1]} ${h[0] - (h[0] - a[0]) * .35},${h[1]} ${h[0]},${h[1]} C${h[0] + (b[0] - h[0]) * .35},${h[1]} ${b[0] - (b[0] - h[0]) * .5},${b[1]} ${b[0]},${b[1]}`;
}
function rBar(r, it, dmin) {
  const x = RM[lang], H = A(it.hub), tz = H.tz, delta = dmin ? it.price - dmin : null, goes = it.city > 0;
  return `<div class="rb"><span>${x.inC}</span><b>${goes ? t(tz, it.s0) : '–'}</b></div>
   <div class="rb"><span>${x.outC}</span><b>${goes ? t(tz, it.s1) : '–'}</b></div>
   <div class="rb"><span>${x.margin}</span><b>${hm(it.buf)}</b></div>
   <div class="rb wide"><span>${x.border}</span><em>${esc(entryText(it, H, r.pass))}</em></div>
   <div class="rp"><strong>${eur(it.price)}</strong>${delta != null ? `<small class="${delta < 0 ? 'save' : ''}">${delta < 0 ? esc(L.cSaved(eur(-delta))) : esc(L.cExtra(eur(delta)))}</small>` : ''}</div>
   <button class="rgo" data-det="${r.items.indexOf(it)}">${x.see}</button>`;
}
function routeMap(r, list, dmin, anim) {
  const P = routePicks(list); if (!P.length) return '';
  const ids = P.map(it => r.items.indexOf(it));
  if (!ids.includes(state.rsel)) state.rsel = ids[0];
  const vert = rVert(), g = rGeo(P.length, vert), x = RM[lang], O = r.O, D = r.D;
  const pct = ([a, b]) => `left:${(a / g.W * 100).toFixed(3)}%;top:${(b / g.H * 100).toFixed(3)}%`;
  const l1 = P[0].legs[0];
  const nodes = P.map((it, i) => {
    const H = A(it.hub), ph = PHOTOS[H.cityEN];
    return `<button class="rnode${ids[i] === state.rsel ? ' sel' : ''}" data-rsel="${ids[i]}" style="${pct(g.pos[i])};--c:${RCOL[i]};--i:${i}" aria-pressed="${ids[i] === state.rsel}" aria-label="${esc(nb(`${cn(H)}, ${it.city > 0 ? hm(it.explore) + ' ' + L.cTown : x.noTown}`))}">
      <span class="rdot"${ph ? ` style="background-image:url('${esc(ph.u)}')"` : ''}>${ph ? '' : esc(H.c)}</span>
      <span class="rlab"><b>${esc(cn(H))}</b><small>${it.city > 0 ? (vert ? hm(it.explore) : `${hm(it.explore)} ${L.cTown}`) : x.noTown}</small></span></button>`;
  }).join('');
  const sel = r.items[state.rsel];
  return `<section class="rmap${anim ? ' anim' : ''}${vert ? ' vert' : ''}" aria-label="${esc(x.mapAria)}">
   <div class="rchips" role="group" aria-label="${esc(x.mapAria)}">${P.map((it, i) => { const H = A(it.hub), ph = PHOTOS[H.cityEN]; return `<button class="rchip${ids[i] === state.rsel ? ' sel' : ''}" data-rsel="${ids[i]}" style="--c:${RCOL[i]};--i:${i}" aria-pressed="${ids[i] === state.rsel}"><span class="rcd"${ph ? ` style="background-image:url('${esc(ph.u)}')"` : ''}>${ph ? '' : esc(H.c)}</span><span><b>${esc(cn(H))}</b><small>${it.city > 0 ? hm(it.explore) + ' ' + L.cTown : x.noTown}</small></span></button>`; }).join('')}</div>
   <div class="rbar" aria-live="polite">${rBar(r, sel, dmin)}</div>
  </section>`;
}
/** Changes the highlighted route in place, so the sizes and colours animate instead of the page redrawing. */
function rSelect(id) {
  const r = last; if (!r || !r.items[id]) return;
  state.rsel = id;
  document.querySelectorAll('[data-rsel]').forEach(n => { const on = +n.dataset.rsel === id; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on); });
  document.querySelectorAll('.rpath').forEach(p => p.classList.toggle('sel', +p.dataset.rp === id));
  const dmin = r.direct.length ? Math.min(...r.direct.map(x => x.price)) : null, bar = document.querySelector('.rbar');
  if (bar) { bar.innerHTML = rBar(r, r.items[id], dmin); bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash'); }
}
let rWasVert = rVert();
addEventListener('resize', () => { const v = rVert(); if (v !== rWasVert) { rWasVert = v; if (trips.out && view === 'list') show(); } });

/* ---------- the hero takes the colours, the photo and the mood of the chosen destination ---------- */
const HSC = {
  HND: ['#ff5f93', '#7b61ff', '#ffd1e0', ['🌸', '🌸', '🏮', '🍣']], KIX: ['#ff5f93', '#ff8a5c', '#ffd1e0', ['🌸', '🏯', '🌸', '🍜']], JFK: ['#ffb62e', '#2f7bff', '#ff6a3d', ['🗽', '🚕', '🌆', '🥯']], YUL: ['#ff5340', '#3f7dff', '#ffc46b', ['🍁', '🍁', '❄️', '🥞']], BKK: ['#ffb020', '#13b8a6', '#ff5f7e', ['🌺', '🛕', '🍜', '🌺']], GIG: ['#18c37d', '#ffd02e', '#2a9dff', ['🌴', '🎶', '☀️', '🥥']],
  CDG: ['#6f8bff', '#ff8fb1', '#ffe0a8', ['🥐', '🎨', '🌷', '☕']], LHR: ['#e5484d', '#3b5bdb', '#b6c3ff', ['☕', '🎡', '☂️', '🚌']], IST: ['#ff7a45', '#12b5cb', '#ffd08a', ['🕌', '🌷', '☕', '🧿']], DXB: ['#ffb454', '#8a5cff', '#ffe3b0', ['🌴', '🏙️', '✨', '☀️']], SIN: ['#12c48b', '#8a5cff', '#ff7aa8', ['🌿', '🦁', '🌺', '🍜']], SYD: ['#22a7ff', '#ffc14d', '#8fe3ff', ['🌊', '🐨', '☀️', '🏄']], RIX: ['#b3364c', '#e9b949', '#6fb7a5', ['🌲', '⛪', '🌾', '❄️']]
};
const HSR = { JP: 'HND', US: 'JFK', CA: 'YUL', TH: 'BKK', BR: 'GIG', FR: 'CDG', GB: 'LHR', TR: 'IST', AE: 'DXB', QA: 'DXB', SG: 'SIN', AU: 'SYD', NZ: 'SYD', LV: 'RIX' };
function heroLook(a) {
  if (HSC[a.c]) return HSC[a.c]; if (HSR[a.cc]) return HSC[HSR[a.cc]];
  const x = [...a.c].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7), g = hubLk(a), e = LKK.filter(k => g(k) >= 2).map(k => LKE[k]);
  return [`hsl(${x} 90% 62%)`, `hsl(${(x + 70) % 360} 85% 60%)`, `hsl(${(x + 160) % 360} 80% 70%)`, (e.length ? e : ['✨']).concat('✨', '☁️').slice(0, 4)];
}
let hsOn = null;
/* from = the element that was clicked: the colour grows out of it */
function heroScene(code_, from) {
  const box = document.getElementById('hscene'), hero = $('.herov'), a = code_ && A(code_); if (!box || !hero || !a) return;
  setTimeout(heroRoute, 0); if (hsOn === a.c) return; hsOn = a.c;
  const [c1, c2, c3, em] = heroLook(a), hr = hero.getBoundingClientRect(), fr = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
  const x = fr ? (fr.left + fr.width / 2 - hr.left) / hr.width * 100 : 78, y = fr ? (fr.top + fr.height / 2 - hr.top) / hr.height * 100 : 55;
  hero.style.setProperty('--h1', c1); hero.style.setProperty('--h2', c2); hero.style.setProperty('--h3', c3); hero.classList.add('lit');
  const ph = PHOTOS[a.cityEN], el = document.createElement('div'); el.className = 'hs'; el.style.setProperty('--x', x.toFixed(1) + '%'); el.style.setProperty('--y', y.toFixed(1) + '%');
  const name = cn(a), put = [[5, 62, 52, 0], [11, 28, 32, 2.2], [3, 40, 24, 4.1], [13, 82, 30, 1.2], [21, 34, 24, 3.1], [77, 36, 26, 5], [87, 80, 32, .7], [89, 27, 48, 2.7], [94, 58, 38, 4.6], [96, 40, 22, 3.6]];
  el.innerHTML = `${ph ? `<img src="${esc(ph.u.replace(/\/(\d+)px-/, '/960px-'))}" data-fb="${esc(ph.u)}" alt="">` : ''}<u></u><span class="hs-w"></span><span class="hs-w w2"></span><strong style="--n:${Math.max(5, name.length)}">${esc(name)}</strong>${put.map(([l, tp, s, d], i) => `<em style="left:${l}%;top:${tp}%;font-size:${s}px;--d:${d}s;--b:${s < 28 ? 1.4 : 0}px">${em[i % em.length]}</em>`).join('')}`;
  const old = [...box.children]; box.appendChild(el); setTimeout(() => old.forEach(o => o.remove()), 1500);
  if (!calm()) { hero.classList.add('hs-play'); clearTimeout(heroScene.t); heroScene.t = setTimeout(() => hero.classList.remove('hs-play'), 2000); }
}
/* the film shows cities that really sit on this route; read once the fields are filled in */
let hsRt = '';
function heroRoute() {
  const o = code($('#from').value), d = code($('#to').value), hb = $('#hmap');
  document.querySelectorAll('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d && b.dataset.o === o));
  if (!o || !d || o === d || !hb || !hb._route || hsRt === o + d) return; hsRt = o + d;
  try { const r = Escale.search(o, d, $('#date').value || addD(today(), 30), opts()); hb._route([...new Set(r.items.slice().sort((p, q) => q.score - p.score).map(i => i.hub))].slice(0, 6)); } catch (e) { hb._route([]); }
}
const heroSync = from => { const c = code($('#to').value); if (c) heroScene(c, from); };
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) heroScene(b.dataset.d, b); }, true);
$('#to').addEventListener('change', () => heroSync($('#to'))); $('#to').addEventListener('blur', () => setTimeout(() => heroSync($('#to')), 180));
$('#swap').addEventListener('click', () => setTimeout(() => heroSync($('#swap')), 0));
setTimeout(() => heroSync(null), 500);

/* ---------- details in pop ups: one small dialog for everything that does not need to be on the page ---------- */
const PX = {
  fr: { goH: (h, c) => `Que faire en ${h} à ${c}`, close: 'Fermer', open: 'Voir le plan', landed: c => `à ${c}, heure locale`, flights: 'Tes vols', flightsS: 'Horaires et compagnies', timesH: c => `Choisis ton horaire via ${c}`, timesN: n => `${n} horaires possibles`, moreN: n => `+ ${n} autre${n > 1 ? 's' : ''} horaire${n > 1 ? 's' : ''}`, leaveAt: 'Départ', calc: 'Ton temps en ville', calcS: 'Comment on le calcule', more: 'Lire',
    same: 'même heure', ahead: (d, c) => `${d} de plus qu’à ${c}`, behind: (d, c) => `${d} de moins qu’à ${c}`, local: c => `heure de ${c}`,
    tmH: c => `Rejoindre le centre de ${c}`, tmS: 'Choisis ton trajet. Ton temps en ville et ton plan s’adaptent.', k: { train: 'Train', bus: 'Bus', taxi: 'Taxi' }, by: { train: 'en train', bus: 'en bus', taxi: 'en taxi' },
    d: { train: 'Pas de bouchons, horaires réguliers. Le plus sûr pour revenir à temps.', bus: 'Simple et direct, souvent le moins cher. Le trafic peut le ralentir.', taxi: 'De porte à porte, idéal avec des bagages ou à plusieurs. Évite les heures de pointe.' },
    none: { train: 'Pas de train direct depuis cet aéroport.', bus: 'Pas de bus direct pratique vers le centre.' }, one: 'aller simple', per: { train: 'par personne', bus: 'par personne', taxi: 'par voiture' }, fast: 'Le plus rapide', cheap: 'Le moins cher', gain: d => `${d} de plus en ville`, lose: d => `${d} de moins en ville`, sel: 'Choisi', pick: 'Choisir',
    note: 'Temps et prix estimés, à vérifier avant de partir. Le tracé est indicatif.', book: p => `Réserver un transfert privé dès ${p} ↗`, moreT: 'Voir les visites guidées en ville', sel2: 'Ton trajet' },
  en: { goH: (h, c) => `What fits in ${h} in ${c}`, close: 'Close', open: 'See the plan', landed: c => `in ${c}, local time`, flights: 'Your flights', flightsS: 'Times and airlines', timesH: c => `Pick your time via ${c}`, timesN: n => `${n} times to choose from`, moreN: n => `+ ${n} other ${n > 1 ? 'times' : 'time'}`, leaveAt: 'Departure', calc: 'Your time in town', calcS: 'How we work it out', more: 'Read',
    same: 'same time', ahead: (d, c) => `${d} ahead of ${c}`, behind: (d, c) => `${d} behind ${c}`, local: c => `${c} time`,
    tmH: c => `Getting to central ${c}`, tmS: 'Pick your ride. Your time in town and your plan adapt.', k: { train: 'Train', bus: 'Bus', taxi: 'Taxi' }, by: { train: 'by train', bus: 'by bus', taxi: 'by taxi' },
    d: { train: 'No traffic and regular departures. The safest way to be back on time.', bus: 'Simple and direct, often the cheapest. Traffic can slow it down.', taxi: 'Door to door, great with bags or as a group. Avoid rush hour.' },
    none: { train: 'No direct train from this airport.', bus: 'No handy direct bus to the centre.' }, one: 'one way', per: { train: 'per person', bus: 'per person', taxi: 'per car' }, fast: 'Fastest', cheap: 'Cheapest', gain: d => `${d} more in town`, lose: d => `${d} less in town`, sel: 'Selected', pick: 'Choose',
    note: 'Estimated times and prices. Check them before you go. The line is a sketch, not the exact route.', book: p => `Book a private transfer from ${p} ↗`, moreT: 'See guided tours in town', sel2: 'Your ride' }
};
const PXL = () => PX[lang];
function pop(title, body, cls = '') {
  let d = document.getElementById('popD');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'popD'; d.setAttribute('aria-labelledby', 'popT'); document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-pclose]')) { popClose(); return; }
      const b = e.target.closest('[data-det]'); if (b) { const v = +b.dataset.det; popClose(); state.det = v; render(); }
    });
    d.addEventListener('cancel', e => { e.preventDefault(); popClose(); });
  }
  d.className = 'popd ' + cls;
  d.innerHTML = `<div class="pop-h"><h3 id="popT">${esc(title)}</h3><button type="button" class="pop-x" data-pclose aria-label="${esc(PXL().close)}">✕</button></div><div class="pop-b">${body}</div>`;
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
  d.scrollTop = 0; return d;
}
function popClose() {
  const d = document.getElementById('popD'); if (!d || !d.open || d.classList.contains('bye')) return;
  if (calm()) { d.close(); return; }
  d.classList.add('bye'); setTimeout(() => { d.classList.remove('bye'); d.close(); }, 190);
}

/* ---------- time zones ---------- */
const tzOff = (tz, ms) => { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms)).forEach(x => { p[x.type] = +x.value; }); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 6e4) * 6e4) / 6e4); };
const tzGmt = (tz, ms) => { const o = tzOff(tz, ms), a = Math.abs(o); return `GMT${o < 0 ? '−' : '+'}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`; };
const tzGap = (tz, ref, ms) => tzOff(tz, ms) - tzOff(ref, ms);
const tzSay = (m, c) => m === 0 ? PXL().same : m > 0 ? PXL().ahead(hm(m), c) : PXL().behind(hm(-m), c);
/* ---------- airport to centre: train, bus or taxi ----------
   code: rail name, price | bus price, minutes (empty = our usual public transport time) | taxi minutes, price.
   Prices in euros, one way, rounded estimates. The public transport time itself comes from the airport data (tr). */
const TMD = {};
`CDG:RER B,14|14,65|45,56;ORY:Metro 14,14|11,45|35,40;LIS:Metro,2|2,35|20,15;OPO:Metro E,3|3,45|25,25;MAD:Metro,5|5,40|25,33;BCN:R2 Nord,6|8,35|25,38;KEF:|27,|45,130;IST:Metro M11,2|6,90|50,45;DOH:Metro,1|1,45|20,12;DXB:Metro,2|2,50|20,18;AUH:|1,|30,22;HEL:Train I/P,5|5,45|30,45;AMS:NS,6|7,35|25,50;FRA:S8/S9,7||20,40;MUC:S1/S8,14|13,50|40,95;LHR:Elizabeth line,16|12,70|60,95;ZRH:SBB,7|7,35|20,65;CPH:Metro M2,5|4,35|20,40;VIE:S7/Railjet,5|11,30|25,42;FCO:Leonardo Express,14|7,55|45,55;DUB:|9,|30,35;ATH:Metro 3,9|6,60|40,45;WAW:SKM,2|2,35|25,15;BRU:Train,11|8,40|30,50;ARN:Arlanda Express,29|12,45|35,60;OSL:Vy/Flytoget,12|18,45|40,85;RIX:|2,|20,18;SIN:MRT,2|2,65|25,20;HKG:Airport Express,13|4,55|35,45;ICN:AREX,7|11,75|65,50;HND:Keikyu,4|7,50|30,45;BKK:Airport Rail Link,1|2,60|40,12;KUL:KLIA Ekspres,11|3,65|50,18;DEL:Airport Express,1|1,60|40,8;JFK:AirTrain + LIRR,18||55,75;YUL:|7,|30,32;YYZ:UP Express,8|3,60|35,45;ORD:Blue Line,5||45,45;ATL:MARTA,3||25,32;SFO:BART,10|3,65|30,55;MIA:Metrorail,2|2,45|20,30;MEX:|2,|35,14;PTY:|1,|30,28;BOG:|1,|35,12;GRU:CPTM 13,2|8,|55,32;ADD:||25,7;NBO:|1,|35,16;JNB:Gautrain,13||35,28;CMN:ONCF,5||40,28;CAI:|1,|45,9;SYD:Airport Link,13||25,35;PVG:Maglev + Metro,8|4,70|50,26;TPE:Airport MRT,5|4,60|45,35;NCE:Tram 2,10||25,32;LYS:Rhônexpress,17||35,60;MRS:|10,|30,60;TLS:|9,|25,30;BOD:Tram A,2|2,50|30,45;NTE:|10,|25,30;BER:FEX/RE8,5|5,55|45,60;HAM:S1,4||30,30;MXP:Malpensa Express,15|10,55|50,110;GVA:Train,3|3,45|20,37;PRG:|2,|30,28;BUD:|6,|35,30;EDI:Tram,9|7,40|30,35;MAN:Train,6|3,60|30,35;EZE:|9,|40,30;SCL:|3,|30,25;LIM:|5,|35,20;CPT:||25,20;RAK:|3,|15,10;LAX:|9,|40,50;BOS:Blue Line,3|3,40|20,35;IAD:Silver Line,6||45,70;SEA:Link light rail,3||30,50;YVR:Canada Line,6||25,25;MEL:|14,|30,42;AKL:|10,|35,50;PEK:Airport Express,4|4,75|50,18;CUN:|6,|30,35;DPS:||20,12;MLE:|2,|15,6;MRU:|2,|50,40;RUN:|3,|15,25;GIG:|3,|30,22;KIX:Haruka/Nankai,10|11,65|60,120;TAS:|1,|25,4;SGN:|1,|35,8;CAN:Metro 3,2||50,20;AMM:|4,|40,28`.split(';').forEach(r => { const i = r.indexOf(':'), [a, b, c] = r.slice(i + 1).split('|'), ra = a.split(','), bu = b.split(','), ta = c.split(','); TMD[r.slice(0, i)] = { train: a ? { n: ra[0], p: +ra[1], m: 0 } : null, bus: b ? { n: '', p: +bu[0], m: +bu[1] || 0 } : null, taxi: { n: '', p: +ta[1], m: +ta[0] } }; });
const rawIt = it => (it && it._src) || it;
/* the usual public transport time belongs to the train where there is one, else to the bus, else to the taxi */
function tmOpts(it) {
  const r = rawIt(it), T = TMD[r.hub]; if (!T) return null;
  const base = T.train ? 'train' : T.bus ? 'bus' : 'taxi';
  return { base, list: ['train', 'bus', 'taxi'].map(k => ({ k, on: !!T[k], n: T[k] ? T[k].n : '', p: T[k] ? T[k].p : null, m: T[k] ? (k === base ? r.tr : T[k].m || r.tr) : null })) };
}
const tmKey = it => { const o = tmOpts(it); if (!o) return null; const k = (wp.tm || {})[rawIt(it).hub]; return o.list.some(x => x.k === k && x.on) ? k : o.base; };
const tmBy = it => { const k = it.mode || tmKey(it), h = hm(it.tr); return k ? `${h} ${PXL().by[k]}` : lang === 'en' ? `${h} by public transport` : `${h} en transports`; };
/* the same layover, timed for the chosen ride */
function withMode(it) {
  if (!it || !it.city || it._src) return it; const o = tmOpts(it); if (!o) return it;
  const k = tmKey(it), m = o.list.find(x => x.k === k).m, d = it.tr - m; if (!d) return { ...it, _src: it, mode: k };
  return { ...it, _src: it, mode: k, tr: m, s0: it.s0 - d * 6e4, s1: it.s1 + d * 6e4, city: it.city + 2 * d, explore: it.explore === it.city ? it.explore + 2 * d : it.explore };
}
const TMI = {
  train: '<g class="v"><path class="bd" d="M22 22h72c14 0 24 9 24 20v6H22a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6z"/><path class="gl" d="M26 28h14v10H26zM46 28h14v10H46zM66 28h14v10H66zM88 28h9c7 0 12 4 14 10H88z"/><path class="st" d="M16 43h102"/></g><path class="rl" d="M-20 52h200"/><path class="ds" d="M-20 56h240"/>',
  bus: '<g class="v"><rect class="bd" x="20" y="12" width="92" height="37" rx="8"/><path class="gl" d="M27 18h14v12H27zM46 18h14v12H46zM65 18h14v12H65zM85 18h21v17H85z"/><g class="wh"><circle cx="42" cy="49" r="7"/><path d="M42 44v10M37 49h10"/></g><g class="wh w2"><circle cx="90" cy="49" r="7"/><path d="M90 44v10M85 49h10"/></g></g><path class="ds" d="M-20 58h240"/>',
  taxi: '<g class="v"><path class="sg" d="M58 12h18v7H58z"/><path class="bd" d="M22 36c0-4 3-6 8-7l14-9c3-2 6-2 9-2h26c5 0 8 1 11 4l9 8 12 3c5 1 7 4 7 8v4c0 3-2 4-4 4H26c-3 0-4-2-4-4z"/><path class="gl" d="M48 22h16v9H38zM69 22h10c3 0 5 1 7 3l6 6H69z"/><path class="ck2" d="M30 39h80"/><g class="wh"><circle cx="44" cy="49" r="7"/><path d="M44 44v10M39 49h10"/></g><g class="wh w2"><circle cx="96" cy="49" r="7"/><path d="M96 44v10M91 49h10"/></g></g><path class="ds" d="M-20 58h240"/>'
};
const tmV = k => `<svg viewBox="12 6 104 52" aria-hidden="true">${TMI[k].replace(/<\/g><path class="(rl|ds)".*$/, '</g>')}</svg>`;
function tmHtml(it) {
  const x = PXL(), o = tmOpts(it); if (!o || !it.city) return ''; const H = A(it.hub), raw = rawIt(it), cur_ = tmKey(it), on = o.list.filter(v => v.on), v = on.find(y => y.k === cur_);
  const fast = Math.min(...on.map(y => y.m)), cheap = Math.min(...on.map(y => y.p)), d = (raw.tr - v.m) * 2;
  const tags = [v.m === fast && on.length > 1 ? x.fast : '', v.p === cheap && on.length > 1 ? x.cheap : ''].filter(Boolean);
  return `<section class="tms" id="tmSec"><div class="sech"><h3>${esc(x.tmH(cn(H)))}</h3><p>${esc(x.tmS)}</p></div>
   <div class="rt" role="group" aria-label="${esc(x.sel2)}">${o.list.map(y => `<button type="button" class="k-${y.k}" ${y.on ? `data-tm="${y.k}" aria-pressed="${y.k === cur_}"` : `disabled title="${esc(x.none[y.k])}"`}><span class="rt-v">${tmV(y.k)}</span><b>${esc(x.k[y.k])}</b></button>`).join('')}</div>
   <div class="ride k-${v.k}"><div id="ridePh"></div><div class="rd"><div class="rd-n"><b>${hm(v.m)}</b><span>${esc(x.k[v.k])}${v.n ? ' · ' + esc(v.n) : ''}</span></div><div class="rd-n"><b>≈ ${eur(v.p)}</b><span>${esc(x.one)}, ${esc(x.per[v.k])}</span></div><div class="rd-d"><span class="rd-g">${tags.map(s => `<em>${esc(s)}</em>`).join('')}${d ? `<em class="${d > 0 ? 'up' : 'dn'}">${esc(d > 0 ? x.gain(hm(d)) : x.lose(hm(-d)))}</em>` : ''}</span><p>${esc(x.d[v.k])}</p></div></div></div><p class="tm-f">${esc(x.note)} <span id="tmTr"></span></p></section>`;
}
/* the map stays in place between two choices; only the line and the vehicle change */
let RIDE = null;
const RIDEC = { train: ['#3b82f6', .07], bus: ['#16a56b', .24], taxi: ['#f5b81f', -.16] };
function rideMount(it) {
  const ph = document.getElementById('ridePh'); if (!ph || !it) return; const H = A(it.hub), k = tmKey(it), key = [H.c, lang, isDark(document.body)].join('#');
  if (RIDE && RIDE.key === key) { ph.replaceWith(RIDE.box); if (RIDE.m) RIDE.m.invalidateSize(); rideGo(RIDE, k, it.tr); return; }
  if (RIDE && RIDE.m) { try { RIDE.m.remove(); } catch (e) { } }
  const box = document.createElement('div'); box.className = 'xmap'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', XL().mapAria(cn(H))); ph.replaceWith(box);
  const rec = RIDE = { key, box, H, m: null, k, min: it.tr };
  leaflet().then(() => { if (RIDE !== rec) return; try { rec.m = drawMap(box, H, [], true); rideGo(rec, rec.k, rec.min); } catch (e) { fallbackMap(box, H, []); } }).catch(() => { if (RIDE === rec) fallbackMap(box, H, []); });
}
function rideGo(R, k, min) {
  R.k = k; R.min = min; cancelAnimationFrame(R.raf); if (!R.m) return; const W = window.L, [col, bend] = RIDEC[k], a = [R.H.lat, R.H.lon], c = CEN[R.H.cityEN] || a, P = arc(a, c, bend, 90);
  (R.ly || []).forEach(l => l.remove());
  const base = W.polyline(P, { color: col, weight: 5, opacity: .35, dashArray: '1 10', lineCap: 'round' }).addTo(R.m), done = W.polyline([a], { color: col, weight: 6, opacity: 1, lineCap: 'round' }).addTo(R.m);
  const car = W.marker(a, { icon: W.divIcon({ className: 'mk mk-ride k-' + k, html: `<span class="${c[1] < a[1] ? 'fl' : ''}">${tmV(k)}</span>`, iconSize: null }), keyboard: false, interactive: false, zIndexOffset: 900 }).addTo(R.m);
  R.ly = [base, done, car];
  const put = u => { const n = u * 90, i = Math.min(89, Math.floor(n)), f = n - i, p = [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; car.setLatLng(p); done.setLatLngs([...P.slice(0, i + 1), p]); };
  if (calm()) { put(.5); return; }
  /* slower rides really take longer on screen */
  const T = 1800 + Math.min(120, min) * 45, rest = 1500; let t0 = null;
  const step = n => { if (!R.box.isConnected) return; t0 = t0 || n; const e = (n - t0) % (T + rest), u = Math.min(1, e / T); put(u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); R.raf = requestAnimationFrame(step); };
  R.raf = requestAnimationFrame(step);
}
function tmPrivate(T) { const el = document.getElementById('tmTr'); if (el) el.innerHTML = T && T !== 'err' && T.transfer && T.transfer.p != null ? `<a href="${esc(T.transfer.u)}" target="_blank" rel="sponsored noopener">${esc(PXL().book(eur(T.transfer.p)))}</a>` : ''; }

/* ---------- the tiles under the timeline, each opens a pop up ---------- */
const QI = { fl: '<path d="M2 16l20-6-20-6 3 6zM5 10h9"/>', ca: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>' };
const qTile = (k, ic, b, s) => `<button type="button" class="qk-t" data-pop="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${QI[ic]}</svg><span><b>${esc(b)}</b><small>${esc(s)}</small></span></button>`;
function qkHtml(it, alts) {
  const x = PXL();
  return `<div class="qk">${it.city > 0 ? '<div id="wxBox"></div>' : ''}${qTile('fl', 'fl', x.flights, x.flightsS)}${qTile('ca', 'ca', x.calc, x.calcS)}</div>`;
}
/* every departure through this city, earliest first; the one on screen is marked */
function timesHtml(it, alts) {
  if (it.trip) return twTimes(it);
  const r = last, x = PXL(), cur_ = rawIt(it); if (alts.length < 2) return '';
  const all = [...alts].sort((a, b) => a.legs[0].dep - b.legs[0].dep || a.legs[1].arr - b.legs[1].arr), low = Math.min(...all.map(y => y.price));
  return `<section class="ot"><div class="ot-h"><h4>${esc(x.timesH(cn(A(it.hub))))}</h4><span>${esc(x.timesN(all.length))}</span></div><div class="ot-r">${all.map(y => {
    const w = withMode(y), [a, b] = y.legs, on = y === cur_;
    return `<button type="button" class="ot-b" ${on ? 'aria-pressed="true"' : `aria-pressed="false" data-det="${r.items.indexOf(y)}"`}><b>${t(r.O.tz, a.dep)} → ${t(r.D.tz, b.arr)}${plus(r.D.tz, b.arr, r.ds)}</b><span>${hm(w.explore)} ${esc(L.cTown)}</span><span class="ot-p${y.price === low && all.some(z => z.price > low) ? ' low' : ''}">${eur(y.price)}</span><small>${esc(y.hub)} ${t(A(y.hub).tz, a.arr)} → ${t(A(y.hub).tz, b.dep)}<br>${esc(alNames(y))}</small></button>`;
  }).join('')}</div></section>`;
}
let DETC = null;
function popFlights(it, alts) {
  const r = last, O = r.O, D = r.D, H = A(it.hub), [l1, l2] = it.legs, x = PXL(), tz = H.tz;
  const leg = (l, a, b, extra) => `<div class="pf"><div class="pf-a">${alLogo(l)}<span>${esc(L.flightOf(l.car + (l.fn ? ' ' + l.fn : ''), hm(l.dur)))}</span></div><div class="pf-r"><div><strong>${t(a.tz, l.dep)}${plus(a.tz, l.dep, r.ds)}</strong><b>${esc(l.a)}</b><small>${esc(x.local(cn(a)))} · ${tzGmt(a.tz, l.dep)}</small></div><i aria-hidden="true"><span>✈</span></i><div><strong>${t(b.tz, l.arr)}${plus(b.tz, l.arr, r.ds)}</strong><b>${esc(l.b)}</b><small>${esc(x.local(cn(b)))} · ${tzGmt(b.tz, l.arr)}</small></div></div></div>${extra || ''}`;
  if (it.trip) { const P = [O, ...it.trip.stays.map(s => A(s.hub)), D]; pop(x.flights, it.trip.legs.map((l, i) => leg(l, P[i], P[i + 1], it.trip.stays[i] ? `<p class="pf-l">${esc(cn(P[i + 1]))} · ${hm(it.trip.stays[i].lay)}</p>` : '')).join('')); return; }
  pop(x.flights, leg(l1, O, H, `<p class="pf-l">${esc(cn(H))} · ${hm(it.lay)}</p>`) + leg(l2, H, D));
}
function popCalc(it) {
  const C = L.calc, H = A(it.hub);
  pop(PXL().calc, `<div class="calc"><div><span>${C[0]}</span><b>${hm(it.lay)}</b></div><div><span>${C[1]}</span><span>− ${hm(it.exit)}</span></div><div><span>${C[2]}</span><span>− ${hm(it.tr * 2)}</span></div><div><span>${C[3]}</span><span>− ${hm(it.buf)}</span></div><div class="tot"><span>${C[4]}</span><span>${hm(it.city)}</span></div>${it.explore < it.city ? `<div><span>${C[5]}</span><b>${hm(it.explore)}</b></div>` : ''}</div><p class="pop-p">${esc(nb(L.calcNote(cn(H), hm(it.tr))))}</p>`);
}
let GTIP = [];
/* ---------- the photo header: a thumbnail swaps the big picture, nothing scrolls ---------- */
const gimL = u => u && /^https:\/\/(commons|upload)\.wikimedia\.org\//.test(u) ? `${IMG0}/.netlify/images?url=${encodeURIComponent(u.replace(/width=\d+/, 'width=1280'))}&w=1280&q=78` : u;
function phSwap(i) {
  const fig = document.querySelector('.mpanel .phd'); if (!fig || !GM) return;
  const d = GD[gKey(A(GM.it.hub).c)], H = A(GM.it.hub), s = i >= 0 && d && d.sights ? d.sights[i] : null, ph = PHOTOS[H.cityEN];
  const src = s ? gimL(s.img) : ph ? ph.u.replace(/\/(\d+)px-/, '/960px-') : ''; if (!src || fig.dataset.on === String(i)) return; fig.dataset.on = i;
  fig.querySelectorAll('.phs-i').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gx === i));
  const cap = fig.querySelector('figcaption'), put = () => { cap.innerHTML = `<small>${esc(cn(H))}</small><b>${esc(s ? s.n : lang === 'en' ? H.stEN : H.st)}</b>${s && s.d ? `<p>${esc(gCap(s.d))}</p>` : ''}`; cap.classList.remove('sw'); void cap.offsetWidth; cap.classList.add('sw'); };
  const credit = fig.querySelector('.phc'); if (credit) credit.hidden = !!s;
  const im = new Image(); im.className = 'phd-i sw'; im.alt = s ? s.n : ''; im.referrerPolicy = 'no-referrer'; im.dataset.fb = s ? gim(s.img) : ph.u;
  const show_ = () => { if (fig.dataset.on !== String(i) || im.isConnected) return; const old = [...fig.querySelectorAll('.phd-i')]; (old.length ? old[old.length - 1] : cap).insertAdjacentElement(old.length ? 'afterend' : 'beforebegin', im); setTimeout(() => old.forEach(o => o.remove()), 900); };
  put(); im.onload = show_; im.onerror = () => { if (im.dataset.fb && im.src !== im.dataset.fb) { const fb = im.dataset.fb; im.dataset.fb = ''; im.src = fb; } }; im.src = src;
}
document.addEventListener('click', e => {
  const q = e.target.closest && e.target.closest('[data-pop],[data-tm],[data-gtip],[data-gsee]'); if (!q) return;
  if (q.dataset.pop && DETC) { const { it, alts } = DETC; ({ fl: () => popFlights(it, alts), ca: () => popCalc(it) })[q.dataset.pop](); return; }
  if (q.dataset.gtip) { const x = GTIP[+q.dataset.gtip]; if (x) pop(GL[lang].tip[x[0]], `<span class="pop-i">${gIco(x[0])}</span><p class="pop-p"><b>${esc(x[2])}</b></p><p class="pop-p">${esc(x[1])}</p>`); return; }
  if (q.dataset.gsee) { const d = GM && GD[gKey(A(GM.it.hub).c)], s = d && d.sights && d.sights[+q.dataset.gsee]; if (s) pop(s.n, `${s.img ? `<img class="pop-im" src="${esc(gimL(s.img))}" data-fb="${esc(gim(s.img))}" alt="" referrerpolicy="no-referrer">` : ''}${s.km != null ? `<p class="pop-k">${esc(GL[lang].km(s.km))}</p>` : ''}${s.d ? `<p class="pop-p">${esc(gCap(s.d))}</p>` : ''}${s.lat != null ? `<a class="pop-a" href="https://www.google.com/maps/search/?api=1&amp;query=${(+s.lat).toFixed(5)},${(+s.lon).toFixed(5)}" target="_blank" rel="noopener noreferrer">${esc(GL[lang].maps)}</a>` : ''}`, 'pic'); return; }
  if (q.dataset.tm && state && state.det != null) {
    const it = last.items[state.det]; wp.tm = wp.tm || {}; wp.tm[it.hub] = q.dataset.tm; saveW();
    const p = document.querySelector('.mpanel'), y = p ? p.scrollTop : 0, on = document.querySelector('.mpanel .phd'), shown = on && on.dataset.on; render();
    const n = document.querySelector('.mpanel'); if (n) { n.style.scrollBehavior = 'auto'; n.scrollTop = y; n.classList.add('tmsw'); const b = n.querySelector(`[data-tm="${q.dataset.tm}"]`); if (b) b.focus({ preventScroll: true }); if (shown > -1) phSwap(+shown); }
  }
});

/* ---------- popup ---------- */
let mEnter = false, mFrom = null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* another time for the same city: the page stays where it is */
function swapTime(id) {
  const p = document.querySelector('.mpanel'), y = p.scrollTop, r_ = p.querySelector('.ot-r'), x0 = r_ ? r_.scrollLeft : 0, on = p.querySelector('.phd'), shown = on && on.dataset.on; mEnter = false; state.det = id; render();
  const n = document.querySelector('.mpanel'); if (!n) return; n.style.scrollBehavior = 'auto'; n.scrollTop = y; n.classList.add('tmsw');
  const row = n.querySelector('.ot-r'), b = n.querySelector('.ot-b[aria-pressed=true]'); if (row) row.scrollLeft = x0; if (b) b.focus({ preventScroll: true }); if (shown > -1) phSwap(+shown);
}
function openDet(id, from) { mFrom = from || null; mEnter = !document.querySelector('.modal'); state.det = id; render(); try { if (!history.state || history.state.lg !== 'det') history.pushState({ lg: 'det' }, ''); } catch (e) { } const x = document.querySelector('.modal .x'); if (x) x.focus({ preventScroll: true }); }
function closeDet() { try { if (history.state && history.state.lg === 'det') { history.back(); return; } } catch (e) { } closeDetNow(); }
function closeDetNow() {
  { const pd = document.getElementById('popD'); if (pd && pd.open) pd.close(); }
  const m = document.querySelector('.modal'); if (!m || m.classList.contains('leave')) return;
  const done = () => { state.det = null; render(); const f = mFrom && document.querySelector(`[data-det="${mFrom}"],[data-rsel="${mFrom}"]`); if (f) f.focus({ preventScroll: true }); };
  if (calm()) { done(); return; }
  m.classList.add('leave'); setTimeout(done, 200);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && state && state.det != null && view === 'list' && document.querySelector('.modal')) { const c = document.querySelector('.cal:not([hidden]),.sug:not([hidden]),dialog[open],#lgLive:not([hidden])'); if (!c) closeDet(); } });
