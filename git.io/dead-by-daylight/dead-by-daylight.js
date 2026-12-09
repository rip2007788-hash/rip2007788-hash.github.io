(() => {
  const idElement = document.getElementById('player-id');
  const status = document.querySelector('.copy-status');
  const copyButtons = document.querySelectorAll('[data-copy]');
  if (!idElement || !status) return;

  let statusTimer;
  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const playerId = idElement.textContent.trim();
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(playerId);
        } else {
          const temporary = document.createElement('textarea');
          temporary.value = playerId;
          temporary.setAttribute('readonly', '');
          temporary.style.position = 'absolute';
          temporary.style.left = '-9999px';
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand('copy');
          temporary.remove();
          if (!copied) throw new Error('Copy failed');
        }
        status.textContent = 'PLAYER ID COPIED';
        copyButtons.forEach((item) => item.classList.add('is-copied'));
      } catch (error) {
        status.textContent = 'COPY FAILED — SELECT ID MANUALLY';
      }
      window.clearTimeout(statusTimer);
      statusTimer = window.setTimeout(() => {
        status.textContent = '';
        copyButtons.forEach((item) => item.classList.remove('is-copied'));
      }, 2400);
    });
  });
})();
