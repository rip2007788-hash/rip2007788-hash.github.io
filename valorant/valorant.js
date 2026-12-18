(() => {
  const button = document.getElementById('copy-button');
  const id = Clum.profiles.riot;
  document.getElementById('riot-id').textContent = id;
  button.addEventListener('click', () => Clum.copy(id, button));
})();
