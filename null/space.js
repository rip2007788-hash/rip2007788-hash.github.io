// Loaded on discovery. Only template constants and bounded numeric puzzle state enter the markup.
// Progress checkpoints: collection → portal → scan → decode → circuit → rings → restored.
const games = ['VALORANT','MLBB','DBD','DOTA 2'];
const symbols = ['N','L','L','U'];
const serials = [1,4,3,2];
const t = (ru,en) => window.Clum.t(ru,en);
const sound = name => window.Clum.sound?.(name);
const button = (cmd, label, cls='', extra='') =>
  `<button type="button" class="${cls}" data-n="${cmd}" ${extra}>${label}</button>`;
const link = (to,name) => `<a href="../${to}/index.html">${name} ↗</a>`;
const ids = [0,1,2,3];
const heading = (title,details='') =>
  `<h2 id="n-title" tabindex="-1">${title}</h2>${details ? `<p>${details}</p>` : ''}`;
const reset = () => button('retry',t('Сначала','Reset'));
const back = () => button('map',t('К следам','Traces'));
const dash = (text) => `<div class="n-nav">${text}</div>`;
const cardArt = n => ['valorant','mlbb','dbd','dota'][n];
const directions = ['up','right','down','left'];
const fragments = [2,0,3,1];
const initialTiles = [2,0,3,0,1,3,1,3,2];
const targetTurn = [0,1,2,0,1,3,3,1,2];
const north = 0, east = 1, south = 2, west = 3;
const ports = i => [1,4,7].includes(i) ? [north,south] : [north,east];
const pin = (turn, radius) => [
  (50+radius*Math.sin(turn*2*Math.PI)).toFixed(2),
  (50-radius*Math.cos(turn*2*Math.PI)).toFixed(2)
];
function dial(x,inner=false) {
  const ticks = Array.from({length:12},(_,i) =>
    `<path d="M50 4v${i%3===0 ? 9:5}" transform="rotate(${i*30} 50 50)"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">
    ${ticks}<circle cx="50" cy="50" r="31" stroke-width="4" stroke-dasharray="179 17"
       transform="rotate(${x*30-82} 50 50)"/>${inner ? '<circle cx="50" cy="50" r="17"/>' : ''}</svg>`;
}
function rings(a,b) {
  const orbit = (phase,r,color) => {
    const [x,y] = pin(phase/8,r);
    return `<circle cx="50" cy="50" r="${r}" stroke="${color}" opacity=".6"/>
      <circle cx="${x}" cy="${y}" r="3.3" fill="${color}"/>`;
  };
  return `<svg class="n-rings" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".6" aria-hidden="true">
    ${Array.from({length:8},(_,i)=>`<path d="M50 3v${i?5:21}" transform="rotate(${45*i} 50 50)"/>`).join('')}
    ${orbit(a,39,'#9bfbef')}${orbit(b,29,'#ffc586')}
    <path d="M50 1l2.2 2.2L50 5.4 47.8 3.2Z" fill="currentColor"/>
    <text x="50" y="58" text-anchor="middle" fill="currentColor" font-size="24">ℓ</text></svg>`;
}
// A signal enters at the top left. It must visit all nine junctions and leave at the bottom right.
function circuit(tiles) {
  let i=0,from=north;
  const live=new Set();
  while (!live.has(i)) {
    const conn = ports(i).map(p=>(p+tiles[i])%4);
    if (!conn.includes(from)) break;
    live.add(i);
    const out=conn.find(p=>p!==from);
    if (i===8 && out===south && live.size===9) return {live,done:true};
    const next=i+[-3,1,3,-1][out];
    if (next<0 || next>8 || Math.abs(next%3-i%3)>1) break;
    i=next;
    from=(out+2)%4;
  }
  return {live,done:false};
}
const obstacles = new Set([1,4,8,10,14,15,21,24,28,30,31,34,37,38,39]);
const leftPath = [0,7,8,9,16,23,22,21,28,35];
const toOther = i => i + 6 - 2*(i%7);
const blocks = new Set([3,10,17,24,31,38,1,4,15,20,29,32,37,39]);
const clock = [6,0,10,3,1];
const order = [1,4,3,0,2];
const crops = [4,2,3,1];
function scene() {
  const shards = ['Cℓum.exe','SECURE SESSION','GAME PROFILES','SYSTEM BOOT','WRITE TO ME','PERSONAL SPACE'];
  return `<div class="n-world" aria-hidden="true"><div class="n-grid"></div>
    ${shards.map((s,i)=>`<i style="--j:${i}">${s}</i>`).join('')}
    ${ids.map(i=>`<div class="n-shard n-shard${i}" style="--pic:url('../assets/cards/${cardArt(i)}.webp')"></div>`).join('')}
    <div class="n-horizon"></div>
    <div class="n-dust">${Array.from({length:18},(_,i)=>`<b style="left:${i*37%100}%;top:${i*67%103}%;animation-delay:-${i*2.35}s"></b>`).join('')}</div>
    </div>`;
}

export function openSpace({page,profiles,index,state,save,persistent,replay}) {
  if (document.querySelector('#n-space')) return;
  const home = page==='home';
  const dialog = document.createElement('dialog');
  dialog.id='n-space';
  dialog.setAttribute('aria-labelledby','n-title');
  dialog.innerHTML = scene()+'<div class="n-wrap"><div class="n-body"></div></div>';
  document.body.append(dialog);
  const content = dialog.querySelector('.n-body');
  let game=index, step=state.stage, mask=state.mask;
  let mode = step && home ? room() :
    game>=0 && !(mask & 1<<game) ? 'puzzle' : 'map';
  let picks=[], alternate=false, switched=false, player=35, info='', hint=0;
  let tiles=[...initialTiles], outer=7,inner=1, attempts=0, input='';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function room() { return step===6?'done':step===5?'rings':step===4?'circuit':'terminal'; }
  const inRoom = () => ['terminal','circuit','rings','done','confirm'].includes(mode);
  const store = () => save({mask,stage:step});
  const advance = n => { step=n; store(); sound(n===6?'core':'solve'); };
  const again = () => {
    picks=[]; alternate=switched=false; player=35; outer=7; inner=1; info=''; hint=0; attempts=0;
    tiles=[...initialTiles];
  };
  function go(to) {
    again();
    mode=to;
    dialog.scrollTop=0;
    render(true);
  }
  function solved() {
    mask |= 1<<game;
    store();
    sound('fragment');
    go('reward');
  }
  function clue(...tips) {
    return `<div class="n-hints">${button('hint',hint ? t('Подсказка','Hint')+' '+hint+'/'+tips.length : t('Подсказка','Hint'))}
      ${hint ? `<span>${tips[hint-1]}</span>` : ''}</div>`;
  }
  const status = () => `<div class="n-msg" role="status">${info}</div>`;
  function map() {
    const count=ids.filter(i=>mask&1<<i).length;
    if (step) return heading(t('Кольцо замкнулось','The ring is whole'),
      t('На главной снова коснись ℓ.','Touch ℓ again on the home page.'))+
      `<div class="n-sigil">ℓ</div>`+dash(home || !persistent ? button('leave',t('К логотипу','To the logo'),'n-primary') :
        link('home',t('На главную','Home')));
    if (count===4) {
      return heading(t('Два порядка','Two orders'),t('У каждого мира два номера. Восстанови порядок второго следа.','Each world has two numbers. Restore the order of the second trace.'))+
        `<div class="n-code">${ids.map(i=>picks[i]===undefined?'·':symbols[picks[i]]).join(' ')}</div>
        <div class="n-keys">${ids.map(i=>button('take'+i,`<small>0${i+1} → 0${serials[i]}</small>
          <strong>${symbols[i]}</strong>${games[i]}`,'',picks.includes(i)?'disabled':'')).join('')}</div>`+
        status()+dash(reset())+
        clue(t('Первый номер даёт меню. Второй остался в профиле.','The first number is from the menu. The second is from the profile.'),
          t('Читай правую колонку от 01 до 04. Два L принадлежат разным мирам.','Sort the right-hand numbers from 01 to 04. The two Ls belong to different worlds.'));
    }
    const rows = ids.map(i=>{
      const found = !!(mask & 1<<i);
      const label = `<span>0${i+1}</span> <b>${games[i]}</b><span>${found?'0'+serials[i]+' / '+symbols[i]:'—'}</span>`;
      return !persistent || i===index ? button('world'+i,label,'',found?'disabled':'') :
        `<a href="../${profiles[i]}/index.html">${label}</a>`;
    }).join('');
    return heading(t('У каждого мира два номера','Each world has two numbers'),
      t('В четырёх профилях появился второй след. Ищи разомкнутое кольцо на изображении.','Four profiles carry a second trace. Look for an open ring on the artwork.'))+
      `<div class="n-rows">${rows}</div><div class="n-count">${count} / 4</div>`+
      (persistent ? dash(link('game-profiles',t('К играм','Games'))) : '');
  }
  function reward() {
    return heading(t('Фрагмент найден','Fragment recovered'),games[game])+
      `<div class="n-sigil">${symbols[game]}</div><div class="n-count">0${game+1} → 0${serials[game]}</div>`+
      dash(button('map',mask===15?t('Расшифровать','Decipher'):t('Остальные следы','Other traces'),'n-primary'));
  }
  function veto() {
    const labels = clock.map((x,i)=>button('take'+i,`${dial(x,true)}<span>${picks.includes(i)?picks.indexOf(i)+1:'·'}</span>`,
      '',`aria-label="${t('Разрыв на','Gap at')} ${x||12}" ${picks.includes(i)?'disabled':''}`)).join('');
    return heading(t('Фазы Veto','Veto phases'),t('Начни в полночь. Каждый шаг по часовой стрелке на деление длиннее предыдущего.','Start at midnight. Each clockwise step grows by one tick.'))+
      `<div class="n-veto" aria-hidden="true"></div><div class="n-clock">${labels}</div>`+
      status()+dash(reset()+back())+
      clue(t('Читай разрывы в кольцах как часы. Первый шаг — одно деление.','Read the gaps as clock positions. Start with a single tick.'),
        t('После 12 и 1 добавь 2, затем 3 и 4.','After 12 and 1, add 2, then 3, then 4.'));
  }
  function gallery() {
    const part=crops[picks.length];
    const alts = [t('Голубой механизм','Blue mechanism'),t('Рогатый шлем','Horned helmet'),t('Две дуги','Twin crescents'),t('Золотая арка','Golden arch')];
    const text = alts[part-1];
    return heading(t('Силуэты','Silhouettes'),t('На какой иллюстрации остался этот след?','Which artwork holds this trace?'))+
      `<div class="n-sample n-crop${part}" role="img" aria-label="${text}" style="background-image:url('../assets/mlbb-gallery-${part}.jpg')"></div>
      <div class="n-count">${picks.length+1} / 4</div>
      <div class="n-gallery">${ids.map(i=>button('take'+i,`<img src="../assets/mlbb-gallery-${i+1}.jpg" alt="${alts[i]}">`,
        '',picks.includes(i)?'disabled':'')).join('')}</div>`+
      status()+dash(reset()+back())+clue(text,t('Сопоставь контуры, цвет здесь обманчив.','Compare outlines. Colour can be misleading.'));
  }
  function forest() {
    const regions=[t('Ветки','Branches'),t('Крюк','Hook'),t('Зарубки','Tallies'),t('Охотник','Hunter'),t('Туман','Fog'),t('Дом','Cabin'),t('Трава','Grass'),t('Тропа','Path'),t('Беглянка','Runner')];
    return heading(t('Две ночи','Two nights'),t('Сравни оба кадра. Где луна отразилась без воды?','Compare both frames. Where does the moon reflect without water?'))+
      `<div class="n-forest ${alternate?'n-alt':''}">
      ${regions.map((r,i)=>button('take'+i,'','',`aria-label="${r}${i===4&&alternate?t(', круглый свет',', round light'):''}"`)).join('')}</div>`+
      dash(button('shift',t('Сменить кадр','Swap frames')+' · '+(alternate?'II':'I'),'n-primary')+back())+status()+
      clue(t('Переключай кадры. Ищи новый круг света.','Switch frames. Look for a new circle of light.'),
        t('Под крюком, между двумя фигурами.','Beneath the hook, between the two figures.'));
  }
  function dual() {
    const other=toOther(player);
    const grid=Array.from({length:42},(_,i)=>{
      const type = i===player?'player':i===other?'mirror':blocks.has(i)?'wall':i===0||i===6?'goal':'node';
      return `<i class="n-${type}"></i>`;
    }).join('');
    const arrows = directions.map((name,i)=>button(name,['↑','→','↓','←'][i],'',
      `aria-label="${[t('Вверх','Up'),t('Вправо','Right'),t('Вниз','Down'),t('Влево','Left')][i]}"`)).join('');
    return heading(t('Двойник','The double'),t('Веди левый заряд к верхнему углу. Двойник зеркально повторяет путь. Разрыв останавливает обоих.','Guide the left charge to the top corner. Its twin mirrors every move. A gap stops both.'))+
      `<div class="n-dual" aria-hidden="true">${grid}</div>
      <div class="n-pad">${arrows}</div><div class="n-count" aria-live="polite">${t('Ряд','Row')} ${1+Math.floor(player/7)} · ${t('Столбец','Column')} ${1+player%7}</div>`+
      status()+dash(reset()+back())+
      clue(t('Смотри на обе стороны. В четвёртом ряду пройди к центру.','Watch both sides. Move toward the centre in row four.'),
        t('Из старта дважды вверх, дважды вправо. Поднимись до второго ряда и вернись к краю.','From the start, go up twice, then right twice. Move up to row two and back to the edge.'));
  }
  function terminal() {
    const next = ['','scan','decode','unlock'][step];
    const progress = [t('Введи help или выбери команду.','Type help or select a command.'),
      t('Следы найдены. Расшифруй частоты.','Traces found. Decode the frequencies.'),
      t('Ядро отключено. Открой контур.','Core offline. Unlock the circuit.')][step-1];
    const results = step>=2 ? `<div class="n-results">${fragments.map(i=>`<span>${games[i]}<br>${step===3 ? '0'+serials[i]+' / '+symbols[i] : symbols[i]}</span>`).join('')}</div>`:'';
    const names = ['help','status','scan','decode','unlock','exit'];
    return heading('Glitch Space')+
      `<section class="n-console"><div class="n-boot">Cℓum.exe &nbsp; / &nbsp; NULL</div>
        <div class="n-log" aria-live="polite">${progress}<br>${info||'&gt; '+next}</div>${results}
        <form><label for="n-in">&gt;</label><input id="n-in" spellcheck="false" maxlength="24" autocomplete="off" autocapitalize="off" aria-label="${t('Команда','Command')}" placeholder="${next}"><button type="submit" aria-label="${t('Ввод','Enter')}">↵</button></form>
        <div class="n-cmd">${names.map(n=>button('cmd-'+n,n)).join('')}</div></section>`;
  }
  function network() {
    const {live}=circuit(tiles);
    const list=tiles.map((rotation,i)=>{
      const edges=ports(i).map(p=>(p+rotation)%4);
      const names = [t('верх','top'),t('право','right'),t('низ','bottom'),t('лево','left')];
      const label=(i+1)+' · '+edges.map(e=>names[e]).join(' / ');
      const line = ports(i)[1]===south?'M50 0V100':'M50 0V32Q50 50 68 50H100';
      return button('tile'+i,`<svg viewBox="0 0 100 100" style="transform:rotate(${rotation*90}deg)" aria-hidden="true">
        <path d="${line}"/><circle cx="50" cy="50" r="9"/></svg>`,live.has(i)?'n-live':'',`aria-label="${label}"`);
    }).join('');
    return heading(t('Контур ядра','Core circuit'),t('Поворачивай узлы. Проведи поток от верхнего входа через все девять узлов к нижнему выходу.','Rotate the nodes. Route the current from the top inlet through all nine nodes to the bottom outlet.'))+
      `<div class="n-network">${list}</div><div class="n-count" aria-live="polite">${live.size} / 9</div>`+
      dash(reset())+clue(t('Средние сегменты должны лежать горизонтально.','Lay the middle segments horizontally.'),t('В каждом ряду меняй направление потока.','Reverse the flow on each row.'));
  }
  function phase() {
    return heading(t('Одна фаза','One phase'),t('Совмести оба огня с верхней отметкой. Плюс ведёт по часовой стрелке, минус — против.','Align both lights at the top. Plus moves clockwise, minus counterclockwise.'))+
      rings(outer,inner)+`<div class="n-count" aria-live="polite">${t('Внешнее','Outer')} ${outer} · ${t('Внутреннее','Inner')} ${inner}</div>`+
      dash(button('outer','I &nbsp; +1 / +1')+button('inner','II &nbsp; −1 / +2')+reset())+
      clue(t('В паре чисел сначала внешнее кольцо, затем внутреннее. На круге восемь позиций.','The first number moves the outer ring, the second the inner one. Each has eight positions.'),
        t('Сбрось кольца. Нужно сместить внешнее на +1, внутреннее на +7.','Reset. Move the outer ring by +1 and the inner ring by +7.'));
  }
  function complete() {
    return heading('Cℓum')+`<div class="n-end">${t('Ядро стабильно. Все четыре следа вернулись на место.','Core stable. All four traces are back in place.')}</div>`+
      dash(button('leave',t('На главную','Home'),'n-primary')+button('restart',t('Пройти снова','Play again')));
  }
  function confirm() {
    return heading(t('Начать заново?','Start over?'),t('Исчезнут только четыре следа и прогресс этой игры.','This clears the four traces and game progress only.'))+
      dash(button('cancel',t('Отмена','Cancel'))+button('yes',t('Сбросить игру','Reset game')));
  }
  const screens={map,reward,puzzle:()=>[veto,gallery,forest,dual][game](),terminal,circuit:network,rings:phase,done:complete,confirm};
  function render(fresh=false) {
    const old=document.activeElement;
    const active=old?.dataset.n;
    if (old?.id==='n-in') input=old.value;
    dialog.dataset.mode=mode;
    dialog.dataset.realm=inRoom()?'space':'trace';
    dialog.dataset.game=mode==='puzzle'?game:'';
    content.innerHTML=`<div class="n-top"><span>${mode==='puzzle'?games[game]:inRoom()?'NULL / 0'+step:'Cℓum.exe'}</span>
      ${button('lang',Clum.lang==='ru'?'EN':'RU')}${button('leave','×','',`aria-label="${t('Закрыть','Close')}"`)}</div>
      ${screens[mode]()}${persistent?'':`<p>${t('Хранилище недоступно. Прогресс действует только на этой странице.','Storage unavailable. Progress lasts on this page only.')}</p>`}`;
    const field=dialog.querySelector('input');
    if (field) field.value=input;
    const focus = fresh ? null : old?.id==='n-in' ? field :
      [...dialog.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.n===active);
    (focus || content.querySelector('h2'))?.focus({preventScroll:true});
  }
  function command(name) {
    sound('terminal');
    input='';
    const field=dialog.querySelector('input');
    if (field) field.value='';
    if (name==='exit') { dialog.close(); return; }
    if (name==='help') info=t('scan ищет следы, decode читает их, unlock открывает ядро. status — состояние, exit — выход.','scan finds traces, decode reads them, unlock opens the core. status checks progress, exit leaves.');
    else if (name==='status') info='4 / 4 &nbsp; · &nbsp; '+['','scan','decode','unlock'][step];
    else if (name==='scan') { if (step===1) advance(2); info='4 / 4 · decode'; }
    else if (name==='decode' && step>=2) { if(step===2) advance(3); info='N U L L · unlock'; }
    else if (name==='unlock' && step===3) { advance(4); go('circuit'); return; }
    else info=t('Сигнал не распознан. Попробуй ','Signal unknown. Try ')+['','scan','decode','unlock'][step]+'.';
    render();
  }
  function pick(i) {
    if (mode==='puzzle'&&game===2) {
      if (!switched) info=t('Сравни оба кадра.','Compare both frames.');
      else if (i===4) { solved(); return; }
      else info=t('Здесь тот же лес.','The forest here is unchanged.');
    } else {
      if (picks.includes(i)) return;
      if (mode==='puzzle'&&game===1 && i!==crops[picks.length]-1) {
        info=t('Силуэт не совпал.','The silhouette does not match.');
        render(); return;
      }
      picks.push(i);
      if (mode==='map'&&picks.length===4) {
        if(picks.every((x,j)=>serials[x]===j+1)) {
          advance(1); go('map'); return;
        }
        picks=[]; info=t('Проверь второй номер каждого фрагмента.','Check each fragment’s second number.');
      } else if (mode==='puzzle' && game===0 && picks.length===5) {
        if (picks.every((x,j)=>x===order[j])) { solved(); return; }
        picks=[]; info=t('Цикл разорван. Проверь длину шагов.','Cycle broken. Check the step lengths.');
      } else if (mode==='puzzle' && game===1 && picks.length===4) { solved(); return; }
    }
    render();
  }
  function move(dir) {
    const next=player+[-7,1,7,-1][dir];
    if (next<0||next>=42||next%7>2||blocks.has(next)||blocks.has(toOther(next))) {
      info=t('Один из путей закрыт.','One path is blocked.');
    } else {
      info=''; player=next;
      if (player===0) { solved(); return; }
      sound('pulse');
    }
    render();
  }
  function act(name) {
    info='';
    if (name==='leave') {
      dialog.close();
      if (step && !home && !persistent) openSpace({page:'home',profiles,index,state:{stage:step,mask},save,persistent,replay});
      return;
    }
    if (name==='lang') { Clum.setLang(Clum.lang==='ru'?'en':'ru'); return; }
    if (name==='hint') hint=(hint%2)+1;
    else if (name==='map') return go('map');
    else if (name==='retry') again();
    else if (name.startsWith('world')) { game=Number(name.slice(5)); return go('puzzle'); }
    else if (name.startsWith('take')) return pick(Number(name.slice(4)));
    else if (name==='shift') { alternate=!alternate; switched=true; }
    else if (directions.includes(name)) return move(directions.indexOf(name));
    else if (name.startsWith('cmd-')) return command(name.slice(4));
    else if (name.startsWith('tile')) {
      const i=Number(name.slice(4));
      tiles[i]=(tiles[i]+1)%4;
      if (circuit(tiles).done) { advance(5); return go('rings'); }
    } else if (name==='outer'||name==='inner') {
      outer=(outer+(name==='outer'?1:7))%8;
      inner=(inner+(name==='outer'?1:2))%8;
      if (!outer&&!inner) { advance(6); return go('done'); }
    } else if (name==='restart') return go('confirm');
    else if (name==='cancel') return go('done');
    else if (name==='yes') { replay(); dialog.close(); return; }
    sound('pulse');
    render();
  }
  const translate=()=>render();
  window.addEventListener('clum:lang',translate);
  dialog.addEventListener('click',e=>{
    const ctrl=e.target.closest('[data-n]');
    if (ctrl&&!ctrl.disabled) act(ctrl.dataset.n);
  });
  dialog.addEventListener('submit',e=>{
    e.preventDefault();
    command(dialog.querySelector('input').value.trim().toLowerCase());
  });
  dialog.addEventListener('keydown',e=>{
    if(mode!=='puzzle'||game!==3) return;
    const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if (dir<0) return;
    e.preventDefault(); move(dir);
  });
  let frame=0;
  dialog.addEventListener('pointermove',e=>{
    if(!inRoom()||frame||reduced.matches||document.hidden) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      dialog.style.setProperty('--nx',(e.clientX/innerWidth-.5)*24+'px');
      dialog.style.setProperty('--ny',(e.clientY/innerHeight-.5)*24+'px');
    });
  });
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);
    window.removeEventListener('clum:lang',translate);
    document.documentElement.classList.remove('n-active');
    dialog.remove();
  },{once:true});
  document.documentElement.classList.add('n-active');
  dialog.showModal();
  render(true);
}
