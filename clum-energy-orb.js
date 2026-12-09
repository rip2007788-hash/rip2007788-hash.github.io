/* Cℓum.exe — Energy Orb cursor */
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.documentElement.classList.add('clum-orb-active');
  const orb = document.createElement('div');
  orb.id = 'clum-energy-orb';
  orb.innerHTML = '<span class="orb-aura"></span><span class="orb-core"></span>';
  document.body.appendChild(orb);

  let lastTrailAt = 0, lastX = -100, lastY = -100, activeDots = 0;
  function trail(x, y) {
    if (activeDots >= 16) return;
    const dot = document.createElement('i');
    dot.className = 'clum-orb-trail';
    const size = 4 + Math.random() * 5;
    dot.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    document.body.appendChild(dot);
    activeDots++;
    dot.addEventListener('animationend', () => { dot.remove(); activeDots--; }, { once: true });
  }
  document.addEventListener('pointermove', e => {
    orb.style.left = `${e.clientX}px`;
    orb.style.top = `${e.clientY}px`;
    orb.classList.add('is-visible');
    const now = performance.now();
    if (Math.hypot(e.clientX-lastX, e.clientY-lastY) > 7 && now-lastTrailAt > 18) {
      trail(e.clientX, e.clientY);
      lastTrailAt = now; lastX = e.clientX; lastY = e.clientY;
    }
  }, { passive: true });

  const interactive = 'a,button,[role="button"],input,select,textarea,summary,label';
  document.addEventListener('pointerover', e => {
    if (e.target.closest && e.target.closest(interactive)) orb.classList.add('is-hovering');
  });
  document.addEventListener('pointerout', e => {
    if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(interactive))
      orb.classList.remove('is-hovering');
  });
  document.addEventListener('pointerdown', e => {
    const wave = document.createElement('i');
    wave.className = 'clum-orb-wave';
    wave.style.left = `${e.clientX}px`;
    wave.style.top = `${e.clientY}px`;
    document.body.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
  }, { passive: true });
  document.addEventListener('pointerleave', () => orb.classList.remove('is-visible'));
  document.addEventListener('pointerenter', () => orb.classList.add('is-visible'));
})();
