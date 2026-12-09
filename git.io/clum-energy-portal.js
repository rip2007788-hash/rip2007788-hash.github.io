/* Cℓum.exe — Energy Portal for WRITE TO ME */
(() => {
  const button = document.querySelector('.contact-button[href*="t.me"]');
  if (!button) return;

  let busy = false;
  const destination = button.href;

  function createPortal() {
    const overlay = document.createElement('div');
    overlay.id = 'clum-contact-portal';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
      <div class="portal-particles" aria-hidden="true"></div>
      <div class="portal-vignette" aria-hidden="true"></div>
      <div class="portal-core" aria-hidden="true"></div>
      <div class="portal-ring ring-one" aria-hidden="true"></div>
      <div class="portal-ring ring-two" aria-hidden="true"></div>
      <div class="portal-label">OPENING DIRECT MESSAGES</div>`;
    document.body.appendChild(overlay);

    const particles = overlay.querySelector('.portal-particles');
    for (let i = 0; i < 54; i++) {
      const particle = document.createElement('i');
      particle.className = 'portal-particle';
      const angle = Math.random() * Math.PI * 2;
      const distance = 90 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * .48;
      particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      particle.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
      particle.style.setProperty('--size', `${2 + Math.random() * 4}px`);
      particle.style.setProperty('--delay', `${Math.random() * .35}s`);
      particle.style.setProperty('--duration', `${.85 + Math.random() * .65}s`);
      particles.appendChild(particle);
    }
    requestAnimationFrame(() => {
      document.body.classList.add('clum-contact-animating');
      overlay.classList.add('is-active');
    });
    return overlay;
  }

  button.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || busy) return;
    event.preventDefault();
    busy = true;

    // Keep the animation in the current tab: no about:blank popup.
    const overlay = createPortal();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = reduced ? 180 : 2450;

    window.setTimeout(() => {
      window.location.assign(destination);
    }, wait);
  });
})();
