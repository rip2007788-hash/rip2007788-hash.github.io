(() => {
  const pointer = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  for (const card of document.querySelectorAll('.game-card')) {
    let frame=0;
    card.addEventListener('pointermove', e => {
      if(!pointer.matches || frame) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
        card.style.setProperty('--x',x*100+'%');
        card.style.setProperty('--y',y*100+'%');
        card.style.setProperty('--dx',(0.5-x)*2.8+'%');
        card.style.setProperty('--dy',(0.5-y)*2.6+'%');
      });
    },{passive:true});
    card.addEventListener('pointerleave',()=>{
      cancelAnimationFrame(frame);
      frame=0;
      for(const key of ['--x','--y','--dx','--dy'])card.style.removeProperty(key);
    });
  }
})();
