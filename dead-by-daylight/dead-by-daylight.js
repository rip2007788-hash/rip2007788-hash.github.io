(() => {
  const id = Clum.profiles.dbd;
  const button = document.querySelector('[data-copy]');
  document.getElementById('player-id').textContent = id;
  button.addEventListener('click', () => Clum.copy(id, button));

  function translateArt() {
    document.querySelector('.chase-art').alt = Clum.t(
      'Вескер преследует Лори Строуд в тёмном лесу',
      'Wesker chases Laurie Strode through a dark forest'
    );
  }
  translateArt();
  window.addEventListener('clum:lang', translateArt);
})();
