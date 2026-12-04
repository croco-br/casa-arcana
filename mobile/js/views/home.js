import { t } from '../i18n.js';
import { languagePickerHtml, wireLanguagePicker } from '../lang-picker.js';

export function render(root) {
  root.innerHTML = `
    <div class="mast">
      <div class="star">✶ ✶ ✶</div>
      <h1>Casa Arcana</h1>
      <div class="sub">${t('home_tagline')}</div>
    </div>

    <div class="entry">
      <div class="num">I</div>
      <div>
        <h3>${t('home_tarot')}</h3>
        <p>${t('home_tarot_desc')}</p>
        <a class="go" href="#/tarot">${t('open')}</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">II</div>
      <div>
        <h3>${t('home_oracle')}</h3>
        <p>${t('home_oracle_desc')}</p>
        <a class="go" href="#/oraculo">${t('open')}</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">III</div>
      <div>
        <h3>${t('home_natal')}</h3>
        <p>${t('home_natal_desc')}</p>
        <a class="go" href="#/natal">${t('open')}</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">IV</div>
      <div>
        <h3>${t('home_sound')}</h3>
        <p>${t('home_sound_desc')}</p>
        <a class="go" href="#/som">${t('open')}</a>
      </div>
    </div>

    <div style="margin-top: 24px">${languagePickerHtml()}</div>
  `;
  wireLanguagePicker(root);
}
