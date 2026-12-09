const petalsRoot = document.getElementById('petals');
const petalCount = window.matchMedia('(max-width: 600px)').matches ? 15 : 25;

for (let i = 0; i < petalCount; i++) {
  const petal = document.createElement('span');
  petal.className = 'petal';
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.setProperty('--size', `${5 + Math.random() * 9}px`);
  petal.style.setProperty('--duration', `${9 + Math.random() * 13}s`);
  petal.style.setProperty('--delay', `${-Math.random() * 20}s`);
  petal.style.setProperty('--drift', `${-55 + Math.random() * 110}px`);
  petal.style.setProperty('--opacity', `${0.35 + Math.random() * 0.5}`);
  petalsRoot.appendChild(petal);
}

const toast = document.getElementById('toast');
let toastTimer;
document.querySelectorAll('[data-section]').forEach((button) => {
  button.addEventListener('click', () => {
    const section = button.dataset.section === 'games' ? 'GAME PROFILES' : 'SOCIAL MEDIA';
    toast.textContent = `${section} — раздел добавим следующим этапом`;
    toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2300);
  });
});


// First-visit startup sequence. No page-transition animation is included.
(() => {
  const screen = document.getElementById('boot-screen');
  if (!screen) return;
  let completed = false;
  try { completed = localStorage.getItem('clum_boot_completed') === '1'; } catch (e) {}
  if (completed) { screen.remove(); return; }

  const status = document.getElementById('boot-status');
  const bar = document.getElementById('boot-progress-bar');
  const percent = document.getElementById('boot-percent');
  const skip = document.getElementById('boot-skip');
  const stages = [
    [8, 'INITIALIZING PERSONAL SPACE'],
    [27, 'CHECKING SYSTEM INTEGRITY'],
    [49, 'LOADING GAME MODULES'],
    [73, 'ESTABLISHING CONNECTION'],
    [91, 'STARTING INTERFACE'],
    [100, 'WELCOME TO Cℓum.exe']
  ];
  let progress = 0;
  let stage = 0;
  let interval;

  function finish() {
    if (interval) clearInterval(interval);
    try { localStorage.setItem('clum_boot_completed', '1'); } catch (e) {}
    bar.style.width = '100%';
    percent.textContent = '100%';
    status.textContent = 'WELCOME TO Cℓum.exe';
    screen.classList.add('is-closing');
    window.setTimeout(() => screen.remove(), 600);
  }

  interval = window.setInterval(() => {
    progress = Math.min(100, progress + 2 + Math.random() * 5);
    while (stage < stages.length - 1 && progress >= stages[stage + 1][0]) stage++;
    const value = Math.min(100, Math.round(progress));
    bar.style.width = value + '%';
    percent.textContent = String(value).padStart(2, '0') + '%';
    status.textContent = stages[stage][1];
    if (progress >= 100) window.setTimeout(finish, 260);
  }, 65);

  skip.addEventListener('click', finish);
})();

