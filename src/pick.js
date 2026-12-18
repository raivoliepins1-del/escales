/* LayGo pickers: airport suggestions + calendar. Inserted into app.js scope by build.py */
const P = {
  fr: { sRecent: 'Recherches récentes', sPop: 'Grands départs', sIdeas: 'Idées de destinations', sMatch: 'Aéroports', sNone: 'Aucun aéroport trouvé. Essaie une ville ou un code (ex. NRT).', sHub: 'escale possible', calPrev: 'Mois précédent', calNext: 'Mois suivant', noRet: 'Aller simple', addRet: 'Ajouter', calAria: 'Choisir les dates', today: 'Aujourd’hui', s1: '1. Choisis ton aller', s2: '2. Choisis ton retour, si tu en veux un', oneW: 'Aller simple, sans retour', ok: 'Valider', edit: 'Modifier l’aller', nights: n => `${n} nuit${n > 1 ? 's' : ''} sur place` },
  en: { sRecent: 'Recent searches', sPop: 'Big departure cities', sIdeas: 'Destination ideas', sMatch: 'Airports', sNone: 'No airport found. Try a city or a code (e.g. NRT).', sHub: 'layover city', calPrev: 'Previous month', calNext: 'Next month', noRet: 'One way', addRet: 'Add', calAria: 'Choose your dates', today: 'Today', s1: '1. Pick your outbound day', s2: '2. Pick your return day, if you want one', oneW: 'One way, no return', ok: 'Done', edit: 'Change the outbound', nights: n => `${n} night${n > 1 ? 's' : ''} at destination` }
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
    return [{ h: PL().sMatch, items: apRows(hits).slice(0, 8) }];
  }
  const groups = [], seen = new Set([other]);
  const rec = (S.recent || []).map(p => A(inp.id === 'from' ? p[0] : p[1])).filter(a => a && !seen.has(a.c) && (seen.add(a.c), 1)).slice(0, 3);
  if (rec.length) groups.push({ h: PL().sRecent, items: rec, ico: CLOCK });
  const pool = inp.id === 'to' ? IDEAS.map(A).filter(Boolean) : all.slice().sort((x, y) => y.sz - x.sz);
  groups.push({ h: inp.id === 'to' ? PL().sIdeas : PL().sPop, items: pool.filter(a => !seen.has(a.c)).slice(0, 6) });
  return groups;
}
function sugRender() {
  const gs = sugData(sgIn); sgItems = []; let h = '';
  gs.forEach(g => {
    if (!g.items.length) return;
    h += `<div class="sgh">${esc(g.h)}</div>`;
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
    btn.innerHTML = `${CAL}<span class="${v ? '' : 'ph'}">${esc(v ? dLabel(v) : i === '#date' ? L.pickDate : PL().addRet)}</span>${i === '#ret' && v ? `<i class="dclr" role="button" tabindex="-1" aria-label="${esc(PL().noRet)}">×</i>` : ''}`;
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
/* Estimates can be far from the real fare, so the calendar never shows a figure: only €, €€ or €€€, from the
   cheapest to the dearest days of this route over the year. Both directions count together, so a day has the
   same mark in the outbound and the return step. */
const CPC = {}, CPR = {};
function calOne(a, b, s, op, min) { let best = null; try { Escale.search(a, b, s, op).items.forEach(it => { if (it.explore >= min && (best === null || it.price < best)) best = it.price; }); } catch (e) { } return best; }
function calLevels(ms, n) {
  const out = {}; if (!calIn) return out;
  const [o, d] = [code($('#from').value), code($('#to').value)].sort(); if (!o || !d || o === d) return out;
  const t0 = today(), min = $('#min').value * 60, op = opts(), key0 = `${o}|${d}|${op.passport}|${op.serene}|${min}|`;
  const at = s => { const k = key0 + s; if (!(k in CPC)) { const v = [calOne(o, d, s, op, min), calOne(d, o, s, op, min)].filter(x => x !== null); CPC[k] = v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; } return CPC[k]; };
  if (!CPR[key0]) { const v = []; for (let i = 3; i < 340; i += 17) { const p = at(addD(t0, i)); if (p !== null) v.push(p); } v.sort((x, y) => x - y); CPR[key0] = v.length > 5 ? [v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]] : [0, 0]; }
  const [a, b] = CPR[key0]; if (!b) return out;
  for (let i = 1; i <= n; i++) { const s = `${ms.slice(0, 8)}${String(i).padStart(2, '0')}`; if (s < t0) continue; const p = at(s); if (p !== null) out[s] = p <= a ? 1 : p <= b ? 2 : 3; }
  return out;
}
function monthGrid(ms) {
  const d0 = new Date(ms + 'T00:00:00Z'), y = d0.getUTCFullYear(), m = d0.getUTCMonth();
  const lead = (d0.getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const min = today(), t0 = min;
  const out = $('#date').value, ret = $('#ret').value, sel = calIn.value;
  let h = `<div class="cm"><div class="cmh">${esc(dfmt({ month: 'long', year: 'numeric' }, ms))}</div><div class="cwk">`;
  for (let i = 0; i < 7; i++) h += `<span>${esc(dfmt({ weekday: 'narrow' }, addD('2024-01-01', i)))}</span>`;
  h += '</div><div class="cgrid" role="grid">' + '<span></span>'.repeat(lead);
  const pr = calLevels(ms, n);
  for (let i = 1; i <= n; i++) {
    const s = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`, off = s < min;
    const cls = [s === sel ? 'sel' : '', s === t0 ? 'tod' : '', out && ret && s > out && s < ret ? 'rng' : '', out && ret && s === out ? 'rs' : '', out && ret && s === ret ? 're' : '', out && s === out ? 'isO' : '', ret && s === ret ? 'isR' : ''].filter(Boolean).join(' ');
    h += `<button type="button" data-d="${s}" class="${cls}" ${off ? 'disabled' : ''} tabindex="${s === calFocus ? 0 : -1}" aria-pressed="${s === sel}" aria-label="${esc(dfmt({ weekday: 'long', day: 'numeric', month: 'long' }, s))}${!off && pr[s] ? ', ' + esc(L.calLv[pr[s] - 1]) : ''}">${i}${!off && pr[s] ? `<small class="cpr" aria-hidden="true">${'€'.repeat(pr[s])}</small>` : ''}</button>`;
  }
  return h + '</div></div>';
}
function calRender() {
  const two = document.documentElement.clientWidth > 720, minM = mStart(today()), isR = calIn.id === 'ret';
  cal.setAttribute('aria-label', PL().calAria);
  const out = $('#date').value, ret = $('#ret').value;
  const nN = out && ret ? PL().nights(Math.round((Date.parse(ret) - Date.parse(out)) / 864e5)) : '';
  const foot = `<div class="cft"><span>${nN ? esc(nN) : code($('#from').value) && code($('#to').value) ? esc(L.calEst) : esc(L.calHint)}</span>${out ? `<span class="cfa">${isR || ret ? `<button type="button" class="cbt" data-clr>${esc(PL().oneW)}</button>` : ''}<button type="button" class="cbt pri" data-ok>${esc(PL().ok)}</button></span>` : ''}</div>`;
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
