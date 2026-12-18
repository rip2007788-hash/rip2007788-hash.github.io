(() => {
  'use strict';
  const page = document.body.dataset.page;
  const read = key => { try {return localStorage.getItem('clum_' + key)} catch {return null} };
  const save = (key, value) => { try {localStorage.setItem('clum_' + key, value)} catch {} };
  const config = Object.freeze(window.CLUM_PROFILES);
  const c = window.Clum = {
    profiles:config, lang:read('lang') === 'en' ? 'en' : 'ru', muted:read('muted') === '1',
    t:(ru,en) => c.lang === 'en' ? en : ru, sound:()=>{}, setLang, copy
  };
  const controls = document.createElement('div');
  controls.className = 'clum-controls';
  controls.innerHTML = `
    <div class="clum-locale" role="group">
      <button type="button" lang="ru" data-language="ru" aria-label="Русский">RU</button>
      <button type="button" lang="en" data-language="en" aria-label="English">EN</button>
    </div>
    <button class="clum-volume" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3Z"/>
        <path class="on" d="M15.5 9a5 5 0 0 1 0 6M18.5 6a9 9 0 0 1 0 12"/>
        <path class="off" d="m16 10 5 5m0-5-5 5"/>
      </svg>
    </button>`;
  const header = document.querySelector('.topbar');
  if(header) header.append(controls);
  else document.querySelector('main').prepend(controls);
  const volume = controls.querySelector('.clum-volume');
  const contact = document.querySelector('.contact-button');
  if(contact) contact.href = config.contact;
  const toast = document.createElement('div');
  toast.className = 'clum-feedback';
  toast.setAttribute('role','status');
  document.body.append(toast);
  const texts = {
    home:['Главная','Home'], 'game-profiles':['Игровые профили','Game profiles'],
    'social-media':['Социальные сети','Socials'], '404':['Страница не найдена','Page not found']
  };
  function renderSound(){
    volume.setAttribute('aria-pressed',String(!c.muted));
    volume.title = c.muted ? c.t('Включить звук','Enable sound') : c.t('Выключить звук','Mute sound');
    volume.setAttribute('aria-label',c.t('Звуки интерфейса','Interface sounds'));
  }
  function render(){
    document.documentElement.lang = c.lang;
    if(texts[page]) document.title = 'Cℓum — ' + c.t(...texts[page]);
    document.querySelectorAll('[data-ru][data-en]').forEach(node => {
      node.textContent = node.dataset[c.lang];
    });
    controls.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===c.lang)));
    controls.querySelector('.clum-locale').setAttribute('aria-label',c.t('Язык','Language'));
    document.querySelectorAll('.brand').forEach(el => el.setAttribute('aria-label',c.t('Cℓum — главная','Cℓum — home')));
    renderSound();
    toast.classList.remove('show');
    window.dispatchEvent(new Event('clum:lang'));
  }
  function setLang(lang){
    if(lang!=='ru' && lang!=='en') return;
    c.lang=lang;
    save('lang',lang);
    render();
  }
  controls.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.language)));
  volume.addEventListener('click',()=>{
    c.muted = !c.muted;
    save('muted',c.muted?'1':'0');
    renderSound();
    window.dispatchEvent(new Event('clum:mute'));
    if(!c.muted) c.sound('pulse');
  });
  let timer;
  async function copy(value,button){
    let success = false;
    try {
      await navigator.clipboard.writeText(String(value));
      success = true;
    } catch {
      const field = document.createElement('textarea');
      field.style.cssText='position:fixed;left:0;top:0;opacity:0';
      field.readOnly = true;
      field.value = String(value);
      document.body.append(field);
      field.select();
      try { success = document.execCommand('copy'); } catch {}
      field.remove();
      button?.focus({preventScroll:true});
    }
    toast.textContent = success ? c.t('Скопировано','Copied') : c.t('Скопируй вручную — ','Copy manually — ') + value;
    toast.classList.add('show');
    clearTimeout(timer);
    timer=setTimeout(()=>toast.classList.remove('show'),success?1800:6500);
    return success;
  }
  window.addEventListener('pageshow', event => {
    if(!event.persisted) return;
    c.lang = read('lang')==='en'?'en':'ru';
    c.muted = read('muted')==='1';
    render();
  });
  const visibility=()=>document.documentElement.classList.toggle('clum-paused',document.hidden);
  document.addEventListener('visibilitychange',visibility);
  visibility();
  render();
})();
