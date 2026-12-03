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

async function navigate() {
  const path = currentPath();
  const load = routes[path] || routes['/'];
  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.route === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  try {
    const { render } = await load();
    view.innerHTML = '';
    await render(view);
  } catch (err) {
    view.innerHTML = `<div class="error-box">Não foi possível abrir esta seção: ${err.message}</div>`;
  }
}

window.addEventListener('hashchange', navigate);
navigate();
