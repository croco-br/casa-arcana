import { t, lang } from './i18n.js';

const routes = {
  '/': () => import('./views/home.js'),
  '/tarot': () => import('./tarot.js'),
  '/som': () => import('./sound.js'),
  '/natal': () => import('./natal.js'),
  '/oraculo': () => import('./oracle.js'),
  '/config': () => import('./views/settings.js'),
};

const TAB_KEYS = {
  '/': 'tab_home', '/tarot': 'tab_tarot', '/som': 'tab_sound',
  '/natal': 'tab_natal', '/oraculo': 'tab_oracle', '/config': 'tab_settings',
};

// Localize the static shell once at boot.
document.documentElement.lang = lang;
document.querySelectorAll('.tabbar .lbl').forEach((el) => {
  const key = TAB_KEYS[el.closest('a').dataset.route];
  if (key) el.textContent = t(key);
});
document.querySelector('.tabbar')?.setAttribute('aria-label', t('tabbar_aria'));


const view = document.getElementById('view');

function currentPath() {
  const raw = location.hash.replace(/^#/, '') || '/';
  return raw.split('?')[0];
}

let currentModule = null;

const cache = new Map(); // path -> { mod, node } — keeps rendered views (form state, results) alive.

async function navigate() {
  const path = currentPath();
  const load = routes[path] || routes['/'];
  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.route === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  let entry = cache.get(path);
  if (!entry) {
    try {
      const mod = await load();
      const node = document.createElement('div');
      await mod.render(node);
      entry = { mod, node };
      cache.set(path, entry);
    } catch (err) {
      view.innerHTML = `<div class="error-box">${t('error_route')}: ${err.message}</div>`;
      return;
    }
  }
  if (currentModule && currentModule !== entry.mod && typeof currentModule.stop === 'function') {
    currentModule.stop();
  }
  currentModule = entry.mod;
  view.replaceChildren(entry.node);
}

window.addEventListener('hashchange', navigate);
navigate();
