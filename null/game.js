// Phase one: each find owns a single persistent key. No completion threshold.
(() => {
  'use strict';
  const prefix = 'clum.projectNull.fragment.';
  const eventName = 'clum:fragment-found';
  const valid = id => typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id);
  const stores = [];
  for (const name of ['localStorage','sessionStorage']) {
    try { stores.push(window[name]); } catch {}
  }
  const memory = new Set();
  const echo = document.querySelector('#echo');
  const counter = document.createElement('output');
  counter.className = 'null-count';
  counter.hidden = true;
  counter.setAttribute('aria-live','polite');
  if (echo) {
    echo.dataset.anomaly = '';
    document.querySelector('.footer-mark').after(counter);
  }
  function ids() {
    const found = new Set(memory);
    for (const store of stores) {
      try {
        for (let i=0; i<store.length; i++) {
          const key = store.key(i);
          if (!key?.startsWith(prefix)) continue;
          const id = key.slice(prefix.length);
          if (valid(id) && store.getItem(key)==='1') found.add(id);
        }
      } catch {}
    }
    return found;
  }
  // Local preview only. Production has no unlock rule until the full set is approved.
  const preview = echo && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const portalURL = new URL('portal.js',document.currentScript.src);
  let loading = false, portal;
  function resetFinds() {
    if (!window.confirm('RESET PROGRESS? Удалить только найденные фрагменты Project NULL?')) return;
    memory.clear();
    for (const store of stores) {
      try {
        for (let i=store.length-1;i>=0;i--) {
          const key = store.key(i);
          if (key?.startsWith(prefix) && valid(key.slice(prefix.length))) store.removeItem(key);
        }
      } catch {}
    }
    refresh();
    echo.focus();
  }
  function previewState(found) {
    if (!preview) return;
    const unlocked = found.has('logo') && found.has('dbd');
    if (portal) return portal.setVisible(unlocked);
    if (!unlocked || loading) return;
    loading = true;
    import(portalURL.href).then(async ({mount})=>{
      portal = await mount(resetFinds);
      previewState(ids());
    }).catch(error=>console.error('Portal preview',error)).finally(()=>{loading=false});
  }
  function refresh() {
    if (!echo) return;
    const found = ids();
    previewState(found);
    echo.dataset.trace = found.has('logo') ? 'awake' : 'idle';
    counter.hidden = !found.has('logo');
    counter.textContent = counter.hidden ? '' : Clum.t('Найдено фрагментов','Fragments found') + ' · ' + found.size;
  }
  function record(id) {
    if (!valid(id) || ids().has(id)) return false;
    for (const store of stores) {
      try { store.setItem(prefix + id,'1'); return true; } catch {}
    }
    memory.add(id);
    return true;
  }
  function collect(id) {
    if (!record(id)) return false;
    document.dispatchEvent(new CustomEvent(eventName,{bubbles:true,detail:{id}}));
    Clum.sound('fragment');
    return true;
  }
  Clum.fragments = {collect, count:()=>ids().size};
  const sync = e => { record(e.detail?.id); refresh(); };
  document.addEventListener(eventName,sync);
  window.addEventListener(eventName,e=>{if(e.target===window)sync(e)});
  echo?.addEventListener('click',()=>{
    collect('logo');
    refresh();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      counter.animate?.([{opacity:.25},{opacity:1}],{duration:380});
  });
  for (const type of ['clum:lang','pageshow','storage']) window.addEventListener(type,refresh);
  refresh();
})();
