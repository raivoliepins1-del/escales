/* LayGo pickers: airport suggestions + calendar. Inserted into app.js scope by build.py */
const P = {
  fr: { sRecent: 'Recherches récentes', sPop: 'Grands départs', sIdeas: 'Idées de destinations', sMatch: 'Aéroports', sNone: 'Aucun aéroport trouvé. Essaie une ville ou un code (ex. NRT).', sHub: 'escale possible', calPrev: 'Mois précédent', calNext: 'Mois suivant', noRet: 'Aller simple', addRet: 'Ajouter un retour', calAria: 'Choisir une date', today: 'Aujourd’hui', nights: n => `${n} nuit${n > 1 ? 's' : ''} sur place` },
  en: { sRecent: 'Recent searches', sPop: 'Big departure cities', sIdeas: 'Destination ideas', sMatch: 'Airports', sNone: 'No airport found. Try a city or a code (e.g. NRT).', sHub: 'layover city', calPrev: 'Previous month', calNext: 'Next month', noRet: 'One way', addRet: 'Add a return', calAria: 'Choose a date', today: 'Today', nights: n => `${n} night${n > 1 ? 's' : ''} at destination` }
};
const PL = () => P[lang];
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
let RN = null, RNl = '';
const region = cc => { try { if (!RN || RNl !== lang) { RN = new Intl.DisplayNames([LOC()], { type: 'region' }); RNl = lang; } return RN.of(cc); } catch (e) { return cc; } };
const IDEAS = ['HND', 'JFK', 'BKK', 'GIG', 'SIN', 'SYD', 'CPT', 'LAX', 'YUL', 'DXB'];
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.4" fill="currentColor"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/* ---------- airport suggestions ---------- */
const sg = document.createElement('div'); sg.className = 'sug'; sg.id = 'sug'; sg.setAttribute('role', 'listbox'); sg.hidden = true; document.body.appendChild(sg);
let sgIn = null, sgIdx = -1, sgItems = [];
function place(pop, anchor, minW) {
  const r = anchor.getBoundingClientRect(), w = Math.max(r.width, minW || 0), vw = document.documentElement.clientWidth;
  let x = r.left + scrollX; if (x + w > scrollX + vw - 12) x = Math.max(scrollX + 12, scrollX + vw - 12 - w);
  pop.style.left = x + 'px'; pop.style.top = (r.bottom + scrollY + 8) + 'px'; pop.style.width = Math.min(w, vw - 24) + 'px';
  const h = pop.offsetHeight; if (h && r.bottom + 8 + h > innerHeight - 8 && r.top - 8 - h > 64) pop.style.top = (r.top + scrollY - 8 - h) + 'px';
}
function score(a, q) {
  if (!q) return 0;
  const c = a.c.toLowerCase(), f = norm(a.city), e = norm(a.cityEN), k = norm(region(a.cc));
  if (c === q) return 100; if (f.startsWith(q) || e.startsWith(q)) return 80 + a.sz;
  if (c.startsWith(q)) return 70; if ((f + ' ' + e).split(/[\s\-']/).some(w => w.startsWith(q))) return 60 + a.sz;
  if (k.startsWith(q)) return 40 + a.sz; if (f.includes(q) || e.includes(q)) return 30 + a.sz; return -1;
}
function sugData(inp) {
  const q = norm(inp.value.replace(/\s*\([A-Z]{3}\)\s*$/, '')), other = code((inp.id === 'from' ? $('#to') : $('#from')).value);
  const all = Escale.list().filter(a => a.c !== other);
  const exact = code(inp.value);
  if (q && !(exact && inp.value === label(A(exact)))) {
    const hits = all.map(a => [a, score(a, q)]).filter(x => x[1] >= 0).sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]);
    return [{ h: PL().sMatch, items: hits }];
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
    g.items.forEach(a => { const i = sgItems.length; sgItems.push(a); h += `<div class="sgo" role="option" id="sgo${i}" data-i="${i}" aria-selected="${i === sgIdx}"><span class="sgi">${g.ico || PIN}</span><span class="sgt"><b>${esc(cn(a))}</b><small>${esc(region(a.cc))}${a.car ? ' · ' + esc(PL().sHub) : ''}</small></span><span class="sgc">${a.c}</span></div>`; });
  });
  sg.innerHTML = h || `<div class="sgn">${esc(PL().sNone)}</div>`;
  sgIn.setAttribute('aria-activedescendant', sgIdx >= 0 ? 'sgo' + sgIdx : '');
}
function sugOpen(inp) { calClose(); sgIn = inp; sgIdx = -1; sugRender(); sg.hidden = false; place(sg, inp, 320); inp.setAttribute('aria-expanded', 'true'); }
function sugClose() { if (sg.hidden) return; sg.hidden = true; if (sgIn) { sgIn.setAttribute('aria-expanded', 'false'); sgIn.removeAttribute('aria-activedescendant'); } sgIn = null; }
function sugPick(i) {
  const a = sgItems[i], inp = sgIn; if (!a || !inp) return;
  inp.value = label(a); sugClose();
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
    else if (e.key === 'Tab' && sgIdx >= 0 && inp.value.trim()) { const a = sgItems[sgIdx]; if (a) inp.value = label(a); sugClose(); }
    else if (e.key === 'Escape') { sugClose(); }
  });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) { if (sgIn === inp) sugClose(); const c = code(inp.value); if (c) inp.value = label(A(c)); } }, 120));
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
    btn.innerHTML = `${CAL}<span class="${v ? '' : 'ph'}">${i === '#date' && v ? `<em class="dpre">${esc(L.outDate)}</em>` : ''}${esc(v ? dLabel(v) : i === '#date' ? L.pickDate : PL().addRet)}</span>${i === '#ret' && v ? `<i class="dclr" role="button" tabindex="-1" aria-label="${esc(PL().noRet)}">×</i>` : ''}`;
    btn.setAttribute('aria-label', `${(btn.closest('label').querySelector('[data-t]') || {}).textContent || ''} ${v ? dfmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, v) : i === '#date' ? L.pickDate : PL().addRet}`);
  });
}
function mkDateBtn(inpSel, btnId) {
  const inp = $(inpSel); inp.type = 'hidden';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dbtn'; b.id = btnId; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
  inp.after(b);
  b.addEventListener('click', e => { if (e.target.closest('.dclr')) { inp.value = ''; syncDates(); inp.dispatchEvent(new Event('change')); calClose(); return; } if (calBtn === b) calClose(); else calOpen(inp, b); });
}
function calOpen(inp, btn) {
  sugClose(); calIn = inp; calBtn = btn; btn.setAttribute('aria-expanded', 'true');
  const base = inp.value || (inp.id === 'ret' && $('#date').value ? addD($('#date').value, 7) : addD(today(), 21));
  calM = mStart(base); calFocus = inp.value || base;
  calRender(); cal.hidden = false; place(cal, btn, document.documentElement.clientWidth > 720 ? 600 : 320);
  const f = cal.querySelector('[data-d="' + calFocus + '"]'); if (f) f.focus({ preventScroll: true });
}
function calClose(back) { if (cal.hidden) return; cal.hidden = true; if (calBtn) { calBtn.setAttribute('aria-expanded', 'false'); if (back) calBtn.focus(); } calIn = calBtn = null; }
const CPC = {};
function calPriceMap(ms, n) {
  const out = {}; if (!calIn) return out;
  let o = code($('#from').value), d = code($('#to').value); if (!o || !d || o === d) return out;
  if (calIn.id === 'ret') [o, d] = [d, o];
  const t0 = today(), min = $('#min').value * 60, op = opts(), key0 = `${o}|${d}|${op.passport}|${op.serene}|${min}|`;
  let lo = Infinity;
  for (let i = 1; i <= n; i++) {
    const s = `${ms.slice(0, 8)}${String(i).padStart(2, '0')}`; if (s < t0) continue;
    const k = key0 + s;
    if (!(k in CPC)) { let best = null; try { const r = Escale.search(o, d, s, op); r.items.forEach(it => { if (it.explore >= min && (best === null || it.price < best)) best = it.price; }); } catch (e) { } CPC[k] = best; }
    if (CPC[k] !== null) { out[s] = { p: CPC[k] }; lo = Math.min(lo, CPC[k]); }
  }
  Object.values(out).forEach(v => { if (v.p <= lo * 1.04) v.lo = true; });
  return out;
}
function monthGrid(ms) {
  const d0 = new Date(ms + 'T00:00:00Z'), y = d0.getUTCFullYear(), m = d0.getUTCMonth();
  const lead = (d0.getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const min = calIn.id === 'ret' ? ($('#date').value || today()) : today(), t0 = today();
  const out = $('#date').value, ret = $('#ret').value, sel = calIn.value;
  let h = `<div class="cm"><div class="cmh">${esc(dfmt({ month: 'long', year: 'numeric' }, ms))}</div><div class="cwk">`;
  for (let i = 0; i < 7; i++) h += `<span>${esc(dfmt({ weekday: 'narrow' }, addD('2024-01-01', i)))}</span>`;
  h += '</div><div class="cgrid" role="grid">' + '<span></span>'.repeat(lead);
  const pr = calPriceMap(ms, n);
  for (let i = 1; i <= n; i++) {
    const s = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`, off = s < min;
    const cls = [s === sel ? 'sel' : '', s === t0 ? 'tod' : '', out && ret && s > out && s < ret ? 'rng' : '', out && ret && s === out ? 'rs' : '', out && ret && s === ret ? 're' : '', calIn.id === 'ret' && s === out ? 'anc' : ''].filter(Boolean).join(' ');
    h += `<button type="button" data-d="${s}" class="${cls}" ${off ? 'disabled' : ''} tabindex="${s === calFocus ? 0 : -1}" aria-pressed="${s === sel}" aria-label="${esc(dfmt({ weekday: 'long', day: 'numeric', month: 'long' }, s))}${!off && pr[s] ? ', ' + esc(eur(pr[s].p)) : ''}">${i}${!off && pr[s] ? `<small class="cpr${pr[s].lo ? ' lo' : ''}">${esc(eur(pr[s].p))}</small>` : ''}</button>`;
  }
  return h + '</div></div>';
}
function calRender() {
  const two = document.documentElement.clientWidth > 720, minM = mStart(calIn.id === 'ret' ? ($('#date').value || today()) : today());
  cal.setAttribute('aria-label', PL().calAria);
  const out = $('#date').value, ret = $('#ret').value;
  const foot = calIn.id === 'ret'
    ? `<div class="cft"><span>${out && ret ? esc(PL().nights(Math.round((Date.parse(ret) - Date.parse(out)) / 864e5))) : ''}</span><button type="button" class="cbt" data-clr>${esc(PL().noRet)}</button></div>`
    : `<div class="cft"><span>${code($('#from').value) && code($('#to').value) ? esc(L.calEst) : esc(L.calHint)}</span><button type="button" class="cbt" data-tod>${esc(PL().today)}</button></div>`;
  cal.innerHTML = `<div class="cnav"><button type="button" class="cnb" data-mv="-1" aria-label="${esc(PL().calPrev)}" ${calM <= minM ? 'disabled' : ''}>‹</button><button type="button" class="cnb" data-mv="1" aria-label="${esc(PL().calNext)}">›</button></div><div class="cms">${monthGrid(calM)}${two ? monthGrid(addM(calM, 1)) : ''}</div>${foot}`;
}
function calSet(s) {
  calIn.value = s;
  if (calIn.id === 'date' && $('#ret').value && $('#ret').value < s) $('#ret').value = '';
  const inp = calIn; syncDates(); calClose(true); inp.dispatchEvent(new Event('change'));
}
cal.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.mv) { calM = addM(calM, +b.dataset.mv); calFocus = calM; calRender(); return; }
  if (b.dataset.d) { calSet(b.dataset.d); return; }
  if ('clr' in b.dataset) { const inp = calIn; inp.value = ''; syncDates(); calClose(true); inp.dispatchEvent(new Event('change')); return; }
  if ('tod' in b.dataset) { calSet(today()); }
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
  if (!cal.hidden && !cal.contains(e.target) && !(calBtn && calBtn.contains(e.target))) calClose();
  if (!sg.hidden && !sg.contains(e.target) && e.target !== sgIn) sugClose();
});
document.addEventListener('focusin', e => { if (!cal.hidden && !cal.contains(e.target) && e.target !== calBtn) calClose(); });
window.addEventListener('resize', () => { if (!sg.hidden && sgIn) place(sg, sgIn, 320); if (!cal.hidden && calBtn) { calRender(); place(cal, calBtn, document.documentElement.clientWidth > 720 ? 600 : 320); } });
mkDateBtn('#date', 'dateB'); mkDateBtn('#ret', 'retB'); syncDates();
const remember = (o, d) => { const r = (S.recent || []).filter(p => !(p[0] === o && p[1] === d)); r.unshift([o, d]); save({ recent: r.slice(0, 6) }); };
