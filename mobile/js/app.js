import { t, lang } from './i18n.js';

// Localize the static shell once at boot.
document.documentElement.lang = lang;
document.querySelectorAll('.tabbar .lbl').forEach((el) => {
  const route = el.closest('a').dataset.route;
  const key = { '/': 'tab_home', '/tarot': 'tab_tarot', '/som': 'tab_sound', '/natal': 'tab_natal', '/oraculo': 'tab_oracle' }[route];
  if (key) el.textContent = t(key);
});

 const routes = {
  '/': () => import('./views/home.js'),
  '/tarot': () => import('./tarot.js'),
  '/som': () => import('./sound.js'),
  '/natal': () => import('./natal.js'),
  '/oraculo': () => import('./oracle.js'),
};

const view = document.getElementById('view');

function currentPath() {
  const raw = location.hash.replace(/^#/, '') || '/';
  return raw.split('?')[0];
}

let currentModule = null;

async function navigate() {
  const path = currentPath();
  const load = routes[path] || routes['/'];
  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.route === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  try {
    const mod = await load();
    if (currentModule && typeof currentModule.stop === 'function') currentModule.stop();
    currentModule = mod;
    view.innerHTML = '';
    await mod.render(view);
  } catch (err) {
    view.innerHTML = `<div class="error-box">${t('error_route')}: ${err.message}</div>`;
  }
}

window.addEventListener('hashchange', navigate);
navigate();
