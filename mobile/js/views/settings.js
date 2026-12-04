import { LOCALES, LOCALE_LABELS, lang, setLocale, t } from '../i18n.js';

// Emoji flag per locale (rendered by the platform emoji font).
const FLAGS = { 'pt-BR': '🇧🇷', en: '🇬🇧', es: '🇪🇸' };

export function render(root) {
  const options = LOCALES.map((l) => `
    <button type="button" class="lang-option${l === lang ? ' active' : ''}" data-locale="${l}" aria-pressed="${l === lang}">
      <span class="flag">${FLAGS[l]}</span>
      <span class="label">${LOCALE_LABELS[l]}</span>
      ${l === lang ? '<span class="check">✓</span>' : ''}
    </button>
  `).join('');

  root.innerHTML = `
    <h1>${t('settings_title')}</h1>
    <p class="lede">${t('settings_lede')}</p>

    <div class="section-head">${t('language')}</div>
    <div id="langOptions" role="group" aria-label="${t('language')}">
      ${options}
    </div>
  `;

  root.querySelectorAll('.lang-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLocale(btn.dataset.locale);
      location.reload();
    });
  });
}
