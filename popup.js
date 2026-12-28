(() => {
  'use strict';
  const api = globalThis.GitRepoTools;
  const status = document.getElementById('settingsStatus');
  function display(raw) {
    const current = api.settings(raw);
    for (const group of Object.values(current)) for (const [id, enabled] of Object.entries(group)) {
      const input = document.getElementById(id);
      if (input) input.checked = enabled;
    }
  }
  function save(value) {
    chrome.storage.sync.set(value, () => {
      status.textContent = chrome.runtime.lastError ? 'Could not save settings.' : 'Settings saved.';
    });
  }
  chrome.storage.sync.get(api.defaults, display);
  for (const input of document.querySelectorAll('input[type=checkbox]')) {
    input.addEventListener('change', () => {
      const current = api.settings();
      for (const group of Object.values(current)) for (const id of Object.keys(group)) group[id] = document.getElementById(id)?.checked ?? group[id];
      save(current);
    });
  }
  document.getElementById('resetButton').addEventListener('click', () => {
    if (!confirm('Reset all settings and favorites to defaults?')) return;
    display(api.defaults);
    save({...api.defaults,toolFavorites:[]});
  });
})();
