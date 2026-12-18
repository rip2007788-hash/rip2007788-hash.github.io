
(() => {
  const $=s=>document.querySelector(s);
  const moon=$('.clum-dbd-moon'),hud=$('.clum-dbd-hud'),dial=$('.clum-dbd-dial'),zone=$('.clum-dbd-zone'),hand=$('.clum-dbd-hand'),status=$('.clum-dbd-status'),actions=$('.clum-dbd-actions'),again=$('.clum-dbd-again');
  const perfect=$('.clum-dbd-perfect'), clip=$('.clum-dbd-clip-video');
  const page=document.querySelector('main.page');
  const art=document.querySelector('.clum-dbd-art');
  const photo=art.querySelector('img');
  function placeMoon(){
    const w=photo.clientWidth,h=photo.clientHeight,iw=photo.naturalWidth||354,ih=photo.naturalHeight||346;
    if(!w||!h)return;
    const scale=Math.max(w/iw,h/ih);
    art.style.setProperty('--moon-x',((w-iw*scale)/2+.333*iw*scale)+'px');
    art.style.setProperty('--moon-y',((h-ih*scale)/2+.087*ih*scale)+'px');
  }
  photo.addEventListener('load',placeMoon);
  if('ResizeObserver' in window)new ResizeObserver(placeMoon).observe(photo);
  else window.addEventListener('resize',placeMoon);
  placeMoon();
  let returnFocus=moon;
  const LAP=1400, READY=380, ARC=54, PERFECT=14;
  let previousFocus=null;
  const full=document.querySelector('.clum-dbd-full-rift');
  const fullClose=full.querySelector('button');
  const portrait=full.querySelector('.rift-portrait');
  const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
  function showPortrait(t){
    portrait.style.opacity=String(smooth(1.47,1.94,t)*(1-smooth(2.42,2.88,t)));
  }
  clip.addEventListener('timeupdate',()=>showPortrait(clip.currentTime));
  if('requestVideoFrameCallback' in clip){
    const paint=(_,frame)=>{showPortrait(frame.mediaTime);clip.requestVideoFrameCallback(paint);};
    clip.requestVideoFrameCallback(paint);
  }
  clip.addEventListener('ended',()=>showPortrait(0));
  function stopClip(){
    clip.pause();
    clearTimeout(watchdog);
    showPortrait(0);
    if(clip.hasAttribute('src')) clip.currentTime=0;
    full.hidden=true;hud.inert=false;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    previousFocus=null;
  }
  let watchdog;
  function failed(){
    if(full.hidden)return;
    stopClip();
    status.textContent=Clum.t('Фрагмент сохранён. Видео недоступно.','Fragment saved. Video unavailable.');
  }
  clip.addEventListener('error',failed);
  clip.addEventListener('playing',()=>clearTimeout(watchdog));
  function showClip(){
    stopClip();
    previousFocus=document.activeElement;
    full.hidden=false;hud.inert=true;
    fullClose.focus({preventScroll:true});
    if(!portrait.hasAttribute('src')) portrait.src=portrait.dataset.src;
    if(!clip.hasAttribute('src') || clip.error) clip.src=clip.dataset.src;
    watchdog=setTimeout(failed,8000);
    clip.play().catch(e=>{if(e.name!=='AbortError')failed()});
  }
  clip.addEventListener('ended',stopClip);
  fullClose.onclick=stopClip;
  document.addEventListener('keydown',e=>{
    if(full.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stopClip();}
    else if(e.key==='Tab'){e.preventDefault();fullClose.focus();}
  },true);
  let state='closed', start=0, target=0, frame=0, angle=0;
  const setAngle=value=>{angle=value;hand.style.transform='rotate('+value+'deg)';};
  function result(won, ideal=false){
    state=won?'won':'miss';cancelAnimationFrame(frame);
    const first = won && Clum.fragments.collect('dbd');
    const message = first ? Clum.t('Фрагмент найден','Fragment found') : Clum.t('Фрагмент уже найден','Already collected');
    dial.dataset.result=state;
    status.textContent=won ? (ideal ? Clum.t('Идеально! ','Perfect! ') : '') + message + ' · ' + Clum.fragments.count() : Clum.t('Промах','Miss');
    actions.hidden=false;again.focus({preventScroll:true});
    if(ideal)showClip();
  }
  function tick(now){
    if(state==='closed'||state==='won'||state==='miss')return;
    if(now<start){frame=requestAnimationFrame(tick);return;}
    if(state==='ready'){state='live';status.textContent=Clum.t('Поймай момент','Time your hit');}
    const elapsed=now-start;setAngle(Math.min(360,elapsed/LAP*360));
    if(elapsed>=LAP){result(false);return;}
    frame=requestAnimationFrame(tick);
  }
  function begin(){
    cancelAnimationFrame(frame);page.inert=true;hud.hidden=false;actions.hidden=true;state='ready';
    start=performance.now()+READY;target=85+Math.random()*180;
    zone.style.strokeDasharray=ARC+' '+(360-ARC);
    zone.style.transform='rotate('+(target-90)+'deg)';
    perfect.style.strokeDasharray=PERFECT+' '+(360-PERFECT);
    perfect.style.transform=zone.style.transform;
    stopClip();
    setAngle(0);delete dial.dataset.result;status.textContent=Clum.t('Приготовься','Get ready');
    dial.focus({preventScroll:true});frame=requestAnimationFrame(tick);
  }
  function hit(){
    if(state!=='live')return;
    const value=(performance.now()-start)/LAP*360;
    setAngle(Math.min(360,value));result(value>=target&&value<=target+ARC,value>=target&&value<=target+PERFECT);
  }
  function close(){
    cancelAnimationFrame(frame);state='closed';hud.hidden=true;page.inert=false;stopClip();returnFocus.focus({preventScroll:true});
  }
  function localize(){
    const t=Clum.t;
    moon.setAttribute('aria-label',t('Нажать на луну','Touch the moon'));
    hud.setAttribute('aria-label',t('Проверка реакции','Skill check'));
    dial.setAttribute('aria-label',t('Остановить стрелку','Stop the needle'));
    dial.querySelector('span').textContent=t('ПРОБЕЛ / ТАП','SPACE / TAP');
    again.textContent=t('Попробовать ещё раз','Try again');
    full.setAttribute('aria-label',t('Разлом','Rift'));
    fullClose.textContent=t('Закрыть','Close');
    $('.clum-dbd-close').setAttribute('aria-label',fullClose.textContent);
  }
  window.addEventListener('clum:lang',localize);
  localize();
  window.addEventListener('pagehide',()=>{if(!hud.hidden)close()});
  moon.onclick=()=>{returnFocus=moon;begin();};
  dial.onclick=hit;again.onclick=begin;$('.clum-dbd-close').onclick=close;
  document.addEventListener('keydown',e=>{
    if(hud.hidden)return;
    if(e.code==='Escape'){e.preventDefault();close();return;}
    if(e.key==='Tab'&&!hud.inert){
      const controls=[...hud.querySelectorAll('button')].filter(b=>b.getClientRects().length);
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      return;
    }
    if(e.code==='Space'&&e.target===dial&&(state==='ready'||state==='live')){e.preventDefault();if(!e.repeat)hit();}
  });
})();
