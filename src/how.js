/* "How it works": the full story in a dialog — the problem, how LayGo finds and times a layover, the maths,
   why it is safe and how it stays free. Opened from the menu and from the How it works section.
   Inserted into app.js scope by build.py */
const HOW = {
  fr: {
    k: 'Comment ça marche', h: 'Ta correspondance devient une visite.',
    lead: 'Les comparateurs te montrent le vol le plus rapide. LayGo cherche les longues correspondances que personne ne veut, garde celles où tu peux vraiment sortir de l’aéroport, et prépare tes heures en ville.',
    v: [['🏙️', 'Une ville en plus', 'Même destination, mêmes bagages, et une journée ou une soirée à Vienne, Istanbul ou Doha en route.'],
        ['💶', 'Souvent moins cher', 'Les longues correspondances coûtent souvent moins que le direct. Chaque résultat affiche l’écart, en euros et en heures.'],
        ['🗺️', 'Préparé pour toi', 'Un plan prêt : les incontournables d’abord, un déjeuner local, et l’heure à laquelle repartir.']],
    sH: 'Comment on trouve ton escale',
    s: [['On cherche de vrais vols', 'Prix et horaires en direct avec Kiwi.com, avec une correspondance en route.'],
        ['On garde les villes visitables', '87 villes d’escale dont on connaît les règles de frontière, le train vers le centre et sa durée.'],
        ['On calcule ton vrai temps en ville', 'Porte à porte, avec des marges. Le calcul est juste en dessous.'],
        ['On classe ce qui vaut le coup', 'Temps en ville, heures de jour, prix, protection du billet et ce que tu aimes.']],
    mH: 'Le calcul, porte à porte', mS: 'Exemple : Paris → Bangkok avec 11 h 10 de correspondance à Vienne.',
    m: [['Sortir de l’aéroport', 'passeport, sortie', 20], ['Aller au centre', 'train', 25], ['En ville', 'ta visite', 500], ['Retour', 'train', 25], ['Marge avant ton vol', 'sécurité, embarquement', 100]],
    mR: ['Correspondance', 'Sortir de l’aéroport', 'Trajets aller et retour', 'Marge avant ton vol', 'Temps en ville'],
    mN: 'Les marges dépendent de l’aéroport, de ton passeport et du billet. Le mode serein ajoute 30 min.',
    fH: 'Pourquoi c’est sûr',
    f: [['Billet unique, correspondance protégée', 'Si le premier vol a du retard, la compagnie doit te replacer. Si les deux vols sont sur des billets séparés, on te le dit avant que tu réserves.'],
        ['Visa vérifié', 'On indique si ton passeport te permet de sortir de l’aéroport.'],
        ['Des marges larges', 'Chaque aéroport a ses temps de sortie et de retour, et on garde une marge avant l’embarquement.'],
        ['LayGo Live le jour J', 'Un compte à rebours, un plan qui se réduit si tu atterris en retard, et un bouton pour rentrer à l’aéroport.']],
    pH: 'Comment LayGo reste gratuit', p: 'Chercher et préparer ton escale est gratuit. Quand tu réserves un vol sur Kiwi.com ou une activité avec Viator ou GetYourGuide via LayGo, le partenaire peut nous verser une commission. Ton prix reste le même.',
    qH: 'Questions fréquentes',
    q: [['Ai-je besoin d’un visa pour sortir ?', 'Ça dépend de ton passeport et du pays. Chaque escale l’indique dans la liste « Avant de sortir de l’aéroport ». Avec un passeport hors UE, choisis-le dans Plus de filtres.'],
        ['Que deviennent mes bagages ?', 'Avec un billet unique, ils vont directement à destination. Avec deux billets, tu les récupères et tu les réenregistres, ou tu les laisses à la consigne.'],
        ['Et si mon premier vol a du retard ?', 'Avec un billet unique, la compagnie te replace. LayGo Live réduit ton plan pour que tu quittes le centre à l’heure.'],
        ['C’est vraiment moins cher ?', 'Souvent, pas toujours. Chaque résultat montre l’écart avec le vol direct, en prix et en temps.']],
    try: 'Essayer Paris → Tokyo', close: 'Fermer'
  },
  en: {
    k: 'How it works', h: 'Your connection, turned into a visit.',
    lead: 'Regular flight search shows you the fastest way to fly. LayGo looks for the long connections nobody wants, keeps the ones where you can really leave the airport, and plans your hours in the city.',
    v: [['🏙️', 'One more city', 'Same destination, same bags, plus a day or an evening in Vienna, Istanbul or Doha on the way.'],
        ['💶', 'Often cheaper', 'Long connections are often priced below the direct flight. Every result shows the difference, in euros and in hours.'],
        ['🗺️', 'Planned for you', 'A ready plan: the must sees first, a local lunch, and the time to head back.']],
    sH: 'How we find your layover',
    s: [['We search real flights', 'Live prices and schedules from Kiwi.com, with one connection on the way.'],
        ['We keep cities you can visit', '87 layover cities where we know the border rules, the train to the centre and how long it takes.'],
        ['We work out your real time in town', 'Door to door, with margins. The maths is just below.'],
        ['We rank what is worth it', 'Time in town, daylight, price, ticket protection and what you like.']],
    mH: 'The maths, door to door', mS: 'Example: Paris → Bangkok with an 11h 10m connection in Vienna.',
    m: [['Leave the airport', 'passport, exit', 20], ['To the centre', 'train', 25], ['In town', 'your visit', 500], ['Back', 'train', 25], ['Margin before your flight', 'security, boarding', 100]],
    mR: ['Connection', 'Leave the airport', 'Train there and back', 'Margin before your flight', 'Time in town'],
    mN: 'Margins depend on the airport, your passport and the ticket. Calm mode adds 30 minutes.',
    fH: 'Why it is safe',
    f: [['One ticket, protected connection', 'If the first flight is late, the airline must rebook you. When the two flights are on separate tickets, we tell you before you book.'],
        ['Visa checked', 'We show whether your passport lets you leave the airport.'],
        ['Generous margins', 'Every airport has its own exit and return times, and we keep a margin before boarding.'],
        ['LayGo Live on the day', 'A countdown, a plan that shrinks if you land late, and one tap back to the airport.']],
    pH: 'How LayGo stays free', p: 'Searching and planning are free. When you book a flight on Kiwi.com or an activity with Viator or GetYourGuide through LayGo, the partner may pay us a commission. Your price stays the same.',
    qH: 'Questions',
    q: [['Do I need a visa to leave the airport?', 'It depends on your passport and the country. Each layover shows it in “Before you leave the airport”. With a non EU passport, choose it in More filters.'],
        ['What happens to my bags?', 'With one ticket, they go straight to your destination. With two tickets, you collect them and check in again, or leave them at left luggage.'],
        ['What if my first flight is late?', 'With one ticket, the airline rebooks you. LayGo Live shrinks your plan so you still leave the centre on time.'],
        ['Is it really cheaper?', 'Often, not always. Every result shows the difference with the direct flight, in price and in time.']],
    try: 'Try Paris → Tokyo', close: 'Close'
  }
};
function howHtml() {
  const X = HOW[lang], M = X.m, tot = M.reduce((a, x) => a + x[2], 0), lay = tot, off = M[0][2], tr = M[1][2] + M[3][2], mg = M[4][2], town = M[2][2];
  return `<div class="howp" role="document">
   <button type="button" class="howx" data-how="close" aria-label="${esc(X.close)}">✕</button>
   <span class="howk">${esc(X.k)}</span><h2 id="howT">${esc(X.h)}</h2><p class="howl">${esc(X.lead)}</p>
   <div class="howv">${X.v.map(([e, h, p]) => `<div><span aria-hidden="true">${e}</span><b>${esc(h)}</b><p>${esc(p)}</p></div>`).join('')}</div>
   <h3>${esc(X.sH)}</h3>
   <ol class="hows">${X.s.map(([h, p], i) => `<li><span>${i + 1}</span><div><b>${esc(h)}</b><p>${esc(p)}</p></div></li>`).join('')}</ol>
   <h3>${esc(X.mH)}</h3><p class="howm">${esc(X.mS)}</p>
   <div class="howbar" role="img" aria-label="${esc(X.mR[4])}: ${hm(town)}">${M.map(([h, s, m], i) => `<i class="b${i === 2 ? ' town' : i === 4 ? ' mg' : ''}" style="flex:${m} 1 0"><span>${i === 2 ? `<b>${hm(m)}</b> ${esc(h)}` : ''}</span></i>`).join('')}</div>
   <div class="howlg">${M.map(([h, s, m], i) => `<span class="${i === 2 ? 'town' : i === 4 ? 'mg' : ''}"><i></i>${esc(h)} <b>${hm(m)}</b></span>`).join('')}</div>
   <table class="howt"><tbody>
    <tr><td>${esc(X.mR[0])}</td><td>${hm(lay)}</td></tr>
    <tr><td>− ${esc(X.mR[1])}</td><td>${hm(off)}</td></tr>
    <tr><td>− ${esc(X.mR[2])}</td><td>${hm(tr)}</td></tr>
    <tr><td>− ${esc(X.mR[3])}</td><td>${hm(mg)}</td></tr>
    <tr class="tot"><td>= ${esc(X.mR[4])}</td><td>${hm(town)}</td></tr>
   </tbody></table>
   <p class="hown">${esc(X.mN)}</p>
   <h3>${esc(X.fH)}</h3>
   <div class="howf">${X.f.map(([h, p]) => `<div><b>✓ ${esc(h)}</b><p>${esc(p)}</p></div>`).join('')}</div>
   <h3>${esc(X.pH)}</h3><p class="howpp">${esc(X.p)}</p>
   <h3>${esc(X.qH)}</h3>
   <div class="howq">${X.q.map(([h, p]) => `<details><summary>${esc(h)}</summary><p>${esc(p)}</p></details>`).join('')}</div>
   <div class="howa"><button type="button" class="howgo" data-how="try">${esc(X.try)}</button><button type="button" data-how="close">${esc(X.close)}</button></div>
  </div>`;
}
function howOpen() {
  let d = document.getElementById('howDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'howDlg'; d.className = 'howd'; d.setAttribute('aria-labelledby', 'howT'); document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target === d) { d.close(); return; }
      const b = e.target.closest('[data-how]'); if (!b) return;
      d.close();
      if (b.dataset.how === 'try') {
        if (!$('#date').value) { const x = new Date(Date.now() + 30 * 864e5); $('#date').value = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; try { syncDates(); } catch (er) { } }
        const c = document.querySelector('#chips button[data-o="CDG"][data-d="HND"]') || document.querySelector('#chips button'); if (c) c.click();
      }
    });
    d.addEventListener('close', () => document.body.classList.remove('howon'));
  }
  d.innerHTML = howHtml();
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
  document.body.classList.add('howon'); d.scrollTop = 0;
}
