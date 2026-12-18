(() => {
  const { profiles } = Clum;
  document.querySelectorAll('[data-network]').forEach(link => {
    link.href = profiles[link.dataset.network];
  });
  document.getElementById('tiktok-name').textContent = new URL(profiles.tiktok).pathname.split('/')[1];
  const button = document.getElementById('discord');
  document.getElementById('discord-name').textContent = profiles.discord;
  button.addEventListener('click', () => Clum.copy(profiles.discord, button));
  function translateCopy() {
    const label = Clum.t('Скопировать имя в Discord', 'Copy Discord username');
    button.setAttribute('aria-label', label + ' ' + profiles.discord);
    button.title = label;
  }
  translateCopy();
  window.addEventListener('clum:lang', translateCopy);
})();

(() => {
  const panel = document.querySelector('.art-panel');
  const dial = document.getElementById('dial');
  const icon = panel.querySelector('.satellite');
  const icons = Array.from(icon.querySelectorAll('svg'));
  const stations = [
    {name:'TikTok', frequency:'88.1', radius:'25%', period:'17s', target:'[data-network="tiktok"]'},
    {name:'Discord', frequency:'97.5', radius:'38%', period:'23s', target:'#discord'},
    {name:'Steam', frequency:'106.9', radius:'50%', period:'29s', target:'[data-network="steam"]'}
  ];
  let current = -1;
  function describe() {
    const s = stations[current];
    dial.setAttribute('aria-label', Clum.t('Частота','Frequency'));
    dial.setAttribute('aria-valuetext', s.frequency + Clum.t(' МГц, ',' MHz, ') + s.name);
    dial.title = document.getElementById('dial-help').textContent;
    icon.title = current === 1 ? Clum.t('Скопировать ник Discord','Copy Discord username') :
      Clum.t('Открыть ','Open ') + s.name;
    icon.setAttribute('aria-label',icon.title);
  }
  function tune(index) {
    const next = Math.max(0, Math.min(stations.length - 1, index));
    if (next === current) return;
    if (current !== -1) Clum.sound('pulse');
    current = next;
    const s = stations[current];
    panel.style.setProperty('--tuning', current);
    document.getElementById('frequency').textContent = s.frequency;
    document.getElementById('station').textContent = s.name;
    dial.setAttribute('aria-valuenow', current + 1);
    icon.style.setProperty('--radius',s.radius);
    icon.style.setProperty('--period',s.period);
    icons.forEach((svg,i)=>svg.classList.toggle('active',i===current));
    describe();
  }
  const cycle = () => tune((current+1) % stations.length);
  dial.addEventListener('keydown', e => {
    switch(e.key) {
      case 'ArrowRight': case 'ArrowUp': tune(current+1); break;
      case 'ArrowLeft': case 'ArrowDown': tune(current-1); break;
      case 'Home': tune(0); break;
      case 'End': tune(stations.length-1); break;
      case 'Enter': case ' ': if (!e.repeat) cycle(); break;
      default: return;
    }
    e.preventDefault();
  });
  let drag;
  dial.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    dial.focus({preventScroll:true});
    dial.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:current};
  });
  dial.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=drag.y-e.clientY;
    if (!drag.axis && Math.hypot(dx,dy)>6) drag.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';
    if (drag.axis) tune(drag.start+Math.round((drag.axis==='x'?dx:dy)/34));
  });
  dial.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.axis) cycle();
    drag = null;
  });
  dial.addEventListener('lostpointercapture',()=>{drag=null});
  dial.addEventListener('click', e => { if (e.detail===0) cycle(); });
  icon.addEventListener('click',()=>document.querySelector(stations[current].target).click());
  window.addEventListener('clum:lang',describe);
  tune(0);
  panel.querySelector('.receiver').hidden=false;
  icon.hidden=false;
})();
