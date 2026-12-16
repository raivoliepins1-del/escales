/* ---------- more of the city, one click at a time ----------
   The photo of a city is a button: each click shows another sight of the guide with its name (the city photo, then up to
   four sights near the centre). Used on the result lines; the hero circle and the time bar use the same list. */
const SGT = { fr: { more: c => `Voir un autre lieu à ${c}`, tip: 'Un autre lieu', of: (i, n) => `${i} sur ${n}` }, en: { more: c => `See another sight in ${c}`, tip: 'Another sight', of: (i, n) => `${i} of ${n}` } };
const sgList = d => d && d !== 'err' ? d.sights.filter(s => s.img && (s.km == null || s.km <= 12)).slice(0, 4) : [];
const sgImg = u => new Promise(ok => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => ok(true); i.onerror = () => ok(false); i.src = u; });
const sgBtn = (code, k = 0) => `<button type="button" class="sg" data-sg="${esc(code)}" data-k="${k}" aria-label="${esc(SGT[lang].more(cn(A(code))))}" title="${esc(SGT[lang].tip)}"><span class="sg-n" aria-live="polite"></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></i></button>`;
/* a sight photo on screen adds its source to the photo credits under the list */
function sgCred(x) {
  const p = document.querySelector('#res .pcred p'), m = x.u2.match(/\/(?:thumb\/\w\/\w\w\/|\w\/\w\w\/|Special:FilePath\/|File:)([^/?]+)/); if (!p || !m) return;
  const h = 'https://commons.wikimedia.org/wiki/File:' + m[1]; if ([...p.querySelectorAll('a')].some(a => a.getAttribute('href') === h)) return;
  p.insertAdjacentHTML('beforeend', ` · <a href="${esc(h)}" target="_blank" rel="noopener">${esc(x.n)}</a> : Wikimedia Commons`);
}
async function sgNext(b) {
  if (b._go) return; b._go = true; b.classList.add('ld');
  const code = b.dataset.sg, box = b.closest('.rwx').querySelectorAll('.rw-ph img')[+b.dataset.k], L4 = sgList(await guideLoad(code)), ph = PHOTOS[A(code).cityEN];
  const all = [...(ph ? [{ n: cn(A(code)), u: ph.u }] : []), ...L4.map(s => ({ n: s.n, u: gim(s.img), u2: s.img }))];
  let i = b._i || 0, ok = false;
  for (let n = 0; n < all.length && !ok; n++) { i = (i + 1) % all.length; ok = await sgImg(all[i].u); if (!ok && all[i].u2) { all[i].u = all[i].u2; ok = await sgImg(all[i].u); } }
  b._go = false; b.classList.remove('ld'); if (!box || !ok || all.length < 2 || !b.isConnected) { if (all.length < 2) b.hidden = true; return; }
  b._i = i; box.src = all[i].u; box.classList.remove('sgi'); void box.offsetWidth; box.classList.add('sgi');
  b.classList.add('on'); b.querySelector('.sg-n').innerHTML = `<b>${esc(all[i].n)}</b><small aria-label="${esc(SGT[lang].of(i + 1, all.length))}">${i + 1}/${all.length}</small>`;
  if (all[i].u2) sgCred(all[i]);
  const nx = all[(i + 1) % all.length]; sgImg(nx.u);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.sg'); if (!b) return; e.preventDefault(); e.stopPropagation(); sgNext(b); }, true);
/* the guide is fetched when the pointer comes near, so the first click is quick */
document.addEventListener('pointerover', e => { const w = e.target.closest && e.target.closest('.rwx'); if (!w || w._sg || e.pointerType === 'touch') return; w._sg = 1; w.querySelectorAll('.sg').forEach(b => guideLoad(b.dataset.sg).then(d => { const s = sgList(d)[0]; if (s) sgImg(gim(s.img)); })); });
