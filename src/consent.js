/* Cookie choice. Partner scripts (Travelpayouts Drive, the GetYourGuide widget) load only after a yes.
   Goes in the <head> through build.py. Kept on the device for 6 months, then asked again. */
(function () {
  var KEY = 'escale_cookies', MONTHS6 = 182 * 864e5, choice = null, loaded = false, box = null, back = null;
  var T = {
    fr: { h: 'Cookies', p: 'Les cookies disent à nos partenaires que tu viens de LayGo. D’accord ?',
      own: 'Travelpayouts et GetYourGuide mesurent les visites et nous versent une commission si tu réserves. Le site marche aussi sans. Ta langue et ta dernière recherche restent sur ton appareil.', no: 'Non', yes: 'OK', foot: 'Gérer les cookies', nowY: 'Choix actuel : accepté.', nowN: 'Choix actuel : refusé.' },
    en: { h: 'Cookies', p: 'Cookies tell our partners you came from LayGo. OK?',
      own: 'Travelpayouts and GetYourGuide measure visits and pay us a commission if you book. The site works without them too. Your language and last search stay on your device.', no: 'No', yes: 'OK', foot: 'Manage cookies', nowY: 'Current choice: accepted.', nowN: 'Current choice: rejected.' }
  };
  var tx = function () { return T[document.documentElement.lang === 'en' ? 'en' : 'fr']; };
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.ok === 'boolean' && Date.now() - s.t < MONTHS6) choice = s.ok; } catch (e) {}

  function drive() {
    if (loaded) return; loaded = true;
    var script = document.createElement('script'); script.async = 1; script.setAttribute('data-cmp-ab', '2');
    script.src = 'https://tpembars.com/NjE5NTIx.js?t=619521'; document.head.appendChild(script);
  }
  /* after a no, remove what the partners left; our own keys start with escale or laygo */
  function clean() {
    try { Object.keys(localStorage).forEach(function (k) { if (!/^(escale|laygo)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    var host = location.hostname, root = host.split('.').slice(-2).join('.');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim(); if (!n) return;
      ['', ';domain=' + host, ';domain=.' + host, ';domain=.' + root].forEach(function (d) { document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d; });
    });
  }
  function close() { if (!box) return; box.remove(); box = null; document.documentElement.classList.remove('cc-on'); if (back && back.isConnected) back.focus(); back = null; }
  function set(ok) {
    var was = loaded; choice = ok;
    try { localStorage.setItem(KEY, JSON.stringify({ ok: ok, t: Date.now() })); } catch (e) {}
    close();
    if (ok) { drive(); document.dispatchEvent(new Event('lgconsent')); }
    else { clean(); if (was) location.reload(); }   // a script that already runs can only be stopped by loading the page again
  }
  function fill() {
    var f = document.getElementById('ccF'); if (f) f.textContent = tx().foot;
    if (!box) return; var x = tx();
    box.setAttribute('aria-label', x.h);
    box.innerHTML = '<b></b><p></p><p class="cc-own"></p><div><button type="button"></button><button type="button"></button></div>';
    box.children[0].textContent = x.h; box.children[1].textContent = x.p;
    box.children[2].textContent = choice === null ? '' : (choice ? x.nowY : x.nowN) + ' ' + x.own;
    var b = box.querySelectorAll('button'); b[0].textContent = x.no; b[1].textContent = x.yes;
    b[0].onclick = function () { set(false); }; b[1].onclick = function () { set(true); };
  }
  function open(from) {
    if (!box) { box = document.createElement('section'); box.id = 'cc'; box.tabIndex = -1; document.body.insertBefore(box, document.body.firstChild); document.documentElement.classList.add('cc-on'); }
    fill(); box.classList.toggle('full', choice !== null); if (from) { back = from; box.focus(); }
  }
  window.lgConsent = { ok: function () { return choice === true; }, open: open, set: set };

  if (choice) drive(); else clean();
  document.addEventListener('DOMContentLoaded', function () {
    var w = document.querySelector('footer .wrap') || document.querySelector('footer');
    if (w) { var f = document.createElement('button'); f.type = 'button'; f.id = 'ccF'; f.onclick = function () { open(f); }; w.appendChild(f); }
    fill(); if (choice === null) open();
    new MutationObserver(fill).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  });
})();
