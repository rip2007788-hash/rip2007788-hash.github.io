/* Cℓum.exe — Energy Orb. Render only while the pointer is moving. */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const interactive = 'a,button,[role="button"],input,select,textarea,summary,label,.game-card';
  const lowPower = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const pool = [];
  let layer, orb, wave, frame, lastTime, lastX, lastY, x, y, next = 0;

  function mount() {
    layer = document.createElement('div');
    layer.id = 'clum-pointer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div id="clum-energy-orb"><span class="orb-aura"></span><span class="orb-core"></span></div><i class="clum-orb-wave"></i>';
    orb = layer.firstElementChild;
    wave = layer.lastElementChild;
    for (let i = 0; i < (lowPower ? 9 : 16); i++) {
      const dot = document.createElement('i');
      dot.className = 'clum-orb-trail';
      pool.push(dot);
      layer.appendChild(dot);
    }
    document.body.appendChild(layer);
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    root.classList.remove('clum-orb-active');
    if (layer) layer.hidden = true;
  }

  const at = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';
  function render(now) {
    frame = 0;
    orb.style.transform = at(x, y);
    const dx = x - lastX, dy = y - lastY;
    if (lastTime && (now - lastTime < (lowPower ? 35 : 21) || Math.hypot(dx, dy) < 6)) return;
    if (lastTime && layer.animate) {
      const dot = pool[next++ % pool.length];
      // Carry a little momentum into the afterglow, even on high-refresh screens.
      const drift = Math.min(.25, 8 / Math.hypot(dx, dy));
      dot.animate([
        { transform: at(x, y) + ' scale(' + (.58 + Math.random() * .52) + ')', opacity: .8 },
        { transform: at(x + dx * drift, y + dy * drift - 3) + ' scale(.06)', opacity: 0 }
      ], { duration: 325, easing: 'ease-out' });
    }
    lastTime = now;
    lastX = x;
    lastY = y;
  }

  function move(e) {
    if (!fine.matches || e.pointerType === 'touch' || e.target.closest?.('dialog[open],textarea,input,[contenteditable="true"]')) {
      if (layer && !layer.hidden) hide();
      return;
    }
    if (!layer) mount();
    x = e.clientX;
    y = e.clientY;
    layer.hidden = false;
    root.classList.add('clum-orb-active');
    orb.classList.toggle('is-hovering', !!e.target.closest?.(interactive));
    orb.classList.toggle('is-near', !!e.target.closest?.('[data-anomaly]'));
    if (!frame) frame = requestAnimationFrame(render);
  }

  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerdown', e => {
    move(e);
    if (!layer || layer.hidden || !wave.animate) return;
    const pos = at(x, y);
    wave.animate([
      { opacity: .95, transform: pos + ' scale(.25)' },
      { opacity: 0, transform: pos + ' scale(5.5)' }
    ], { duration: 510, easing: 'cubic-bezier(.15,.7,.25,1)' });
  }, { passive: true });
  document.addEventListener('pointerleave', hide);
  document.addEventListener('visibilitychange', hide);
  window.addEventListener('pagehide', hide);
  window.addEventListener('blur', hide);
  fine.addEventListener?.('change', hide);
})();
