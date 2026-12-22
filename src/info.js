/* ---------- Good to know: money, emergency numbers, safety, internet for one city ----------
   A page of its own (#bon-a-savoir/LIS, #good-to-know/LIS), so the plan stays short. Inserted into app.js scope by build.py */
const IFT = {
  fr: { h: 'Bon à savoir', hc: c => `Bon à savoir : ${c}`, lead: 'Argent, numéros d’urgence, sécurité et internet, ville par ville.', city: 'Ville', card: 'Argent, numéros d’urgence, sécurité, internet et bagages', back: '← Retour', bagS: 'Demande à l’enregistrement si ta valise va jusqu’à ta destination finale.' },
  en: { h: 'Good to know', hc: c => `Good to know: ${c}`, lead: 'Money, emergency numbers, safety and internet, city by city.', city: 'City', card: 'Money, emergency numbers, safety, internet and luggage', back: '← Back', bagS: 'Ask at check-in if your suitcase goes all the way to your final destination.' }
};
let INFO = null;
/* the link that replaces the cards in the plan */
const infoCard = H => `<a class="gd-good" href="${infoHash(H.c)}" data-good><span class="gd-ti">${gIco('safe')}</span><span class="gd-tb"><b>${esc(IFT[lang].hc(cn(H)))}</b><span class="gd-s">${esc(IFT[lang].card)}</span></span><i aria-hidden="true">→</i></a>`;
/* each card: one plain sentence, then the longer guide text when there is one */
function infoTips(d, H, it) {
  const g = GL[lang], s1 = g.s1, ok = d && d !== 'err', C = GCC[H.cc], ride = it || { hub: H.c, tr: H.tr }, o = tmOpts(ride), v = o && o.list.find(x => x.k === (ride.mode || tmKey(ride)));
  const long = k => { const x = ok && d.tips && d.tips[k] && gFresh(d.tips[k]); return x && x.length > 20 ? x : ''; };
  const T_ = [['air', gCap(s1.air(nb(tmBy(it || { ...ride, tr: v ? v.m : H.tr, mode: v && v.k })), v && v.p ? eu(v.p) : '')), long('air')]];
  if (it) { const a = t(H.tz, it.s0), b = t(H.tz, it.s1), h0 = +a.slice(0, 2), h1 = +b.slice(0, 2), part = h0 < 9 ? 'early' : (h0 >= 18 || h1 >= 21) ? 'late' : 'day'; T_.push(['time', s1.time[part](b), g[part](a, b) + g.leave(b)]); }
  if (C) T_.push(['money', s1.money[C.pay](C[lang]), long('money')], ['safe', s1.safe(C.sos), long('safe')]);
  T_.push(['net', s1.net[H.cc === 'CN' ? 'cn' : GEU.includes(H.cc) ? 'eu' : 'x'], long('net')], ['bag', it ? (ticket(it).k === 'mix' ? L.ckBagMix : L.ckBagOne) : IFT[lang].bagS, long('bag')]);
  const other = ok && d.tipsLang && d.tipsLang !== lang ? ` <em class="gd-lang">${esc(g.en)}</em>` : '';
  return `<div class="if-g">${T_.map(([k, s, m]) => `<section class="if-c"><span class="gd-ti">${gIco(k)}</span><h3>${esc(g.tip[k])}</h3><p class="if-s">${esc(s)}</p>${m ? `<p class="if-l">${esc(m)}${k === 'time' ? '' : other}</p>` : ''}${k === 'net' && !GEU.includes(H.cc) ? `<p class="if-l">${ptLink('esim')}</p>` : k === 'bag' ? `<p class="if-l">${ptLink('bags')}</p>` : ''}</section>`).join('')}</div>`;
}
function infoRender() {
  const box = $('#infoBox'), f = IFT[lang]; if (!box || !isInfo()) return;
  const trip = GM && last && last.items && last.items.includes(rawIt(GM.it)) ? GM.it : null, asked = A((location.hash.split('/')[1] || '').toUpperCase());
  const H = asked && asked.car ? asked : A(trip ? trip.hub : last && last.items && last.items.length ? last.items[0].hub : 'IST'), it = trip && trip.hub === H.c ? trip : null, k = gKey(H.c);
  INFO = H.c; $('#backI').textContent = f.back; $('#infoT').textContent = f.hc(cn(H));
  const draw = d => { box.innerHTML = `<label class="if-sel"><span>${esc(f.city)}</span><select id="infoC">${Escale.list().filter(a => a.car).sort((a, b) => cn(a).localeCompare(cn(b), LOC())).map(a => `<option value="${a.c}"${a.c === H.c ? ' selected' : ''}>${esc(cn(a))}</option>`).join('')}</select></label>${infoTips(d, H, it)}<p class="gd-cred">${esc(d && d !== 'err' ? GL[lang].cred : '')}${d && d !== 'err' && d.src ? ` <a href="${esc(d.src.url)}" target="_blank" rel="noopener noreferrer">${esc(GL[lang].src)}</a>` : ''}</p>`; };
  const v = GD[k], ready = v && !(v instanceof Promise); draw(ready ? v : null);
  if (!ready) guideLoad(H.c).then(d => { if (isInfo() && INFO === H.c && gKey(H.c) === k) draw(d); });
}
$('#infoBox').addEventListener('change', e => { if (e.target.id !== 'infoC') return; try { history.replaceState(history.state, '', pagePath() + location.search + infoHash(e.target.value)); } catch (x) { location.hash = infoHash(e.target.value); } infoRender(); const s = $('#infoC'); if (s) s.focus({ preventScroll: true }); });
/* back goes to the plan you came from, at the same place */
let infoFrom = false;
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-good]')) { infoFrom = true; infoY = scrollY; } });
$('#backI').addEventListener('click', e => { if (!infoFrom) return; e.preventDefault(); infoFrom = false; history.back(); });
if (isInfo()) route();
