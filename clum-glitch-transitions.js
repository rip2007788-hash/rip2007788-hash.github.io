/* Cℓum.exe — Digital Glitch page transitions */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = 500;
  const bandCount = 12;

  function makeLayer(mode) {
    const layer = document.createElement('div');
    layer.id = 'clum-glitch-layer';
    layer.className = `is-${mode}`;
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < bandCount; i++) {
      const band = document.createElement('span');
      band.className = 'glitch-band';
      const direction = i % 2 === 0 ? -1 : 1;
      const delay = mode === 'exit' ? Math.floor(Math.random() * 95) : i * 13;
      band.style.setProperty('--band-top', `${(100 / bandCount) * i}%`);
      band.style.setProperty('--band-height', `${100 / bandCount + .15}%`);
      band.style.setProperty('--band-delay', `${delay}ms`);
      band.style.setProperty('--from-x', `${direction * (105 + Math.random() * 35)}%`);
      band.style.setProperty('--mid-x', `${direction * (4 + Math.random() * 13)}%`);
      band.style.setProperty('--to-x', `${-direction * (105 + Math.random() * 35)}%`);
      layer.appendChild(band);
    }
    document.body.appendChild(layer);
    return layer;
  }

  // Animate the page arriving after an internal navigation.
  let entering = false;
  try {
    entering = sessionStorage.getItem('clum_glitch_enter') === '1';
    sessionStorage.removeItem('clum_glitch_enter');
  } catch (e) {}
  if (entering && !reduceMotion) {
    const layer = makeLayer('enter');
    document.body.classList.add('clum-glitch-enter');
    window.setTimeout(() => {
      layer.remove();
      document.body.classList.remove('clum-glitch-enter');
    }, duration + 180);
  }

  if (reduceMotion) return;

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank') return;
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') ||
        rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    let destination;
    try { destination = new URL(link.href, window.location.href); } catch (e) { return; }
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname &&
        destination.search === window.location.search &&
        destination.hash) return;
    if (destination.href === window.location.href) return;

    event.preventDefault();
    if (window.__clumGlitchNavigating) return;
    window.__clumGlitchNavigating = true;
    try { sessionStorage.setItem('clum_glitch_enter', '1'); } catch (e) {}
    document.body.classList.add('clum-glitch-exit');
    makeLayer('exit');
    window.setTimeout(() => { window.location.href = destination.href; }, duration);
  }, true);
})();
