/* Cℓum.exe — contact and Project NULL share the same energy portal. */
(() => {
  const app = window.Clum ||= {};
  const button = document.querySelector('.contact-button[href*="t.me"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let overlay, timer, frame, busy = false;

  function reset() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    overlay?.remove();
    overlay = null;
    busy = false;
    document.body.classList.remove('clum-contact-animating');
  }

  function translate() {
    const label = overlay?.querySelector('.portal-label');
    if (label) label.textContent = app.t?.('ОТКРЫВАЮ ДИАЛОГ', 'OPENING DIRECT MESSAGES') || 'OPENING DIRECT MESSAGES';
  }

  function createPortal(secret) {
    overlay = document.createElement('div');
    overlay.id = 'clum-contact-portal';
    overlay.classList.toggle('is-null', secret);
    overlay.setAttribute('role', 'status');
    overlay.innerHTML = `
      <div class="portal-particles" aria-hidden="true"></div>
      <div class="portal-vignette" aria-hidden="true"></div>
      <div class="portal-core" aria-hidden="true"></div>
      <div class="portal-ring ring-one" aria-hidden="true"></div>
      <div class="portal-ring ring-two" aria-hidden="true"></div>`;
    if (!secret) {
      const label = document.createElement('div');
      label.className = 'portal-label';
      overlay.appendChild(label);
      translate();
    }
    const particles = overlay.querySelector('.portal-particles');
    const small = innerWidth <= 700 || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
    for (let i = 0; i < (small ? 20 : 54); i++) {
      const particle = document.createElement('i');
      particle.className = 'portal-particle';
      const angle = Math.random() * Math.PI * 2;
      const distance = 90 + Math.random() * Math.max(innerWidth, innerHeight) * .48;
      particle.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      particle.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      particle.style.setProperty('--size', 2 + Math.random() * 4 + 'px');
      particle.style.setProperty('--delay', Math.random() * .2 + 's');
      particle.style.setProperty('--duration', .58 + Math.random() * .4 + 's');
      particles.appendChild(particle);
    }
    document.body.appendChild(overlay);
    frame = requestAnimationFrame(() => {
      if (!overlay) return;
      document.body.classList.add('clum-contact-animating');
      overlay.classList.add('is-active');
    });
  }

  function open(callback, secret) {
    if (busy) return;
    busy = true;
    const finish = () => {
      reset();
      callback();
    };
    try {
      app.sound?.(secret ? 'pulse' : 'portal');
      if (!reduced.matches && !document.hidden) {
        createPortal(secret);
        timer = setTimeout(finish, secret ? 1350 : 1250);
        return;
      }
    } catch { /* An optional effect must never strand the user. */ }
    finish();
  }

  app.portal = callback => open(callback, true);
  button?.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(() => location.assign(button.href), false);
  });
  window.addEventListener('clum:lang', translate);
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
})();
