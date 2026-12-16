/* ---------- Lens, the face of the chat ----------
   One line: the arm of the glasses, both lenses, the cheek and the mouth, plus two dots for the eyes. One set of numbers
   moves every copy on the page, so the button, the top of the chat and the waiting line always show the same mood.
   Moods: idle (blinks, looks around), read (looks at what is typed), think (a cloud), talk (a wobbly mouth), happy. */
const FC = { mood: 'idle', until: 0, next: 'idle', w: { idle: 1, read: 0, think: 0, talk: 0, happy: 0 }, px: 0, py: 0, blink: 0, bAt: 1800, look: [0, 0], lAt: 2600, t: 0, raf: 0, last: 0 };
const FC_GL = 'M5 37Q11 35 16 42A14 14 0 1 1 44 42A14 14 0 1 1 16 42A14 14 0 0 1 44 42Q50 35 56 42A14 14 0 1 1 84 42A14 14 0 1 1 56 42A14 14 0 0 1 84 42';
const fcBez = (P, u) => { const n = (P.length - 1) / 3, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, g = 1 - f, q = P.slice(i * 3, i * 3 + 4); return [0, 1].map(k => g * g * g * q[0][k] + 3 * g * g * f * q[1][k] + 3 * g * f * f * q[2][k] + f * f * f * q[3][k]); };
/* where the line goes after the glasses, for u from 0 to 1 */
const FC_SM = [[84, 42], [91, 62], [77, 83], [55, 82], [45, 81], [38, 77], [35, 70]], FC_BIG = [[84, 42], [97, 70], [80, 92], [53, 90], [36, 88], [26, 78], [23, 65]], FC_TH = [[84, 42], [90, 58], [84, 72], [70, 75], [62, 77], [55, 74], [47, 76]];
const fcTalk = (u, t) => {
  if (u < .3) return fcBez([[84, 42], [91, 56], [88, 72], [76, 75]], u / .3);
  const v = (u - .3) / .7, e = Math.sin(Math.PI * Math.min(1, v * 1.08)) ** .6 || 0, loud = .55 + .45 * Math.sin(t / 170) * Math.sin(t / 410 + 1);
  return [76 - 49 * v, 75 + 2.5 * Math.sin(v * Math.PI) + e * loud * (5.4 * Math.sin(v * 14.5 - t / 90) + .9 * Math.sin(v * 8 + t / 130))];
};
const fcMouth = t => {
  const w = FC.w, N = 44; let d = '';
  for (let i = 1; i <= N; i++) { const u = i / N, a = fcBez(FC_SM, u), b = fcBez(FC_BIG, u), c = fcBez(FC_TH, u), k = fcTalk(u, t), s = w.idle + w.read, m = j => a[j] * s + b[j] * w.happy + c[j] * w.think + k[j] * w.talk; d += `L${m(0).toFixed(1)} ${(m(1) + w.think * u * 1.2 * Math.sin(t / 420)).toFixed(1)}`; }
  return d;
};
const fcSvg = (cls, cloud) => `<svg class="chf ${cls}" viewBox="${cloud ? '0 -40 130 130' : '1 12 96 82'}" aria-hidden="true"><g class="f-h"><path class="f-l"/><circle class="f-e"/><circle class="f-e"/></g>${cloud ? '<g class="f-c"><circle class="f-p" cx="84" cy="19" r="2.600"/><circle class="f-p" cx="90" cy="9" r="3.800"/><path d="M82 -5C72 -5 71 -18 80 -19C79 -31 94 -36 100 -28C106 -36 120 -31 118 -20C128 -19 127 -5 117 -5Z"/><circle class="f-d" cx="89" cy="-16" r="3"/><circle class="f-d" cx="99.500" cy="-16" r="3"/><circle class="f-d" cx="110" cy="-16" r="3"/></g>' : ''}</svg>`;
function fcDraw() {
  const all = document.querySelectorAll('.chf'); if (!all.length) return; const t = FC.t, w = FC.w, d = FC_GL + fcMouth(t);
  const tilt = (-5 * w.think * (.7 + .3 * Math.sin(t / 700)) + 1.6 * w.talk * Math.sin(t / 190)).toFixed(2), up = (1.3 * w.talk * Math.sin(t / 130) - 2.5 * w.happy * Math.abs(Math.sin(t / 200))).toFixed(2), ry = Math.max(.7, 3.7 * (1 - FC.blink) * (1 - .12 * w.think));
  all.forEach(s => {
    s.querySelector('.f-h').setAttribute('transform', `translate(0 ${up}) rotate(${tilt} 50 60)`); s.querySelector('.f-l').setAttribute('d', d);
    s.querySelectorAll('.f-e').forEach((e, i) => { e.setAttribute('r', 3.7); e.setAttribute('transform', `translate(${(30 + i * 40 + FC.px).toFixed(2)} ${(42.5 + FC.py).toFixed(2)}) scale(1 ${(ry / 3.7).toFixed(3)})`); });
    const c = s.querySelector('.f-c'); if (!c) return; const k = w.think; c.style.opacity = k.toFixed(2);
    c.querySelectorAll('.f-p').forEach((p, i) => p.setAttribute('transform', `translate(0 ${(1.2 * Math.sin(t / 330 + i)).toFixed(2)})`));
    const b = c.querySelector('path'), y = 1.6 * Math.sin(t / 520), z = .55 + .45 * k + .015 * Math.sin(t / 380); b.setAttribute('transform', `translate(${(99 - 99 * z).toFixed(2)} ${(y - 16 + 16 * z).toFixed(2)}) scale(${z.toFixed(3)})`);
    c.querySelectorAll('.f-d').forEach((p, i) => { const q = Math.max(0, Math.sin(t / 240 - i * .95)); p.setAttribute('transform', `translate(0 ${(y - 3.4 * q).toFixed(2)})`); p.style.opacity = (.35 + .65 * q).toFixed(2); });
  });
}
function fcStep(now) {
  const dt = Math.min(60, now - FC.last); if (dt < 30) return; FC.last = now; FC.t += dt; const t = FC.t;
  if (FC.until && now > FC.until) { FC.mood = FC.next; FC.until = 0; FC.next = 'idle'; }
  const k = 1 - Math.exp(-dt / 110); let sum = 0; for (const m in FC.w) { FC.w[m] += ((m === FC.mood ? 1 : 0) - FC.w[m]) * k; sum += FC.w[m]; } for (const m in FC.w) FC.w[m] /= sum;
  /* a blink every few seconds, sometimes two */
  if (t > FC.bAt + 190) FC.bAt = t + (Math.random() < .2 ? 120 : 2200 + Math.random() * 2600); FC.blink = t > FC.bAt ? Math.sin(Math.PI * Math.min(1, (t - FC.bAt) / 190)) : 0;
  if (t > FC.lAt) { FC.look = Math.random() < .45 ? [0, 0] : [(Math.random() - .5) * 10, (Math.random() - .5) * 5]; FC.lAt = t + 1100 + Math.random() * 2200; }
  const [x, y] = FC.mood === 'think' ? [4.5 + 1.5 * Math.sin(t / 900), -5] : FC.mood === 'read' ? [-2 + 3.5 * Math.sin(t / 420), 5.5] : FC.mood === 'talk' ? [1.5 * Math.sin(t / 600), 1] : FC.mood === 'happy' ? [0, 0] : FC.look;
  const e = 1 - Math.exp(-dt / 90); FC.px += (x - FC.px) * e; FC.py += (y - FC.py) * e; fcDraw();
}
const fcLoop = n => { fcStep(n); FC.raf = requestAnimationFrame(fcLoop); };
/* with reduced motion the face still changes mood, but it holds still */
function fcStill() { for (const m in FC.w) FC.w[m] = m === FC.mood ? 1 : 0; [FC.px, FC.py] = FC.mood === 'think' ? [4.5, -5] : [0, FC.mood === 'read' ? 5 : 0]; FC.blink = 0; FC.t = 400; fcDraw(); }
function fcMood(m, ms, next) { FC.mood = m; FC.until = ms ? performance.now() + ms : 0; FC.next = next || 'idle'; if (calm()) { if (ms) { FC.mood = FC.next; FC.until = 0; } fcStill(); } }
function fcGo() { cancelAnimationFrame(FC.raf); if (calm()) fcStill(); else if (!document.hidden) FC.raf = requestAnimationFrame(fcLoop); }
document.addEventListener('visibilitychange', fcGo);
