/* LayGo city guide: top sights and practical tips (Wikivoyage, via /api/guide). Inserted into app.js scope by build.py */
const GL = {
  fr: {
    h: c => `Découvrir ${c}`, see: 'À voir', tips: 'Infos pratiques',
    planT: h => `Un plan prêt pour tes ${h} en ville`, planS: 'Le guide IA compose un parcours avec ces lieux, calé sur ton horloge et la météo.', planB: 'Préparer mon plan →',
    km: k => k < 1 ? 'en plein centre' : `à ${String(k).replace('.', ',')} km du centre`, load: 'Chargement du guide…',
    none: 'Le guide de la ville s’affiche sur laygo-app.netlify.app.', noSights: 'Pas encore de lieux repérés pour cette ville.',
    en: 'en anglais', cred: 'Textes : Wikivoyage (CC BY-SA). Photos : Wikimedia Commons.', src: 'Guide complet ↗',
    tip: { air: 'Aéroport → centre', time: 'À ton heure', money: 'Argent', safe: 'Sécurité', net: 'Internet', bag: 'Bagages' },
    airC: h => `Compte environ ${h} en transports jusqu’au centre.`,
    early: (a, b) => `En ville de ${a} à ${b}. Tu arrives tôt : beaucoup de musées ouvrent vers 9 h ou 10 h, commence par une balade, un marché ou un petit déjeuner.`,
    late: (a, b) => `En ville de ${a} à ${b}. Ta visite tombe le soir : vise les quartiers animés, les marchés de nuit et les points de vue éclairés.`,
    day: (a, b) => `En ville de ${a} à ${b}, en pleine journée : la plupart des sites et musées sont ouverts.`,
    leave: tm => ` Repars du centre à ${tm} au plus tard.`,
    maps: 'Ouvrir dans Maps ↗'
  },
  en: {
    h: c => `Discover ${c}`, see: 'Top sights', tips: 'Practical tips',
    planT: h => `A ready plan for your ${h} in town`, planS: 'The AI guide builds a route with these places, set to your clock and the weather.', planB: 'Plan my hours →',
    km: k => k < 1 ? 'right in the centre' : `${k} km from the centre`, load: 'Loading the guide…',
    none: 'The city guide shows on laygo-app.netlify.app.', noSights: 'No places listed for this city yet.',
    en: 'in English', cred: 'Text: Wikivoyage (CC BY-SA). Photos: Wikimedia Commons.', src: 'Full guide ↗',
    tip: { air: 'Airport → centre', time: 'At your time', money: 'Money', safe: 'Safety', net: 'Internet', bag: 'Luggage' },
    airC: h => `Allow about ${h} by public transport to the centre.`,
    early: (a, b) => `In town from ${a} to ${b}. You arrive early: many museums open around 9 or 10, so start with a walk, a market or breakfast.`,
    late: (a, b) => `In town from ${a} to ${b}. Your visit falls in the evening: aim for lively areas, night markets and lit up viewpoints.`,
    day: (a, b) => `In town from ${a} to ${b}, in full daytime: most sights and museums are open.`,
    leave: tm => ` Leave the centre by ${tm} at the latest.`,
    maps: 'Open in Maps ↗'
  }
};
const GI = {
  air: '<path d="M2 16l20-6-20-6 3 6zM5 10h9"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v0M18 15v0"/>',
  safe: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  net: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 20v1M15 20v1"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const GD = {};
const gKey = c => c + '|' + lang;
function guideLoad(code) {
  const k = gKey(code), v = GD[k];
  if (v) return v instanceof Promise ? v : Promise.resolve(v);
  if (!/^https?:$/.test(location.protocol)) { GD[k] = 'err'; return Promise.resolve('err'); }
  const p = fetch(`/api/guide?hub=${encodeURIComponent(code)}&lang=${lang}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined })
    .then(r => r.ok ? r.json() : 'err').catch(() => 'err').then(d => { GD[k] = d && d.sights ? d : 'err'; return GD[k]; });
  GD[k] = p; return p;
}
const gCap = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;
const gIco = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GI[k] || GI.pin}</svg>`;
function guideHtml(d, it, id, H) {
  const g = GL[lang], tz = H.tz, a = t(tz, it.s0), b = t(tz, it.s1), h0 = +a.slice(0, 2), h1 = +b.slice(0, 2);
  const plan = id != null && it.city >= 60 ? `<div class="gd-plan"><div><b>${esc(g.planT(nb(hm(it.city))))}</b><span>${esc(g.planS)}</span></div><button type="button" data-gplan="${id}">${esc(g.planB)}</button></div>` : '';
  const loading = d == null, ok = d && d !== 'err';
  const other = ok && d.textLang !== lang ? ` <em class="gd-lang">${esc(g.en)}</em>` : '';
  let sights = '';
  if (loading) sights = `<div class="gd-row" aria-busy="true" aria-label="${esc(g.load)}">${'<div class="gd-c gd-sk"><div class="gd-im"></div><div class="gd-tx"><b></b><small></small></div></div>'.repeat(3)}</div>`;
  else if (ok && d.sights.length) sights = `<div class="gd-row">${d.sights.map(s => `<article class="gd-c"><button type="button" class="gd-in" aria-expanded="false"><span class="gd-im">${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : gIco('pin')}</span><span class="gd-tx"><b>${esc(s.n)}</b>${s.km != null ? `<small>${esc(g.km(s.km))}</small>` : ''}${s.d ? `<span class="gd-d">${esc(gCap(s.d))}</span>` : ''}</span></button>${s.lat != null ? `<a class="gd-go" href="https://www.google.com/maps/search/?api=1&amp;query=${(+s.lat).toFixed(5)},${(+s.lon).toFixed(5)}" target="_blank" rel="noopener noreferrer">${esc(g.maps)}</a>` : ''}</article>`).join('')}</div>`;
  else if (ok) sights = `<p class="gd-note">${esc(g.noSights)}</p>`;
  const T = [];
  T.push(['air', g.airC(nb(hm(it.tr))) + (ok && d.tips.air ? ' ' + d.tips.air : '')]);
  T.push(['time', (h0 < 9 ? g.early(a, b) : (h0 >= 18 || h1 >= 21) ? g.late(a, b) : g.day(a, b)) + g.leave(b)]);
  if (ok) ['money', 'safe', 'net', 'bag'].forEach(k => { if (d.tips[k]) T.push([k, d.tips[k]]); });
  const tlang = ok && d.tipsLang && d.tipsLang !== lang;
  const tips = `<div class="gd-tips">${T.map(([k, v], i) => `<div class="gd-t"><span class="gd-ti">${gIco(k)}</span><div><b>${esc(g.tip[k])}${tlang && i > 1 ? ` <em class="gd-lang">${esc(g.en)}</em>` : ''}</b><p>${esc(v)}</p></div></div>`).join('')}</div>`;
  return `<div class="gd-h"><h3>${esc(g.h(cn(H)))}</h3>${ok ? `<a href="${esc(d.src.url)}" target="_blank" rel="noopener noreferrer">${esc(g.src)}</a>` : ''}</div>
   ${plan}
   ${loading || (ok && d.sights.length) || ok ? `<h4>${esc(g.see)}${other}</h4>${sights}` : ''}
   <h4>${esc(g.tips)}</h4>${tips}
   ${ok ? `<p class="gd-cred">${esc(g.cred)}</p>` : d === 'err' ? `<p class="gd-cred">${esc(g.none)}</p>` : ''}`;
}
function guideMount(ph, it, id) {
  const H = A(it.hub); if (!ph || !H) return;
  const k = gKey(H.c), v = GD[k], ready = v && !(v instanceof Promise);
  ph.dataset.hub = H.c;
  ph.innerHTML = guideHtml(ready ? v : null, it, id, H); gWire(ph);
  if (!ready) guideLoad(H.c).then(d => { const el = document.getElementById('guidePh'); if (el && el.dataset.hub === H.c && gKey(H.c) === k) { el.innerHTML = guideHtml(d, it, id, H); gWire(el); } });
}
function gWire(el) {
  el.querySelectorAll('.gd-im img').forEach(i => i.addEventListener('error', () => { const s = i.parentNode; i.remove(); s.innerHTML = gIco('pin'); }, { once: true }));
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.gd-in'); if (!b) return;
  const o = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', o);
});
