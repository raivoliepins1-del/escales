/* LayGo story: one illustrated, general layover animation for How it works. Inserted into app.js scope by build.py */
const ST = {
  fr: { title: 'Une escale avec LayGo, en 15 secondes', caps: ['L’avion atterrit à l’escale', 'Passeport, puis sortie', 'Train vers le centre', 'Balade en ville', 'Retour avec de la marge', 'Décollage vers ta destination'], town: 'Temps en ville', replay: 'Rejouer', note: 'Illustration générale, les durées varient selon la ville.' },
  en: { title: 'A layover with LayGo, in 15 seconds', caps: ['The plane lands at the layover', 'Passport, then out', 'Train to the centre', 'Walk around town', 'Back with time to spare', 'Take off to your destination'], town: 'Time in town', replay: 'Replay', note: 'General illustration, times vary by city.' }
};
function storyText() {
  const s = ST[lang], box = $('#story'); if (!box) return;
  box.querySelector('.sty-t').textContent = s.title;
  box.querySelectorAll('.sty-caps li').forEach((li, i) => { li.querySelector('span').textContent = s.caps[i]; });
  box.querySelector('.sty-town small').textContent = s.town;
  box.querySelector('.sty-re').textContent = s.replay;
  box.querySelector('.sty-note').textContent = s.note;
}
(() => {
  const box = $('#story'); if (!box) return;
  storyText();
  const svg = box.querySelector('svg'), q = s => svg.querySelector(s);
  const pIn = q('#sp-in'), pOut = q('#sp-out'), plane = q('#s-plane'), guy = q('#s-guy'), train = q('#s-train'), steam = q('#s-steam'), flash = q('#s-flash');
  const caps = [...box.querySelectorAll('.sty-caps li')], clk = box.querySelector('.sty-town b');
  const P = [[0, 2600], [2600, 3900], [3900, 5900], [5900, 11100], [11100, 13300], [13300, 15900]], END = 17000;
  const lin = (a, b, f) => a + (b - a) * Math.max(0, Math.min(1, f));
  const ease = f => f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
  const at = (path, f) => { const L = path.getTotalLength(), a = path.getPointAtLength(L * f), b = path.getPointAtLength(Math.min(L, L * f + 1)); return { x: a.x, y: a.y, r: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
  const put = (el, x, y, r = 0) => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
  const show = (el, on) => { el.style.opacity = on ? 1 : 0; };
  let t0 = 0, raf = 0, cur = -1, camX = 0;
  function frame(t) {
    const e = t, f = (i) => (e - P[i][0]) / (P[i][1] - P[i][0]);
    let step = P.findIndex(([a, b]) => e >= a && e < b); if (step < 0) step = e >= P[5][1] ? 6 : 0;
    // plane
    if (e < P[0][1]) { const g = at(pIn, ease(f(0))); put(plane, g.x, g.y, g.r); show(plane, 1); }
    else if (e < P[5][0]) { const g = at(pIn, 1); put(plane, g.x, g.y, 0); show(plane, 1); }
    else if (e < P[5][1]) { const g = at(pOut, ease(f(5))); put(plane, g.x, g.y, g.r); show(plane, 1); }
    else show(plane, 0);
    // traveller and train
    let gx = 214, gOn = false, tx = 300, tOn = false;
    if (step === 1) { gOn = true; gx = lin(214, 300, ease(f(1))); }
    else if (step === 2) { tOn = true; tx = lin(300, 640, ease(f(2))); }
    else if (step === 3) { gOn = true; const k = f(3); gx = k < .3 ? lin(650, 720, k / .3) : k < .45 ? 720 : k < .75 ? lin(720, 840, (k - .45) / .3) : k < .88 ? 840 : lin(840, 650, (k - .88) / .12); }
    else if (step === 4) { const k = f(4); tOn = k < .75; tx = lin(640, 300, ease(k / .75)); gOn = k >= .75; gx = lin(300, 214, (k - .75) / .25); }
    put(guy, gx, 0); show(guy, gOn); put(train, tx, 0); show(train, tOn);
    const k3 = step === 3 ? f(3) : -1;
    show(steam, k3 >= .3 && k3 < .45); show(flash, k3 >= .75 && k3 < .8);
    // time in town counter (illustrative 8 h)
    const town = step < 3 ? 0 : step === 3 ? f(3) * 8 * 60 : 8 * 60;
    clk.textContent = town ? hm(town) : (lang === 'en' ? '0h' : '0 h');
    // phones: a camera that follows the action
    if (svg.clientWidth < 700) { const fx = step === 0 || step >= 5 ? (step >= 5 ? Math.min(1100, at(pOut, Math.max(0, Math.min(1, ease(f(5))))).x) : Math.max(214, at(pIn, Math.max(0, Math.min(1, ease(f(0))))).x)) : tOn ? tx : gx; camX += ((Math.max(0, Math.min(680, fx - 260))) - camX) * .08; svg.setAttribute('viewBox', `${camX.toFixed(1)} 130 520 190`); } else if (camX !== -1) { camX = -1; svg.setAttribute('viewBox', '0 130 1200 190'); }
    if (step !== cur) { cur = step; caps.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); }); }
  }
  const loop = now => { if (!t0) t0 = now; const e = (now - t0) % END; frame(e); raf = requestAnimationFrame(loop); };
  const start = () => { if (raf) return; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { frame(P[3][0] + 2000); caps.forEach(li => li.classList.add('done')); return; } t0 = 0; raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  frame(0);
  try { new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? start() : stop()), { threshold: .25 }).observe(box); } catch (e) { start(); }
  box.querySelector('.sty-re').addEventListener('click', () => { stop(); start(); });
})();
