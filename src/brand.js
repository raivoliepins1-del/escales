/* ---------- LayGo brand: one colour per city (from the team's Code.json) and the drawn logo ----------
   CLR: airport code → [background, text, theme]. Theme: menthe = chill, indigo = explore, framboise = vibrant. */
const CLR = /*@citycolors*/;
const clr = c => CLR[c] || ['#000000', '#FFFFFF', ''];
const cityCss = c => `--city:${clr(c)[0]};--cityT:${clr(c)[1]}`;
/* the open city colours its window, its pop ups and LayGo Live */
const cityOn = c => { const s = document.documentElement.style; s.setProperty('--city', clr(c)[0]); s.setProperty('--cityT', clr(c)[1]); };
const cityOff = () => { const s = document.documentElement.style; s.removeProperty('--city'); s.removeProperty('--cityT'); };
const LOGO = /*@logo*/;
/* the brand's route line: two points for the trip, a ring in the city colour for each layover */
const routeLine = (a, hubs, b) => `<span class="rl" aria-hidden="true"><span class="rl-p">${esc(a)}</span>${hubs.map(h => `<span class="rl-h" style="${cityCss(h)}">${esc(h)}</span>`).join('')}<span class="rl-p">${esc(b)}</span></span>`;
