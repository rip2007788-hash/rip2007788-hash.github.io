(() => {
  'use strict';
  const { t, profiles } = window.Clum;
  const byId = id => document.getElementById(id);
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const pad = number => String(number).padStart(2, '0');
  const label = (node, text) => {
    node.title = text;
    node.setAttribute('aria-label', text);
  };
  byId('mlbb-id').textContent = profiles.mlbb + ' (' + profiles.zone + ')';
  byId('copy-player-id').addEventListener('click', event => Clum.copy(profiles.mlbb, event.currentTarget));

  // Original all-season collection. The index also identifies the portrait.
  const heroes = [
    ["Clint",6216,463,"77.1%"],
    ["Brody",2990,241,"68.5%"],
    ["Lapu-Lapu",3614,240,"67.5%"],
    ["Moskov",2902,195,"68.7%"],
    ["Granger",2280,179,"61.5%"],
    ["Chou",1881,161,"81.4%"],
    ["Yong",2530,161,"65.2%"],
    ["Natan",3266,154,"63.0%"],
    ["Franco",1460,152,"81.6%"],
    ["Beatrix",2536,148,"60.8%"],
    ["Bruno",2489,147,"65.3%"],
    ["Karrie",2320,143,"60.8%"],
    ["Claude",2520,130,"63.1%"],
    ["Roger",2335,126,"69.0%"],
    ["Argus",2593,116,"71.6%"],
    ["Lancelot",1852,113,"63.7%"],
    ["Terizla",2362,112,"70.5%"],
    ["Harith",2685,105,"62.9%"],
    ["Arlott",1821,101,"63.4%"],
    ["Paquito",1865,100,"72.0%"],
    ["Bane",1998,94,"73.4%"],
    ["Tigreal",1342,92,"82.6%"],
    ["Ixia",2824,87,"69.0%"],
    ["Atlas",1671,86,"81.4%"],
    ["Khufra",1721,76,"55.3%"],
    ["Gusion",1004,75,"68.0%"],
    ["Xavier",1647,73,"57.5%"],
    ["Lesley",1668,78,"63.9%"],
    ["Ling",1913,66,"71.2%"],
    ["Irithel",2309,62,"67.7%"]
  ];
  // [centerX, centerY, radius] in each 256 px source. For clipped rings,
  // use the largest circle inside both the inner rim and the image bounds.
  const crops = {
    "Clint": [116.2, 139.8, 115.7],
    "Brody": [135.1, 138.4, 117.1],
    "Lapu-Lapu": [136.9, 138.4, 117.1],
    "Moskov": [116.3, 116.3, 115.8],
    "Granger": [135.1, 117.8, 117.3],
    "Chou": [137.1, 117.8, 117.3],
    "Yong": [118.3, 118.3, 117.8],
    "Natan": [133.6, 122.4, 121.9],
    "Franco": [133.9, 122.1, 121.6],
    "Beatrix": [108.7, 101.9, 101.4],
    "Bruno": [134.7, 101.9, 101.4],
    "Karrie": [137.0, 101.9, 101.4],
    "Claude": [116.0, 116.0, 115.5],
    "Roger": [135.1, 117.4, 116.9],
    "Argus": [137.1, 117.3, 116.8],
    "Lancelot": [108.5, 96.6, 96.1],
    "Terizla": [134.9, 96.6, 96.1],
    "Harith": [136.8, 96.6, 96.1],
    "Arlott": [118.3, 127.9, 117.8],
    "Paquito": [131.5, 127.9, 124.0],
    "Bane": [132.5, 127.9, 123.0],
    "Tigreal": [108.5, 107.2, 106.7],
    "Ixia": [135.1, 107.2, 106.7],
    "Atlas": [136.9, 107.2, 106.7],
    "Khufra": [113.6, 142.4, 113.1],
    "Gusion": [135.1, 142.0, 113.5],
    "Xavier": [137.1, 142.0, 113.5],
    "Lesley": [118.0, 118.0, 117.5],
    "Ling": [134.7, 121.3, 120.8],
    "Irithel": [134.9, 121.1, 120.6],
  };
  const aliases = [
    'клинт','броди','лапу лапу','москов','грейнджер','чу','йонг','натан',
    'франко','беатрис','бруно','кэрри карри','клод','роджер','аргус','ланселот',
    'теризла','харит','арлотт','пакито','бейн','тигрил','иксия','атлас',
    'хуфра','госсен гусион','ксавьер','лесли','линг','иритель'
  ];
  const canonical = value => value.toLowerCase().replace(/[\s-]/g, '');
  const search = byId('hero-search');
  const grid = byId('hero-grid');
  function addMetric(list, term, value) {
    const item = el('div');
    item.append(el('dt', term), el('dd', value));
    list.append(item);
  }
  const roster = heroes.map(([name, power, matches, win], index) => {
    const card = el('article');
    card.className = 'hero-card';
    const portrait = el('div');
    portrait.className = 'hero-portrait';
    const [x, y, radius] = crops[name];
    const percent = px => (px * 50 / radius) + '%';
    const img = el('img');
    img.style.width = percent(256);
    img.style.left = percent(radius - x);
    img.style.top = percent(radius - y);
    portrait.append(img);
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = img.height = 256;
    img.src = '../assets/mlbb-heroes/hero-' + pad(index + 1) + '.jpg';
    img.alt = '';
    const info = el('div');
    const list = el('dl');
    for (const value of [power, matches, win]) addMetric(list, '', value);
    info.append(el('h3', name), list);
    card.append(portrait, info);
    grid.append(card);
    return { card, labels: list.querySelectorAll('dt'), key: canonical(name + '/' + aliases[index]) };
  });
  function filter() {
    const query = canonical(search.value);
    let count = 0;
    for (const {key, card} of roster) {
      card.hidden = !key.includes(query);
      if (!card.hidden) count++;
    }
    byId('hero-count').textContent = query ? count + ' / ' + roster.length : count;
    byId('no-heroes').hidden = count !== 0;
  }
  search.addEventListener('input', filter);

  const scenes = [
    ['Героиня с механическими крыльями над городом', 'A heroine with mechanical wings above the city'],
    ['Воин в синих доспехах с сияющим клинком', 'An armored warrior wielding a glowing blue blade'],
    ['Героиня на фоне розово-фиолетовой вспышки', 'A heroine framed by a violet flare'],
    ['Воин с парящими клинками в золотом свете', 'A warrior with floating blades in golden light']
  ];
  const region = document.querySelector('.gallery-block');
  const image = byId('mlbb-gallery');
  const openButton = byId('gallery-open');
  const play = byId('gallery-play');
  const dialog = byId('mlbb-viewer');
  const full = byId('viewer-image');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = scenes.map((_, index) => {
    const dot = el('button');
    dot.type = 'button';
    dot.addEventListener('click', () => select(index));
    byId('gallery-dots').append(dot);
    return dot;
  });
  const steps = document.querySelectorAll('[data-gallery-step]');
  let current = 0, visible = true, playing = !motion.matches, timer;
  function schedule() {
    clearTimeout(timer);
    play.dataset.playing = String(playing);
    label(play, playing ? t('Пауза', 'Pause slideshow') : t('Начать показ', 'Start slideshow'));
    byId('gallery-count').setAttribute('aria-live', playing ? 'off' : 'polite');
    if (visible && !document.hidden && playing && !dialog.open && !document.querySelector('dialog[open]')) {
      timer = setTimeout(() => select(current + 1, true), 6500);
    }
  }
  function describe() {
    const count = pad(current + 1) + ' / ' + pad(scenes.length);
    image.alt = full.alt = t(...scenes[current]);
    label(openButton, t('Увеличить', 'Enlarge') + ' — ' + image.alt);
    byId('gallery-count').textContent = count;
    byId('viewer-title').textContent = t('Галерея', 'Gallery') + '   ' + count;
    dots.forEach((dot, i) => {
      if (current === i) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    schedule();
  }
  function select(index, automatic = false) {
    if (!automatic) playing = false;
    current = (index + scenes.length) % scenes.length;
    const url = '../assets/mlbb-gallery-' + (current + 1) + '.jpg';
    if (image.getAttribute('src') !== url) image.src = url;
    if (dialog.open) full.src = url;
    describe();
  }
  function pause() { playing = false; schedule(); }
  motion.addEventListener('change', pause);
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('close', schedule, true);
  document.addEventListener('beforetoggle', event => {
    if (event.target.tagName === 'DIALOG') clearTimeout(timer);
  }, true);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(image);
  }
  function fade(event) {
    if (motion.matches || !event.target.animate || document.hidden) return;
    event.target.animate([{opacity: .68}, {opacity: 1}], {duration: 320, easing: 'ease-out'});
  }
  image.addEventListener('load', fade);
  full.addEventListener('load', fade);
  play.addEventListener('click', () => { playing = !playing; schedule(); });
  region.addEventListener('focusin', event => {
    if (event.target !== play && event.target.matches(':focus-visible')) pause();
  });
  steps.forEach(button => button.addEventListener('click', () => select(current + Number(button.dataset.galleryStep))));
  function keys(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const target = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: scenes.length - 1};
    select(target[event.key]);
    if (dots.includes(event.target)) dots[current].focus();
  }
  region.addEventListener('keydown', keys);
  dialog.addEventListener('keydown', keys);
  openButton.addEventListener('click', () => {
    pause();
    full.src = image.src;
    dialog.showModal();
  });
  byId('viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => openButton.focus({preventScroll: true}));
  for (const surface of [openButton, full]) {
    let origin, lastSwipe = 0;
    surface.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
      clearTimeout(timer);
    }, {passive: true});
    surface.addEventListener('touchcancel', () => { origin = null; schedule(); }, {passive: true});
    surface.addEventListener('touchend', event => {
      schedule();
      if (!origin || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      origin = null;
      if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      lastSwipe = Date.now();
      select(current + (dx > 0 ? -1 : 1));
    }, {passive: true});
    surface.addEventListener('click', event => {
      if (event.detail && Date.now() - lastSwipe < 350) event.stopImmediatePropagation();
    }, true);
  }

  // Optional local snapshot. No game login, remote calls or browser-side write access.
  let snapshot;
  const inRange = (v, max) => Number.isFinite(v) && v >= 0 && v <= max;
  const whole = (v, max = 1000000) => Number.isInteger(v) && inRange(v, max);
  const short = v => typeof v === 'string' && v.trim().length && v.length <= 48 && !/[<>\u0000-\u001f]/.test(v);
  function valid(data) {
    if (!data || !whole(data.season, 9999) || !data.season || !['ranked', 'all'].includes(data.mode)) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) return false;
    const date = new Date(data.updated);
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== data.updated) return false;
    const fields = {
      rank: short, stars: whole, matches: whole, winRate: v => inRange(v, 100), kda: v => inRange(v, 100000),
      recent: v => Array.isArray(v) && v.length > 0 && v.length <= 20 &&
        v.every(m => m && short(m.hero) && ['win','loss','draw'].includes(m.result) &&
          [m.kills,m.deaths,m.assists].every(n => whole(n, 9999)))
    };
    const supplied = Object.keys(fields).filter(key => key in data);
    return supplied.length > 0 && supplied.every(key => fields[key](data[key]));
  }
  function renderSeason() {
    if (!snapshot) return;
    const block = byId('mlbb-season');
    const date = new Date(snapshot.updated).toLocaleDateString(Clum.lang, {timeZone:'UTC'});
    const mode = snapshot.mode === 'ranked' ? t('Рейтинг','Ranked') : t('Все режимы','All modes');
    const title = el('h2', t('Сезон ', 'Season ') + snapshot.season);
    title.id = 'season-title';
    block.replaceChildren(el('p', mode + ' · ' + t('Обновлено вручную ', 'Updated manually ') + date), title);
    const list = el('dl');
    const terms = {rank:t('Ранг','Rank'), stars:t('Звёзды','Stars'), matches:t('Матчи','Matches'), winRate:t('Доля побед','Win rate'), kda:'KDA'};
    for (const [key, term] of Object.entries(terms)) {
      if (key in snapshot) addMetric(list, term, String(snapshot[key]) + (key === 'winRate' ? '%' : ''));
    }
    if (list.childElementCount) block.append(list);
    if (snapshot.recent) {
      const results = {win:t('Победа','Win'), loss:t('Поражение','Loss'), draw:t('Ничья','Draw')};
      const recent = el('ul');
      for (const m of snapshot.recent) recent.append(el('li', [m.hero, results[m.result], [m.kills, m.deaths, m.assists].join(' / ')].join(' · ')));
      block.append(el('h3', t('Последние матчи', 'Recent matches')), recent);
    }
    block.hidden = false;
  }
  function translate() {
    const captions = [t('Сила','Power'), t('Матчи','Matches'), t('Доля побед','Win rate')];
    for (const {labels} of roster) labels.forEach((dt, i) => dt.textContent = captions[i]);
    search.placeholder = t('Поиск героя','Find a hero');
    search.setAttribute('aria-label', search.placeholder);
    steps.forEach(b => label(b, b.dataset.galleryStep === '1' ? t('Следующий арт','Next artwork') : t('Предыдущий арт','Previous artwork')));
    dots.forEach((dot, i) => label(dot, t('Открыть арт ', 'Show artwork ') + (i + 1) + ' — ' + t(...scenes[i])));
    label(byId('viewer-close'), t('Закрыть', 'Close'));
    filter();
    describe();
    renderSeason();
  }
  window.addEventListener('clum:lang', translate);
  translate();
  if (location.protocol !== 'file:') fetch('./season.json', {credentials: 'omit', cache: 'no-cache'})
    .then(response => response.ok ? response.json() : null)
    .then(data => { if (valid(data)) { snapshot = data; renderSeason(); } })
    .catch(() => { /* An unavailable or malformed snapshot leaves the season section hidden. */ });
})();
