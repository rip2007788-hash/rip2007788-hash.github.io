/* Cℓum.exe — carry the chosen game's signature through both halves of a cut. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'clum_glitch_enter';
  const games = ['valorant', 'mobile-legends', 'dead-by-daylight', 'dota-2'];
  let layer, timer, leaving = false;

  function reset() {
    clearTimeout(timer);
    layer?.remove();
    layer = null;
    leaving = false;
  }

  function show(mode, theme) {
    layer = document.createElement('div');
    layer.id = 'clum-glitch-layer';
    layer.className = 'is-' + mode;
    layer.dataset.theme = theme;
    layer.setAttribute('aria-hidden', 'true');
    const count = innerWidth < 700 || navigator.hardwareConcurrency <= 4 ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const strip = document.createElement('span');
      strip.className = 'glitch-band';
      const sign = i % 2 ? 1 : -1;
      strip.style.setProperty('--band-top', (100 / count * i) + '%');
      strip.style.setProperty('--band-height', (100 / count + .15) + '%');
      strip.style.setProperty('--delay', Math.floor(Math.random() * 45) + 'ms');
      strip.style.setProperty('--edge', sign * 104 + '%');
      strip.style.setProperty('--split', sign * (5 + Math.random() * 9) + '%');
      layer.appendChild(strip);
    }
    document.body.appendChild(layer);
  }

  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    const entry = JSON.parse(raw);
    if (!reduced.matches && entry?.path === location.pathname && Date.now() - entry.time < 10000) {
      show('enter', games.includes(entry.theme) ? entry.theme : 'home');
      timer = setTimeout(reset, 340);
    }
  } catch { reset(); }

  document.addEventListener('click', event => {
    if (reduced.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) ||
        (url.pathname === location.pathname && url.search === location.search)) return;

    if (leaving) { event.preventDefault(); return; }
    reset();
    const theme = games.find(game => url.pathname.endsWith('/' + game + '/index.html')) ||
      (games.includes(document.body.dataset.page) ? document.body.dataset.page : 'home');
    try {
      show('exit', theme);
      window.Clum?.sound?.(link.matches('.game-card') ? 'card' : 'glitch');
    } catch {
      reset();
      return; // Native navigation still works if an effect fails.
    }
    event.preventDefault();
    leaving = true;
    timer = setTimeout(() => {
      try {
        sessionStorage.setItem(key, JSON.stringify({ path: url.pathname, theme, time: Date.now() }));
      } catch { /* Storage is optional. */ }
      // Never keep a dark overlay or a disabled link on a cancelled navigation.
      timer = setTimeout(reset, 400);
      location.assign(url.href);
    }, 290);
  });
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
})();
