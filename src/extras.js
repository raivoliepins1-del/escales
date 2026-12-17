/* LayGo extras: ticket check, weather, map, sticky bar. Inserted into app.js scope by build.py */
const X = {
  fr: {
    tkOne: 'Un seul billet : correspondance protégée', tkAlly: n => `Compagnies partenaires (${n}) : souvent un seul billet`, tkMix: 'Deux compagnies : vérifie que c’est un seul billet', tkRisk: 'billet à vérifier',
    tkOneT: 'Les deux vols sont assurés par la même compagnie, donc un seul billet. Si le premier a du retard, elle doit te replacer sur le suivant.',
    tkAllyT: n => `Ces deux compagnies sont dans la même alliance (${n}). Elles vendent souvent les deux vols sur une seule réservation, mais pas toujours. Vérifie avant de payer.`,
    tkMixT: 'Deux compagnies sans alliance commune. Si ce sont deux billets séparés et que le premier vol a du retard, la deuxième compagnie n’a pas à te replacer. Avant de payer, vérifie sur la page de réservation qu’il s’agit d’une seule réservation ou d’une garantie de correspondance.',
    wxH: 'Météo en ville', wxF: 'Prévision', wxT: y => `Météo type, même jour en ${y}`, wxNo: 'Météo indisponible pour le moment.', wxLoad: 'Météo en cours de chargement…',
    k: { clear: 'ciel dégagé', cloud: 'nuageux', fog: 'brouillard', rain: 'pluie probable', snow: 'neige', storm: 'orages' },
    rainP: p => `risque de pluie ${p} %`, rainH: h => h ? `${h} h de pluie` : 'pas de pluie', src: 'Données Open‑Meteo',
    mapH: 'Aéroport → centre', mapL: (m, k) => `≈ ${m} en transports · ${k} km`, mapAir: 'Aéroport', mapCen: 'Centre', mapStops: n => `${n} étapes de ta balade`, mapAria: c => `Carte de ${c} : aéroport, centre et balade`,
    wxLine: w => `- Météo ${w.typ ? 'habituelle à cette date' : 'prévue'} : ${w.lo} à ${w.hi} °C, ${X.fr.k[w.k]}${w.p != null ? `, risque de pluie ${w.p} %` : ''}. S’il risque de pleuvoir, privilégie les lieux couverts.`
  },
  en: {
    tkOne: 'Single ticket: protected connection', tkAlly: n => `Partner airlines (${n}): usually one ticket`, tkMix: 'Two airlines: check it is one ticket', tkRisk: 'check the ticket',
    tkOneT: 'Both flights are run by the same airline, so it is one ticket. If the first one is late, they must rebook you on the next flight.',
    tkAllyT: n => `Both airlines are in the same alliance (${n}). They often sell both flights on one booking, but not always. Check before you pay.`,
    tkMixT: 'Two airlines with no shared alliance. If these are two separate tickets and the first flight is late, the second airline does not have to rebook you. Before you pay, check on the booking page that it is one booking or comes with a connection guarantee.',
    wxH: 'Weather in town', wxF: 'Forecast', wxT: y => `Typical weather, same day in ${y}`, wxNo: 'Weather not available right now.', wxLoad: 'Loading the weather…',
    k: { clear: 'clear sky', cloud: 'cloudy', fog: 'fog', rain: 'rain likely', snow: 'snow', storm: 'storms' },
    rainP: p => `${p}% chance of rain`, rainH: h => h ? `${h}h of rain` : 'no rain', src: 'Data by Open‑Meteo',
    mapH: 'Airport → centre', mapL: (m, k) => `≈ ${m} by public transport · ${k} km`, mapAir: 'Airport', mapCen: 'Centre', mapStops: n => `${n} stops on your walk`, mapAria: c => `Map of ${c}: airport, centre and walk`,
    wxLine: w => `- ${w.typ ? 'Usual weather on this date' : 'Forecast'}: ${w.lo} to ${w.hi} °C, ${X.en.k[w.k]}${w.p != null ? `, ${w.p}% chance of rain` : ''}. If rain is likely, favour covered places.`
  }
};
const XL = () => X[lang];

/* ---------- 1. single ticket or not ---------- */
const ALLY = {
  'Star Alliance': ['lufthansa', 'swiss', 'austrian', 'brussels airlines', 'lot', 'tap', 'turkish', 'united', 'air canada', 'singapore airlines', 'ana', 'all nippon', 'thai', 'eva air', 'air china', 'asiana', 'ethiopian', 'egyptair', 'avianca', 'copa', 'air india', 'aegean', 'croatia', 'shenzhen', 'south african', 'air new zealand'],
  'oneworld': ['british airways', 'iberia', 'american airlines', 'qatar', 'cathay', 'japan airlines', 'qantas', 'finnair', 'alaska', 'royal jordanian', 'malaysia airlines', 'srilankan', 'royal air maroc', 'fiji airways', 'oman air'],
  'SkyTeam': ['air france', 'klm', 'delta', 'korean air', 'china eastern', 'kenya airways', 'saudia', 'aeromexico', 'aeroméxico', 'ita airways', 'vietnam airlines', 'garuda', 'china airlines', 'middle east airlines', 'aerolineas argentinas', 'air europa', 'virgin atlantic', 'xiamen', 'tarom', 'scandinavian', 'sas']
};
const ally = n => { n = norm(n); for (const [k, v] of Object.entries(ALLY)) if (v.some(x => n === x || n.startsWith(x + ' ') || n.includes(x))) return k; return null; };
function ticket(it) {
  if (!it.real) return { k: 'one' };
  if (it.trip) return { k: it.trip.sep ? 'mix' : 'one' };
  const [a, b] = it.legs, ca = norm(a.car), cb = norm(b.car);
  if (ca && ca === cb) return { k: 'one' };
  const x = ally(a.car), y = ally(b.car);
  if (x && x === y) return { k: 'ally', n: x };
  return { k: 'mix' };
}
function tkBadge(it) {
  const T = ticket(it), x = XL();
  if (it.trip && it.trip.sep) return `<span class="badge warn tip" tabindex="0" data-tip="${esc(TW().sepT)}">! ${esc(TW().sep)}</span>`;
  if (T.k === 'one') return `<span class="badge tip" tabindex="0" data-tip="${esc(x.tkOneT)}">${esc(x.tkOne)}</span>`;
  if (T.k === 'ally') return `<span class="badge tip" tabindex="0" data-tip="${esc(x.tkAllyT(T.n))}">${esc(x.tkAlly(T.n))}</span>`;
  return `<span class="badge warn tip" tabindex="0" data-tip="${esc(x.tkMixT)}">! ${esc(x.tkMix)}</span>`;
}

/* ---------- 2. weather (Open-Meteo, no key) ---------- */
const WXC = {};
const wcat = c => c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? 'rain' : c === 45 || c === 48 ? 'fog' : c >= 2 ? 'cloud' : 'clear';
const ymd = ms => new Date(ms).toISOString().slice(0, 10);
function wxFetch(H, s0, s1) {
  const key = H.c + '|' + Math.floor(s0 / 36e5) + '|' + Math.ceil(s1 / 36e5);
  if (WXC[key]) return WXC[key];
  const typ = s1 > Date.now() + 15 * 864e5;
  let a = s0, b = s1, shift = 0, url;
  const ll = `latitude=${H.lat.toFixed(3)}&longitude=${H.lon.toFixed(3)}&timezone=GMT`;
  if (typ) {
    const d0 = ymd(s0), py = d0.replace(/^\d{4}/, y => String(+y - 1)).replace(/-02-29$/, '-02-28');
    shift = Date.parse(d0 + 'T00:00:00Z') - Date.parse(py + 'T00:00:00Z'); a -= shift; b -= shift;
    url = `https://archive-api.open-meteo.com/v1/archive?${ll}&start_date=${ymd(a)}&end_date=${ymd(b)}&hourly=temperature_2m,precipitation,weather_code`;
  } else {
    url = `https://api.open-meteo.com/v1/forecast?${ll}&start_date=${ymd(a)}&end_date=${ymd(b)}&hourly=temperature_2m,precipitation_probability,weather_code`;
  }
  const wk = 'laygo_wx:' + url; let hit = null; try { const c = JSON.parse(localStorage.getItem(wk) || 'null'); if (c && Date.now() - c.t < 3 * 36e5) hit = c.j; } catch (e) { }
  const p = (hit ? Promise.resolve(hit) : fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }).then(r => r.ok ? r.json() : null).then(j => { if (j) { try { localStorage.setItem(wk, JSON.stringify({ t: Date.now(), j })); } catch (e) { } } return j; })).then(j => {
    const h = j && j.hourly; if (!h || !Array.isArray(h.time)) return null;
    const rows = h.time.map((tm, i) => ({ ms: Date.parse(tm + ':00Z'), t: h.temperature_2m[i], c: h.weather_code[i], p: (h.precipitation_probability || [])[i], mm: (h.precipitation || [])[i] }))
      .filter(r => r.ms >= a - 18e5 && r.ms <= b + 18e5 && typeof r.t === 'number');
    if (!rows.length) return null;
    const n = {}; rows.forEach(r => { const k = wcat(r.c); n[k] = (n[k] || 0) + 1; });
    const share = k => (n[k] || 0) / rows.length;
    const k = n.storm ? 'storm' : share('snow') >= .25 ? 'snow' : share('rain') >= .25 ? 'rain' : share('fog') >= .5 ? 'fog' : (n.clear || 0) >= (n.cloud || 0) ? 'clear' : 'cloud';
    const ts = rows.map(r => r.t), pp = rows.map(r => r.p).filter(x => typeof x === 'number');
    return { lo: Math.round(Math.min(...ts)), hi: Math.round(Math.max(...ts)), k, typ, yr: new Date(a).getUTCFullYear(),
      p: !typ && pp.length ? Math.round(Math.max(...pp) / 10) * 10 : null, rh: typ ? rows.filter(r => (r.mm || 0) >= .2).length : null };
  }).catch(() => null);
  WXC[key] = p; p.then(v => { if (!v) setTimeout(() => { if (WXC[key] === p) delete WXC[key]; }, 60000); });
  return p;
}
const WXI = {
  clear: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>',
  cloud: '<path d="M7 18h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  rain: '<path d="M7 14h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  snow: '<path d="M7 14h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><g fill="currentColor"><circle cx="8.5" cy="18.5" r="1.2"/><circle cx="12.5" cy="20" r="1.2"/><circle cx="16.5" cy="18.5" r="1.2"/></g>',
  storm: '<path d="M7 14h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12.5 15l-2.5 4h3l-2 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
};
function wxHtml(w) {
  const x = XL();
  if (w === undefined) return `<div class="wx ld"><span class="wxi"></span><div><b>${esc(x.wxLoad)}</b></div></div>`;
  if (!w) return `<div class="wx off"><div><small>${esc(x.wxNo)}</small></div></div>`;
  const sub = [w.typ ? x.wxT(w.yr) : x.wxF, w.p != null ? x.rainP(w.p) : w.rh != null ? x.rainH(w.rh) : ''].filter(Boolean).join(' · ');
  return `<div class="wx k-${w.k}"><span class="wxi"><svg viewBox="0 0 24 24" aria-hidden="true">${WXI[w.k]}</svg></span><div><span class="wxh">${esc(x.wxH)}</span><b>${w.lo === w.hi ? w.lo : `${w.lo}–${w.hi}`} °C · ${esc(x.k[w.k])}</b><small>${esc(sub)} · <a href="https://open-meteo.com/" target="_blank" rel="noopener">${esc(x.src)}</a></small></div></div>`;
}
const WXV = {};
function wxFill(box, it) {
  const H = A(it.hub); if (!box || !H || it.city <= 0) { if (box) box.remove(); return; }
  const key = it.hub + it.s0;
  const gone = () => { const x = box.parentNode; box.remove(); if (x) x.classList.add('nowx'); };
  if (WXV[key] === null) { gone(); return; }
  box.innerHTML = wxHtml(WXV[key]);
  wxFetch(H, it.s0, it.s1).then(w => { WXV[key] = w; if (!box.isConnected) return; if (!w) gone(); else box.innerHTML = wxHtml(w); });
}
const wxFor = it => WXV[it.hub + it.s0] || null;

/* ---------- 3. map (Leaflet + CARTO tiles; falls back to a drawn map) ---------- */
const CEN = /*@cen*/;
let LFP = null;
function leaflet() {
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (LFP) return LFP;
  LFP = new Promise((ok, no) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    s.onload = () => window.L && window.L.map ? ok(window.L) : no(); s.onerror = () => { LFP = null; no(); };
    document.head.appendChild(s); setTimeout(() => no(), 12000);
  });
  return LFP;
}
const stopsOf = (plan, c) => ((plan && plan.etapes) || []).filter(e => typeof e.lat === 'number' && typeof e.lon === 'number' && Escale.km({ lat: e.lat, lon: e.lon }, { lat: c[0], lon: c[1] }) < 40);
function arc(a, b, k = .18, n = 28) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const cx = mx - dy * k, cy = my + dx * k, out = [];
  for (let i = 0; i <= n; i++) { const t_ = i / n, u = 1 - t_; out.push([u * u * a[0] + 2 * u * t_ * cx + t_ * t_ * b[0], u * u * a[1] + 2 * u * t_ * cy + t_ * t_ * b[1]]); }
  return out;
}
const isDark = el => { const m = getComputedStyle(el).color.match(/\d+/g); return m ? (+m[0] + +m[1] + +m[2]) / 3 > 140 : false; };
function drawMap(el, H, stops, ride) {
  const W = window.L, a = [H.lat, H.lon], c = CEN[H.cityEN] || a, ink = getComputedStyle(el).color, dark = isDark(el), x = XL();
  const m = W.map(el, { zoomControl: false, scrollWheelZoom: false, dragging: !matchMedia('(pointer: coarse)').matches, tap: false, attributionControl: true });
  m.attributionControl.setPrefix(false);
  let bad = 0;
  const base = `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${dark ? 'Dark' : 'Light'}_Gray_`;
  W.tileLayer(base + 'Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, attribution: 'Tiles © Esri · © OpenStreetMap, HERE, Garmin' })
    .on('tileerror', () => { if (++bad === 2) el.classList.add('notiles'); }).addTo(m);
  W.tileLayer(base + 'Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(m);
  if (ride) m.attributionControl.setPosition('topright'); else W.polyline(arc(a, c), { color: ink, weight: 3, opacity: .85, dashArray: '1 7', lineCap: 'round' }).addTo(m);
  const pin = (ll, cls, html, title) => W.marker(ll, { icon: W.divIcon({ className: 'mk ' + cls, html, iconSize: null }), title, keyboard: false }).addTo(m);
  pin(a, 'mk-air', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0v4.7l-8 5v2l8-2.5v5.2l-2 1.5V21l3.5-1 3.5 1v-1.3l-2-1.5V13z" fill="currentColor"/></svg>', x.mapAir);
  pin(c, 'mk-cen', `<span>${esc(x.mapCen)}</span>`, x.mapCen);
  const pts = [a, c];
  if (stops.length) {
    const path = [c, ...stops.map(s => [s.lat, s.lon])];
    W.polyline(path, { color: ink, weight: 2.5, opacity: .7 }).addTo(m);
    stops.forEach((s, i) => { pin([s.lat, s.lon], 'mk-stop', `<b>${i + 1}</b>`, s.nom); });
    m.fitBounds(W.latLngBounds([c, ...stops.map(s => [s.lat, s.lon])]), { padding: [34, 34], maxZoom: 15 });
    return m;
  }
  m.fitBounds(W.latLngBounds(pts), ride ? { paddingTopLeft: [70, 70], paddingBottomRight: [70, innerWidth <= 640 ? 250 : 170], maxZoom: 13 } : { padding: [34, 34], maxZoom: 13 });
  return m;
}
function fallbackMap(el, H, stops) {
  const a = [H.lat, H.lon], c = CEN[H.cityEN] || a, P = [a, c, ...stops.map(s => [s.lat, s.lon])];
  const la = P.map(p => p[0]), lo = P.map(p => p[1]), k = Math.cos(c[0] * Math.PI / 180);
  const x0 = Math.min(...lo), x1 = Math.max(...lo), y0 = Math.min(...la), y1 = Math.max(...la), sx = (x1 - x0) * k || .01, sy = (y1 - y0) || .01, s = Math.min(560 / sx, 160 / sy);
  const xy = p => [40 + (p[1] - x0) * k * s + (560 - sx * s) / 2, 30 + (y1 - p[0]) * s + (160 - sy * s) / 2];
  const [ax, ay] = xy(a), [cx, cy] = xy(c);
  el.classList.add('nomap');
  el.innerHTML = `<svg viewBox="0 0 640 220" role="img" aria-label="${esc(XL().mapAria(cn(H)))}"><path d="M${ax},${ay} Q${(ax + cx) / 2 - (cy - ay) * .18},${(ay + cy) / 2 + (cx - ax) * .18} ${cx},${cy}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${stops.map((st, i) => { const [x, y] = xy([st.lat, st.lon]); return `<circle cx="${x}" cy="${y}" r="11" fill="currentColor"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--bg)">${i + 1}</text>`; }).join('')}<circle cx="${ax}" cy="${ay}" r="8" fill="currentColor"/><text x="${ax}" y="${ay - 14}" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">${esc(XL().mapAir)}</text><circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="currentColor" stroke-width="3"/><text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">${esc(XL().mapCen)}</text></svg>`;
}
let MAP = null;
function mapMount(ph, it, plan) {
  const H = A(it.hub); if (!ph || !H) return;
  const c = CEN[H.cityEN] || [H.lat, H.lon], stops = stopsOf(plan, c);
  const key = [H.c, lang, isDark(document.body), stops.map(s => s.nom).join('|')].join('#');
  if (MAP && MAP.key === key) { ph.replaceWith(MAP.box); if (MAP.m) MAP.m.invalidateSize(); return; }
  if (MAP && MAP.m) { try { MAP.m.remove(); } catch (e) { } }
  const box = document.createElement('figure'); box.className = 'xmapw';
  const km_ = Math.round(Escale.km({ lat: H.lat, lon: H.lon }, { lat: c[0], lon: c[1] }));
  box.innerHTML = `<figcaption><b>${esc(XL().mapH)}</b><span>${esc(XL().mapL(hm(it.tr), km_))}${stops.length ? ' · ' + esc(XL().mapStops(stops.length)) : ''}</span></figcaption><div class="xmap" role="img" aria-label="${esc(XL().mapAria(cn(H)))}"></div>`;
  ph.replaceWith(box);
  const rec = MAP = { key, box, m: null }, el = box.querySelector('.xmap');
  leaflet().then(() => { if (MAP !== rec) return; try { rec.m = drawMap(el, H, stops); } catch (e) { fallbackMap(el, H, stops); } })
    .catch(() => { if (MAP === rec) fallbackMap(el, H, stops); });
}

/* ---------- 4. sticky top bar ---------- */
(() => {
  const nav = $('.hnav'); if (!nav) return;
  let on = null;
  const tick = () => { const s = scrollY > 24; if (s !== on) { on = s; document.body.classList.toggle('scrolled', s); } };
  addEventListener('scroll', tick, { passive: true }); tick();
})();

/* ---------- 5. city photos (Wikimedia Commons, fetched by the visitor's browser, cached 30 days) ---------- */
/* city photos are hosted on the LayGo site itself; the artifact copy loads them from there */
const IMG0 = /(^|\.)netlify\.app$|^laygo\.fr$|^localhost$|^127\./.test(location.hostname) ? '' : 'https://laygo-app.netlify.app';
for (const k in PHOTOS) if (PHOTOS[k].u && PHOTOS[k].u[0] === '/') PHOTOS[k].u = IMG0 + PHOTOS[k].u;
const PH_KEY = 'laygo_photos_v2', PH_TTL = 30 * 864e5;
const PH_TITLE = { 'New York': 'New York City', 'Washington': 'Washington, D.C.', 'Paris Orly': 'Paris', 'Bali': 'Denpasar', 'Réunion': 'Saint-Denis, Réunion', 'Mauritius': 'Port Louis' };
const phMiss = new Set();
(() => { try { const c = JSON.parse(localStorage.getItem(PH_KEY) || '{}'); for (const k in c) if (c[k] && !PHOTOS[k] && Date.now() - (c[k].t || 0) < PH_TTL) PHOTOS[k] = c[k]; } catch (e) { } })();
const phSave = () => { try { const o = {}; for (const k in PHOTOS) if (PHOTOS[k].t) o[k] = PHOTOS[k]; localStorage.setItem(PH_KEY, JSON.stringify(o)); } catch (e) { } };
const phClean = s => { const d = document.createElement('div'); d.innerHTML = String(s || ''); return (d.textContent || '').trim(); };
const wq = p => fetch('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ ...p, format: 'json', formatversion: '2', origin: '*' }), { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }).then(r => r.ok ? r.json() : null);
async function photosFor(cities) {
  const need = cities.filter(c => c && !PHOTOS[c] && !phMiss.has(c)).slice(0, 20);
  if (!need.length) return false;
  need.forEach(c => phMiss.add(c));
  try {
    const titles = need.map(c => PH_TITLE[c] || c);
    const q = await wq({ action: 'query', prop: 'pageimages', piprop: 'name', redirects: '1', titles: titles.join('|') });
    if (!q || !q.query) return false;
    const hop = {}; [...(q.query.normalized || []), ...(q.query.redirects || [])].forEach(n => { hop[n.from] = n.to; });
    const img = {}; (q.query.pages || []).forEach(p => { if (p.pageimage && !/\.svg$/i.test(p.pageimage)) img[p.title] = p.pageimage; });
    const fileOf = {}; need.forEach((c, i) => { let t = titles[i]; t = hop[t] || t; t = hop[t] || t; if (img[t]) fileOf[c] = img[t]; });
    const files = [...new Set(Object.values(fileOf))]; if (!files.length) return false;
    const m = await wq({ action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '500', titles: files.map(f => 'File:' + f).join('|') });
    if (!m || !m.query) return false;
    const info = {}; (m.query.pages || []).forEach(p => { if (p.imageinfo) info[p.title.replace(/^File:/, '').replace(/ /g, '_')] = p.imageinfo[0]; });
    let got = false;
    for (const c of need) {
      const ii = fileOf[c] && info[fileOf[c].replace(/ /g, '_')]; if (!ii) continue;
      const md = ii.extmetadata || {}, lic = phClean((md.LicenseShortName || {}).value);
      if (!lic || /fair use|non-free/i.test(lic) || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(ii.thumburl || '')) continue;
      PHOTOS[c] = { u: ii.thumburl, a: phClean((md.Artist || {}).value).slice(0, 80) || 'Wikimedia Commons', l: lic, p: ii.descriptionurl, t: Date.now() };
      got = true;
    }
    if (got) phSave();
    return got;
  } catch (e) { return false; }
}
