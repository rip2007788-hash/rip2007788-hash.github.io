const petalsRoot = document.getElementById('petals');
const petalCount = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : window.matchMedia('(max-width: 600px)').matches ? 10 : 18;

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

(() => {
  const screen = document.getElementById('boot-screen');
  const menu = document.querySelector('.landing');
  if (document.documentElement.classList.contains('boot-already-seen')) {
    screen.remove();
    return;
  }
  const short = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = document.getElementById('boot-skip');
  const text = document.getElementById('boot-status');
  const bar = document.getElementById('boot-progress-bar');
  const percent = document.getElementById('boot-percent');
  const stages = [
    [0, 'INITIALIZING PERSONAL SPACE'],
    [27, Clum.t('ПРОВЕРКА СИСТЕМЫ','CHECKING SYSTEM INTEGRITY')],
    [49, Clum.t('ЗАГРУЗКА ИГР','LOADING GAME MODULES')],
    [73, Clum.t('ПОДКЛЮЧЕНИЕ','ESTABLISHING CONNECTION')],
    [91, Clum.t('ЗАПУСК ИНТЕРФЕЙСА','STARTING INTERFACE')],
    [100, 'WELCOME TO Cℓum.exe']
  ];
  let timer, done = false;
  function show(n){
    text.textContent = stages.filter(([min])=>n>=min).at(-1)[1];
    bar.style.width = n+'%';
    percent.textContent = String(n).padStart(2,'0')+'%';
  }
  function finish(){
    if(done) return;
    done=true;
    clearTimeout(timer);
    try { localStorage.setItem('clum_boot_completed','1'); } catch {}
    show(100);
    menu.inert=false;
    screen.inert=true;
    screen.classList.add('is-closing');
    setTimeout(()=>screen.remove(),short?0:560);
  }
  menu.inert=true;
  skip.focus({preventScroll:true});
  skip.addEventListener('click',finish);
  screen.addEventListener('keydown',e=>{
    if(e.key==='Escape') finish();
    if(e.key==='Tab'){e.preventDefault();skip.focus()}
  });
  const began=performance.now();
  function tick(){
    if(done)return;
    const value=Math.min(100,Math.floor((performance.now()-began)/16));
    show(value);
    timer=setTimeout(value===100?finish:tick,value===100?210:55);
  }
  if(short) timer=setTimeout(finish,260);
  else tick();
})();
