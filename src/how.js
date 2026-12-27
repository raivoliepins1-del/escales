/* "How it works": three pictures with one sentence each, the short film, and the way back to the search.
   The maths and the questions live on the Help page (tools/legal_pages.py).
   Opened from the menu and from the How it works section. Inserted into app.js scope by build.py */
const HOW = {
  fr: {
    k: 'Comment ça marche', h: 'Ajoute une ville à ton vol.',
    s: [['avion', (o, d, p) => `Le vol direct ${o} → ${d} coûte ${p}. Tu vois ${d}.`], ['', (h, c, p) => `Nous, on trouve un vol avec ${h} à ${c}. Il coûte ${p}.`], ['rue', (c, tm) => `On prépare tes heures à ${c} et on te dit quand repartir : ici, à ${tm}.`]],
    seen: d => `Un vrai trajet, prix vus le ${d}.`, film: 'Le même trajet en 20 secondes', pay: 'Chercher et préparer est gratuit. Tu achètes le billet sur un site partenaire, qui peut nous verser une commission. Ton prix reste le même.',
    try: 'Trouver ma ville en plus', ex: 'Voir cet exemple', help: 'D’autres questions ? Lis l’aide', close: 'Fermer'
  },
  en: {
    k: 'How it works', h: 'Add a city to your flight.',
    s: [['avion', (o, d, p) => `The direct flight from ${o} to ${d} costs ${p}. You see ${d}.`], ['', (h, c, p) => `We find a flight with ${h} in ${c}. It costs ${p}.`], ['rue', (c, tm) => `We plan your hours in ${c} and tell you when to go back: here, at ${tm}.`]],
    seen: d => `A real trip, prices seen on ${d}.`, film: 'The same trip in 20 seconds', pay: 'Searching and planning are free. You buy the ticket on a partner site, which may pay us a commission. Your price stays the same.',
    try: 'Find my extra city', ex: 'See this example trip', help: 'More questions? Read the help page', close: 'Close'
  }
};
/* the hour to leave the centre in each example (example.json and exemple.json) */
const HOWT = { PVG: '19:30', WAW: '20:45' };
function howHtml() {
  const X = HOW[lang], x = exTrip(), H = A(x.hub), c = cn(H), o = cn(A(x.o)), d = cn(A(x.d)), ph = PHOTOS[H.cityEN], say = [X.s[0][1](o, d, moneyIn(x.dir, x.cur)), X.s[1][1](hTxt(x.m), c, moneyIn(x.p, x.cur)), X.s[2][1](c, HOWT[x.hub] || '')];
  return `<div class="howp" role="document">
   <button type="button" class="howx" data-how="close" aria-label="${esc(X.close)}">✕</button>
   <span class="howk">${esc(X.k)}</span><h2 id="howT">${esc(X.h)}</h2>
   <ol class="how3">${X.s.map(([k], i) => `<li><img src="${esc(k ? `/brand/${k}-s.webp` : ph ? ph.u : '/brand/route.webp')}" alt="" width="480" height="360" decoding="async"><p>${esc(nb(say[i]))}</p></li>`).join('')}</ol>
   <p class="cl-mut">${esc(X.seen(dayL(x.at)))}</p>
   <h3>${esc(X.film)}</h3><div class="howfilm"></div>
   <p class="howpp">${esc(X.pay)}</p>
   <div class="howa"><button type="button" class="howgo" data-how="try">${esc(X.try)}</button><button type="button" data-how="ex">${esc(X.ex)}</button></div>
   <p><a class="howhelp" href="/support#${lang}">${esc(X.help)}</a></p>
  </div>`;
}
/* the film has one place in the page: it moves into the window while it is open, and back after */
let howBack = null;
function howFilm(d) {
  const m = $('#hmap'), c = $('#hcap'), to = d.querySelector('.howfilm'); if (!m || !c || !to) return;
  howBack = [[m, m.parentNode, m.nextSibling], [c, c.parentNode, c.nextSibling]]; to.append(m, c); if (m._replay) m._replay();
}
function howFilmBack() { if (howBack) howBack.forEach(([el, p, n]) => p.insertBefore(el, n && n.parentNode === p ? n : null)); howBack = null; }
function howOpen() {
  let d = document.getElementById('howDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'howDlg'; d.className = 'howd'; d.setAttribute('aria-labelledby', 'howT'); document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target === d) { d.close(); return; }
      const b = e.target.closest('[data-how]'); if (!b) return;
      d.close(); if (b.dataset.how === 'ex') openExample();
      if (b.dataset.how === 'try') { scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); const f = $($('#from').value ? '#to' : '#from'); if (f && matchMedia('(pointer: fine)').matches) f.focus({ preventScroll: true }); }
    });
    d.addEventListener('close', () => { howFilmBack(); document.body.classList.remove('howon'); });
  }
  howFilmBack(); d.innerHTML = howHtml(); howFilm(d);
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
  document.body.classList.add('howon'); d.scrollTop = 0;
}
