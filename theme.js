(() => {
  const storageKey = 'frontend-index-theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(storageKey) === 'dark') root.dataset.theme = 'dark';
  } catch {
    // Use the default theme when browser storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('.theme-picker');
    picker.querySelector(`input[value="${root.dataset.theme}"]`).checked = true;
    picker.addEventListener('change', (event) => {
      root.dataset.theme = event.target.value;
      try {
        localStorage.setItem(storageKey, root.dataset.theme);
      } catch {
        // The selected theme still applies to this page.
      }
    });
  }, { once: true });
})();
