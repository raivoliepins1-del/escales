/* LayGo pickers: airport suggestions + calendar. Inserted into app.js scope by build.py */
const P = {
  fr: { sRecent: 'Recherches récentes', sPop: 'Grands départs', sIdeas: 'Idées de destinations', sMatch: 'Aéroports', sNone: 'Celui‑là n’est pas encore sur LayGo. Essaie une grande ville à côté.', sHub: 'escale possible', calPrev: 'Mois précédent', calNext: 'Mois suivant', noRet: 'Aller simple', addRet: 'Ajouter', calAria: 'Choisir les dates', today: 'Aujourd’hui', s1: '1. Choisis ton aller', s2: '2. Choisis ton retour, si tu en veux un', oneW: 'Aller simple, sans retour', ok: 'Valider', edit: 'Modifier l’aller', nights: n => `${n} nuit${n > 1 ? 's' : ''} sur place` },
  en: { sRecent: 'Recent searches', sPop: 'Big departure cities', sIdeas: 'Destination ideas', sMatch: 'Airports', sNone: 'This one is not on LayGo yet. Try a big city nearby.', sHub: 'layover city', calPrev: 'Previous month', calNext: 'Next month', noRet: 'One way', addRet: 'Add', calAria: 'Choose your dates', today: 'Today', s1: '1. Pick your outbound day', s2: '2. Pick your return day, if you want one', oneW: 'One way, no return', ok: 'Done', edit: 'Change the outbound', nights: n => `${n} night${n > 1 ? 's' : ''} at destination` }
};
const PL = () => P[lang];
/* the rows of the list: a city with several airports first as a whole, then each airport alone */
const apRows = l => l.flatMap(a => apAll(a) ? [a, ...apSame(a).map(b => ({ ...b, only: true }))] : apSame(a).length > 1 ? [{ ...a, only: true }] : [a]).filter((a, i, all) => all.findIndex(b => b.c === a.c && !b.only === !a.only) === i);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
let RN = null, RNl = '';
const region = cc => { try { if (!RN || RNl !== lang) { RN = new Intl.DisplayNames([LOC()], { type: 'region' }); RNl = lang; } return RN.of(cc); } catch (e) { return cc; } };
const IDEAS = ['HND', 'JFK', 'BKK', 'GIG', 'SIN', 'SYD', 'CPT', 'LAX', 'YUL', 'DXB'];
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.4" fill="currentColor"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/* ---------- airport suggestions ---------- */
const sg = document.createElement('div'); sg.className = 'sug'; sg.id = 'sug'; sg.setAttribute('role', 'listbox'); sg.hidden = true; document.body.appendChild(sg);
let sgIn = null, sgIdx = -1, sgItems = [];
/* opens right against the field, under it or above it. It is called again each time the list changes size,
   so a short list above the field stays next to it instead of hanging higher up */
function place(pop, anchor, minW, fit) {
  const r = anchor.getBoundingClientRect(), w = Math.max(r.width, minW || 0), vw = document.documentElement.clientWidth;
  let x = r.left + scrollX; if (x + w > scrollX + vw - 12) x = Math.max(scrollX + 12, scrollX + vw - 12 - w);
  pop.style.left = x + 'px'; pop.style.width = Math.min(w, vw - 24) + 'px'; pop.style.maxHeight = '';
  const h = pop.offsetHeight, under = innerHeight - r.bottom - 16, over = r.top - 76;
  if (pop._up == null) pop._up = h > under && over > under;
  if (fit) pop.style.maxHeight = Math.max(150, Math.min(420, pop._up ? over : Math.max(under, 220))) + 'px';
  pop.style.top = (pop._up ? r.top + scrollY - 8 - pop.offsetHeight : r.bottom + scrollY + 8) + 'px';
}
function score(a, q) {
  if (!q) return 0;
  const c = a.c.toLowerCase(), f = norm(a.city), e = norm(a.cityEN), k = norm(region(a.cc));
  if (c === q) return 100; if (f.startsWith(q) || e.startsWith(q)) return 80 + a.sz;
  if (c.startsWith(q)) return 70; if ((f + ' ' + e).split(/[\s\-']/).some(w => w.startsWith(q))) return 60 + a.sz;
  if (k.startsWith(q)) return 40 + a.sz; if (f.includes(q) || e.includes(q)) return 30 + a.sz; return -1;
}
function sugData(inp) {
  const q = norm(noDC(inp.value).replace(/\s*\([A-Z]{3}\)\s*$/, '')), other = code((inp.id === 'from' ? $('#to') : $('#from')).value);
  const all = Escale.list().filter(a => a.c !== other);
  const exact = code(inp.value);
  if (q && !(exact && inp.value === relabel(inp.value))) {
    const hits = all.map(a => [a, score(a, q)]).filter(x => x[1] >= 0).sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]);
    const nt = hits.length ? null : nearTown(q); if (nt) return [{ h: CL().noFrom(nt.n, cn(nt.l[0])), items: nt.l, long: 1 }];
    return [{ h: PL().sMatch, items: apRows(hits).slice(0, 8) }];
  }
  const groups = [], seen = new Set([other]);
  const rec = (S.recent || []).map(p => A(inp.id === 'from' ? p[0] : p[1])).filter(a => a && !seen.has(a.c) && (seen.add(a.c), 1)).slice(0, 3);
  if (rec.length) groups.push({ h: PL().sRecent, items: rec, ico: CLOCK });
  const pool = inp.id === 'to' ? IDEAS.map(A).filter(Boolean) : all.slice().sort((x, y) => y.sz - x.sz);
  groups.push({ h: inp.id === 'to' ? PL().sIdeas : PL().sPop, items: pool.filter(a => !seen.has(a.c)).slice(0, 6) });
  return groups;
}
/* towns people type that have no flights here, with their place on the map */
const TOWNS = 'Aberdeen 57.2 -2.2|Annecy 45.9 6.1|Angers 47.5 -0.6|Antwerp 51.2 4.4|Bath 51.4 -2.4|Belfast 54.6 -5.9|Biarritz 43.5 -1.5|Birmingham 52.5 -1.7|Blackpool 53.8 -3|Bologna 44.5 11.3|Bonn 50.7 7.1|Boulogne 50.7 1.6|Bournemouth 50.8 -1.9|Bradford 53.8 -1.8|Bremen 53 8.8|Brest 48.4 -4.5|Brighton 50.8 -0.1|Bristol 51.4 -2.6|Bruges 51.2 3.2|Caen 49.2 -0.4|Calais 50.9 1.9|Cambridge 52.2 0.1|Canterbury 51.3 1.1|Cardiff 51.5 -3.2|Chester 53.2 -2.9|Clermont Ferrand 45.8 3.1|Cologne 50.9 7|Cork 51.9 -8.5|Coventry 52.4 -1.5|Derby 52.9 -1.5|Dijon 47.3 5|Dortmund 51.5 7.5|Dresden 51 13.7|Dundee 56.5 -3|Durham 54.8 -1.6|Düsseldorf 51.2 6.8|Eindhoven 51.4 5.5|Essex 51.8 0.6|Exeter 50.7 -3.5|Galway 53.3 -9.1|Ghent 51.1 3.7|Glasgow 55.9 -4.3|Gloucester 51.9 -2.2|Grenoble 45.2 5.7|Hanover 52.4 9.7|Hull 53.7 -0.3|Inverness 57.5 -4.2|Kent 51.3 0.7|Lancaster 54 -2.8|La Rochelle 46.2 -1.2|Le Havre 49.5 0.1|Le Mans 48 0.2|Leeds 53.8 -1.5|Leicester 52.6 -1.1|Leipzig 51.3 12.4|Lille 50.6 3.1|Limerick 52.7 -8.6|Limoges 45.8 1.3|Lincoln 53.2 -0.5|Liverpool 53.4 -3|Loughborough 52.8 -1.2|Maastricht 50.8 5.7|Metz 49.1 6.2|Montpellier 43.6 3.9|Mulhouse 47.7 7.3|Nancy 48.7 6.2|Nantes 47.2 -1.6|Newcastle 55 -1.6|Nîmes 43.8 4.4|Northampton 52.2 -0.9|Norwich 52.6 1.3|Nottingham 53 -1.1|Nuremberg 49.5 11.1|Orléans 47.9 1.9|Oxford 51.8 -1.3|Pau 43.3 -0.4|Perpignan 42.7 2.9|Pisa 43.7 10.4|Plymouth 50.4 -4.1|Poitiers 46.6 0.3|Portsmouth 50.8 -1.1|Quimper 48 -4.1|Reading 51.5 -1|Reims 49.3 4|Rennes 48.1 -1.7|Rotterdam 51.9 4.5|Rouen 49.4 1.1|Saint Étienne 45.4 4.4|Saint Andrews 56.3 -2.8|Sheffield 53.4 -1.5|Southampton 50.9 -1.4|Southend 51.6 0.7|Stirling 56.1 -3.9|Strasbourg 48.6 7.8|Stuttgart 48.8 9.2|Swansea 51.6 -3.9|Toulon 43.1 5.9|Tours 47.4 0.7|Turin 45.1 7.7|Utrecht 52.1 5.1|Valence 44.9 4.9|Versailles 48.8 2.1|Warwick 52.3 -1.6|York 54 -1.1|Kyoto 35 135.8|Chiang Mai 18.8 99|Phuket 7.9 98.3|Krabi 8.1 98.9|Koh Samui 9.5 100.1|Pattaya 12.9 100.9|Siem Reap 13.4 103.9|Luang Prabang 19.9 102.1|Hue 16.5 107.6|Hoi An 15.9 108.3|Lombok -8.6 116.3|Ubud -8.5 115.3|Goa 15.5 73.8|Jaipur 26.9 75.8|Agra 27.2 78|Pokhara 28.2 84|Hiroshima 34.4 132.5|Nara 34.7 135.8|Cairns -16.9 145.8|Gold Coast -28 153.4|Queenstown -45 168.7|Cusco -13.5 -72|Cancun 21 -86.9|Tulum 20.2 -87.5|San Diego 32.7 -117.2|Philadelphia 40 -75.2|Austin 30.3 -97.7|Nashville 36.2 -86.8|New Orleans 30 -90.1|Quebec 46.8 -71.2|Ottawa 45.4 -75.7|Zanzibar -6.2 39.2|Marrakech 31.6 -8|Agadir 30.4 -9.6'.split('|').map(x => { const m = x.match(/^(.+?) (-?[\d.]+) (-?[\d.]+)$/); return { n: m[1], lat: +m[2], lon: +m[3] }; });
const flatN = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
function nearTown(q) {
  const k = flatN(q); if (k.length < 3) return null; const t_ = TOWNS.find(x => flatN(x.n) === k) || (k.length > 3 && TOWNS.find(x => flatN(x.n).startsWith(k))); if (!t_) return null;
  const l = Escale.list().map(a => [a, Escale.km(a, t_)]).sort((x, y) => x[1] - y[1]).slice(0, 3).filter((x, i, m) => x[1] < 450 && (i === 0 || x[1] < Math.max(120, m[0][1] * 1.8))).map(x => x[0]);
  return l.length ? { n: t_.n, l: l.filter((a, i) => l.findIndex(b => cn(b) === cn(a)) === i) } : null;
}
function sugRender() {
  const gs = sugData(sgIn); sgItems = []; let h = '';
  gs.forEach(g => {
    if (!g.items.length) return;
    h += `<div class="sgh${g.long ? ' long' : ''}">${esc(g.h)}</div>`;
    g.items.forEach(a => { const i = sgItems.length; sgItems.push(a); h += `<div class="sgo" role="option" id="sgo${i}" data-i="${i}" aria-selected="${i === sgIdx}"><span class="sgi">${g.ico || PIN}</span><span class="sgt"><b>${esc(a.only ? apSign(a.c).replace(/ \(.*$/, '') : cn(a))}</b><small>${esc(region(a.cc))}${apAll(a) ? ', ' + esc(L.allAp) : ''}${a.car ? ' · ' + esc(PL().sHub) : ''}</small></span><span class="sgc" style="${cityCss(a.c)}">${apAll(a) ? apSame(a).map(b => b.c).concat(APX[a.c] || []).join(' ') : a.c}</span></div>`; });
  });
  sg.innerHTML = h || `<div class="sgn">${esc(PL().sNone)}</div>`;
  sgIn.setAttribute('aria-activedescendant', sgIdx >= 0 ? 'sgo' + sgIdx : '');
  if (!sg.hidden) place(sg, sgIn, 320, true);
}
function sugOpen(inp) { calClose(); sgIn = inp; sgIdx = -1; sg._up = null; sugRender(); sg.hidden = false; place(sg, inp, 320, true); inp.setAttribute('aria-expanded', 'true'); }
function sugClose() { if (sg.hidden) return; sg.hidden = true; if (sgIn) { sgIn.setAttribute('aria-expanded', 'false'); sgIn.removeAttribute('aria-activedescendant'); } sgIn = null; }
function sugPick(i) {
  const a = sgItems[i], inp = sgIn; if (!a || !inp) return;
  inp.value = label(A(a.c), a.only); sugClose();
  if (inp.id === 'from') { $('#to').focus(); } else { heroSync($('#toW')); const b = $('#dateB'); if (b) b.focus(); }
}
['#from', '#to'].forEach(s => {
  const inp = $(s);
  inp.removeAttribute('list'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-autocomplete', 'list'); inp.setAttribute('aria-controls', 'sug'); inp.setAttribute('aria-expanded', 'false'); inp.spellcheck = false;
  inp.addEventListener('focus', () => { sugOpen(inp); setTimeout(() => inp.select(), 0); });
  inp.addEventListener('input', () => { if (sgIn !== inp) sugOpen(inp); else { sgIdx = 0; sugRender(); } });
  inp.addEventListener('keydown', e => {
    if (sg.hidden) { if (e.key === 'ArrowDown') { sugOpen(inp); e.preventDefault(); } return; }
    if (e.key === 'ArrowDown') { sgIdx = Math.min(sgItems.length - 1, sgIdx + 1); sugRender(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sgIdx = Math.max(0, sgIdx - 1); sugRender(); e.preventDefault(); }
    else if (e.key === 'Enter' && sgIdx >= 0) { sugPick(sgIdx); e.preventDefault(); }
    else if (e.key === 'Tab' && sgIdx >= 0 && inp.value.trim()) { const a = sgItems[sgIdx]; if (a) inp.value = label(A(a.c), a.only); sugClose(); }
    else if (e.key === 'Escape') { sugClose(); }
  });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) { if (sgIn === inp) sugClose(); inp.value = relabel(inp.value); } }, 120));
});
sg.addEventListener('mousedown', e => e.preventDefault());
sg.addEventListener('click', e => { const o = e.target.closest('.sgo'); if (o) sugPick(+o.dataset.i); });
sg.addEventListener('mousemove', e => { const o = e.target.closest('.sgo'); if (o && +o.dataset.i !== sgIdx) { sgIdx = +o.dataset.i; sg.querySelectorAll('.sgo').forEach(x => x.setAttribute('aria-selected', x === o)); } });

/* ---------- calendar ---------- */
const cal = document.createElement('div'); cal.className = 'cal'; cal.setAttribute('role', 'dialog'); cal.hidden = true; document.body.appendChild(cal);
let calIn = null, calBtn = null, calM = null, calFocus = null;
const iso = d => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
const addD = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const mStart = s => s.slice(0, 7) + '-01';
const addM = (s, n) => { const d = new Date(mStart(s) + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return iso(d); };
const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
function dLabel(v) { return v ? dfmt({ weekday: 'short', day: 'numeric', month: 'short' }, v) : ''; }
function syncDates() {
  [['#date', '#dateB'], ['#ret', '#retB']].forEach(([i, b]) => {
    const inp = $(i), btn = $(b); if (!btn) return; const v = inp.value;
    btn.innerHTML = `${CAL}<span class="${v ? '' : 'ph'}">${esc(v ? dLabel(v) : i === '#date' ? 'Date' : PL().addRet)}</span>${i === '#ret' && v ? `<i class="dclr" role="button" tabindex="-1" aria-label="${esc(PL().noRet)}">×</i>` : ''}`;
    btn.setAttribute('aria-label', `${(btn.closest('label').querySelector('[data-t]') || {}).textContent || ''} ${v ? dfmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, v) : i === '#date' ? L.pickDate : PL().addRet}`);
  });
}
function mkDateBtn(inpSel, btnId) {
  const inp = $(inpSel); inp.type = 'hidden';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dbtn'; b.id = btnId; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
  inp.after(b);
  b.addEventListener('click', e => { if (e.target.closest('.dclr')) { inp.value = ''; syncDates(); if (cal.hidden) inp.dispatchEvent(new Event('change')); else calClose(); return; } if (calBtn === b) calClose(); else if (calBtn) calStep(inp, b); else calOpen(inp, b); });
}
/* one calendar for both dates: the first click is the outbound, the second one the return. The search runs once, when it closes. */
let calWas = '';
const calPlace = () => place(cal, $('#dW'), document.documentElement.clientWidth > 720 ? 600 : 320), calNow = () => $('#date').value + '|' + $('#ret').value;
function calOpen(inp, btn) {
  sugClose(); calWas = calNow(); cal._up = null; cal.hidden = false;
  calStep(inp.id === 'ret' && !$('#date').value ? $('#date') : inp, btn);
  const low = cal.getBoundingClientRect().bottom - innerHeight + 12; if (low > 0) scrollBy({ top: low, behavior: calm() ? 'auto' : 'smooth' });
}
function calStep(inp, btn, stay) {
  if (inp.id === 'ret' && !$('#date').value) inp = $('#date');
  calIn = inp; calBtn = $(inp.id === 'ret' ? '#retB' : '#dateB'); ['#dateB', '#retB'].forEach(b => $(b).setAttribute('aria-expanded', $(b) === calBtn));
  const base = inp.value || (inp.id === 'ret' ? addD($('#date').value, 7) : addD(today(), 21));
  calFocus = inp.value || (stay ? $('#date').value : base); if (!stay) calM = mStart(base);
  calRender(); const f = cal.querySelector('[data-d="' + calFocus + '"]'); if (f) f.focus({ preventScroll: true });
}
function calClose(back) {
  if (cal.hidden) return; cal.hidden = true; ['#dateB', '#retB'].forEach(b => $(b).setAttribute('aria-expanded', 'false')); if (calBtn && back) calBtn.focus({ preventScroll: true }); calIn = calBtn = null;
  if (calNow() !== calWas) { calWas = calNow(); $('#date').dispatchEvent(new Event('change')); }
}
function monthGrid(ms) {
  const d0 = new Date(ms + 'T00:00:00Z'), y = d0.getUTCFullYear(), m = d0.getUTCMonth();
  const lead = (d0.getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const min = today(), t0 = min;
  const out = $('#date').value, ret = $('#ret').value, sel = calIn.value;
  let h = `<div class="cm"><div class="cmh">${esc(dfmt({ month: 'long', year: 'numeric' }, ms))}</div><div class="cwk">`;
  for (let i = 0; i < 7; i++) h += `<span>${esc(dfmt({ weekday: 'narrow' }, addD('2024-01-01', i)))}</span>`;
  h += '</div><div class="cgrid" role="grid">' + '<span></span>'.repeat(lead);
  for (let i = 1; i <= n; i++) {
    const s = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`, off = s < min;
    const cls = [s === sel ? 'sel' : '', s === t0 ? 'tod' : '', out && ret && s > out && s < ret ? 'rng' : '', out && ret && s === out ? 'rs' : '', out && ret && s === ret ? 're' : '', out && s === out ? 'isO' : '', ret && s === ret ? 'isR' : ''].filter(Boolean).join(' ');
    h += `<button type="button" data-d="${s}" class="${cls}" ${off ? 'disabled' : ''} tabindex="${s === calFocus ? 0 : -1}" aria-pressed="${s === sel}" aria-label="${esc(dfmt({ weekday: 'long', day: 'numeric', month: 'long' }, s))}">${i}</button>`;
  }
  return h + '</div></div>';
}
function calRender() {
  const two = document.documentElement.clientWidth > 720, minM = mStart(today()), isR = calIn.id === 'ret';
  cal.setAttribute('aria-label', PL().calAria);
  const out = $('#date').value, ret = $('#ret').value;
  const nN = out && ret ? PL().nights(Math.round((Date.parse(ret) - Date.parse(out)) / 864e5)) : '';
  const foot = `<div class="cft"><span>${esc(nN)}</span>${out ? `<span class="cfa">${isR || ret ? `<button type="button" class="cbt" data-clr>${esc(PL().oneW)}</button>` : ''}<button type="button" class="cbt pri" data-ok>${esc(PL().ok)}</button></span>` : ''}</div>`;
  const tab = (k, lab, v, on) => `<button type="button" class="cst" data-step="${k}" aria-pressed="${on}"${k === 'ret' && !out ? ' disabled' : ''}><small>${esc(lab)}</small><b>${esc(v ? dLabel(v) : k === 'ret' ? PL().addRet : L.pickDate)}</b></button>`;
  const steps = `<div class="csts">${tab('date', L.outDate, out, !isR)}<i aria-hidden="true">→</i>${tab('ret', L.retDate, ret, isR)}</div><p class="csh" aria-live="polite">${esc(isR ? PL().s2 : PL().s1)}</p>`;
  cal.innerHTML = `${steps}<div class="cmw"><div class="cnav"><button type="button" class="cnb" data-mv="-1" aria-label="${esc(PL().calPrev)}" ${calM <= minM ? 'disabled' : ''}>‹</button><button type="button" class="cnb" data-mv="1" aria-label="${esc(PL().calNext)}">›</button></div><div class="cms">${monthGrid(calM)}${two ? monthGrid(addM(calM, 1)) : ''}</div></div>${foot}`;
  calPlace();
}
function calSet(s) {
  const out = $('#date').value;
  /* in the return step, a day before the outbound means the outbound moves */
  if (calIn.id === 'date' || s < out) { $('#date').value = s; if ($('#ret').value && $('#ret').value < s) $('#ret').value = ''; syncDates(); calStep($('#ret'), null, true); return; }
  $('#ret').value = s; syncDates(); calRender(); clearTimeout(calSet.t); calSet.t = setTimeout(() => calClose(true), 420);
}
cal.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.mv) { calM = addM(calM, +b.dataset.mv); calFocus = calM; calRender(); return; }
  if (b.dataset.d) { calSet(b.dataset.d); return; }
  if (b.dataset.step) { calStep($('#' + b.dataset.step)); return; }
  if ('clr' in b.dataset) { $('#ret').value = ''; syncDates(); calClose(true); return; }
  if ('ok' in b.dataset) calClose(true);
});
cal.addEventListener('keydown', e => {
  const b = e.target.closest('[data-d]'); if (e.key === 'Escape') { calClose(true); e.preventDefault(); return; }
  if (!b) return;
  const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (mv || e.key === 'PageUp' || e.key === 'PageDown') {
    e.preventDefault();
    let s = mv ? addD(b.dataset.d, mv) : addM(b.dataset.d, e.key === 'PageUp' ? -1 : 1).slice(0, 8) + b.dataset.d.slice(8);
    const vis = [...cal.querySelectorAll('[data-d]')].map(x => x.dataset.d);
    if (!vis.includes(s)) { calM = mStart(s); }
    calFocus = s; calRender(); const f = cal.querySelector('[data-d="' + s + '"]'); if (f && !f.disabled) f.focus(); else { const g = cal.querySelector('[data-d]:not([disabled])'); if (g) g.focus(); }
  }
});
document.addEventListener('mousedown', e => {
  if (!cal.hidden && !cal.contains(e.target) && !$('#dW').contains(e.target)) calClose();
  if (!sg.hidden && !sg.contains(e.target) && e.target !== sgIn) sugClose();
});
document.addEventListener('focusin', e => { if (!cal.hidden && !cal.contains(e.target) && !$('#dW').contains(e.target)) calClose(); });
window.addEventListener('resize', () => { if (!sg.hidden && sgIn) { sg._up = null; place(sg, sgIn, 320, true); } if (!cal.hidden && calBtn) { cal._up = null; calRender(); } });
addEventListener('scroll', () => { if (!sg.hidden && sgIn) place(sg, sgIn, 320, true); if (!cal.hidden && calBtn) calPlace(); }, { passive: true });
mkDateBtn('#date', 'dateB'); mkDateBtn('#ret', 'retB'); syncDates();
const remember = (o, d) => { const r = (S.recent || []).filter(p => !(p[0] === o && p[1] === d)); r.unshift([o, d]); save({ recent: r.slice(0, 6) }); };
/* while the return is being picked, the days between the two dates light up under the mouse */
cal.addEventListener('mouseover', e => { const b = e.target.closest('[data-d]'), o = $('#date').value; if (!calIn || calIn.id !== 'ret' || !b || $('#ret').value) return; cal.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('hov', x.dataset.d > o && x.dataset.d <= b.dataset.d)); });
