import { LOCALES, LOCALE_LABELS, lang, setLocale, t } from './i18n.js';

// Renders an inline <select> that switches the app language (reloads page).
export function languagePickerHtml() {
  return `
    <label class="field-label" for="langPicker">${t('language')}</label>
    <select id="langPicker" style="max-width:220px">
      ${LOCALES.map((l) => `<option value="${l}" ${l === lang ? 'selected' : ''}>${LOCALE_LABELS[l]}</option>`).join('')}
    </select>
  `;
}

export function wireLanguagePicker(root) {
  root.querySelector('#langPicker').addEventListener('change', (e) => {
    setLocale(e.target.value);
    location.reload();
  });
}
