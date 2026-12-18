(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const video = document.querySelector('.art-video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;

  // Keep the original artwork even when autoplay or the H.264 decoder is unavailable.
  function showPoster() {
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }
  function playback() {
    if (reduced.matches || navigator.connection?.saveData) return showPoster();
    if (!visible || document.hidden) return video.pause();
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(error => {
      if (error.name !== 'AbortError') showPoster();
    });
  }
  reduced.addEventListener('change', playback);
  document.addEventListener('visibilitychange', playback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playback();
    }).observe(video);
  } else playback();

  const { profiles } = window.Clum;
  const t = (ru, en) => Clum.t(ru, en);
  byId('player-id').textContent = profiles.dota;
  document.querySelector('.dota-profile').href = profiles.stratz;
  byId('dota-source').href = 'https://www.opendota.com/players/' + profiles.dota;
  const stats = byId('dota-stats');
  const status = byId('dota-status');
  let snapshot;

  function element(tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function metric(label, value) {
    const group = element('div');
    group.append(element('dt', label), element('dd', value));
    return group;
  }
  function rankName(rank) {
    const medal = Math.floor(rank / 10);
    const names = t(['', 'Рекрут', 'Страж', 'Рыцарь', 'Герой', 'Легенда', 'Властелин', 'Божество', 'Титан'],
                    ['', 'Herald', 'Guardian', 'Crusader', 'Archon', 'Legend', 'Ancient', 'Divine', 'Immortal']);
    if (rank === 80) return names[8];
    if (!names[medal] || medal > 7 || rank % 10 < 1 || rank % 10 > 5) return '—';
    return names[medal] + ' ' + ['', 'I', 'II', 'III', 'IV', 'V'][rank % 10];
  }
  function valid(data) {
    const count = v => Number.isSafeInteger(v) && v >= 0;
    return data?.accountId === profiles.dota && count(data.updatedAt) && data.updatedAt > 1300000000 &&
      data.updatedAt < Date.now() / 1000 + 86400 && (data.rank === null || count(data.rank)) &&
      [data.wins, data.losses, data.kills, data.deaths, data.assists].every(count) && data.wins + data.losses > 0 &&
      Array.isArray(data.heroes) && data.heroes.length > 0 && data.heroes.length <= 3 &&
      data.heroes.every(h => typeof h.hero === 'string' && count(h.games) && h.games > 0 && count(h.wins) && h.wins <= h.games) &&
      Array.isArray(data.matches) && data.matches.length === Math.min(5, data.wins + data.losses) &&
      data.matches.every(m => typeof m.hero === 'string' && count(m.start) && m.start <= data.updatedAt &&
        count(m.id) && typeof m.won === 'boolean' && Array.isArray(m.score) && m.score.length === 3 && m.score.every(count));
  }
  function render() {
    if (snapshot === undefined) return;
    if (!snapshot) {
      status.textContent = t('Статистика временно недоступна. Профиль можно открыть в STRATZ.',
                             'Stats are temporarily unavailable. View the profile on STRATZ.');
      status.hidden = false;
      stats.hidden = true;
      return;
    }
    const { wins, losses, rank, kills, assists, deaths, heroes, matches, updatedAt } = snapshot;
    const locale = t('ru-RU', 'en-GB');
    const pct = new Intl.NumberFormat(locale, { style:'percent', minimumFractionDigits:2, maximumFractionDigits:2 });
    const date = new Intl.DateTimeFormat(locale, { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
    const day = new Intl.DateTimeFormat(locale, { day:'2-digit', month:'short' });
    const total = wins + losses;
    byId('dota-metrics').replaceChildren(
      metric(t('Матчи', 'Matches'), total.toLocaleString(locale)),
      metric(t('Доля побед', 'Win rate'), pct.format(wins / total)),
      metric('KDA', deaths ? ((kills + assists) / deaths).toLocaleString(locale, { maximumFractionDigits:2 }) : '—')
    );
    byId('dota-record').replaceChildren(
      element('strong', rankName(rank)),
      element('span', t('Победы', 'Wins') + ' ' + wins + '  /  ' + t('Поражения', 'Losses') + ' ' + losses)
    );
    byId('dota-heroes').replaceChildren(...heroes.map(h => {
      const row = element('li');
      row.append(element('span', h.hero), element('span', t('Матчи', 'Matches') + ' ' + h.games), element('span', pct.format(h.wins / h.games)));
      return row;
    }));
    byId('dota-matches').replaceChildren(...matches.map(m => {
      const row = element('li');
      const link = element('a');
      link.href = 'https://www.opendota.com/matches/' + m.id;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = date.format(m.start * 1000);
      link.className = m.won ? 'dota-win' : 'dota-loss';
      link.append(element('span', day.format(m.start * 1000)), element('span', m.hero),
        element('span', m.won ? t('Победа', 'Win') : t('Поражение', 'Loss')), element('span', m.score.join('/')));
      row.append(link);
      return row;
    }));
    const time = byId('dota-time');
    time.dateTime = new Date(updatedAt * 1000).toISOString();
    time.textContent = t('Обновлено ', 'Updated ') + date.format(updatedAt * 1000);
    stats.hidden = false;
    status.hidden = Date.now() - updatedAt * 1000 < 12 * 3600000;
    if (!status.hidden) status.textContent = t('Показана последняя сохранённая статистика.', 'Showing the last saved stats.');
  }
  window.addEventListener('clum:lang', render);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  fetch('stats.json', { cache:'no-cache', signal:controller.signal })
    .then(res => res.ok ? res.json() : null)
    .then(data => { snapshot = valid(data) ? data : null; })
    .catch(() => { snapshot = null; })
    .finally(() => { clearTimeout(timeout); render(); });
})();
