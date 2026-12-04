// Port of features/oracle/app/static/script.js — the three wheels stay identical.
import { t } from './i18n.js';
import { c, cf } from './content.js';
import diceData from '../data/oracle-dice.json' with { type: 'json' };

// wheels: [planets, zodiac, numbers] — names and sentences localized per pack.
const wheels = diceData.map((wheel, w) =>
  wheel.map((item) => ({
    symbol: item.symbol,
    name: c(`oracle.${w}.${item.name}`) || item.name,
    desc: c(`oracle.${w}.${item.name}.desc`) || item.desc,
  })),
);

export const WHEELS = wheels;

export function buildReading(questionText, [planet, sign, number]) {
  return cf('template.buildreading', {
    question: questionText,
    planet: planet.name,
    sign: sign.name,
    planet_desc: planet.desc.toLowerCase().replace(/\.$/, ''),
    sign_desc: sign.desc.toLowerCase(),
    number: number.name.toLowerCase(),
    number_desc: number.desc,
  });
}


export function pick(wheel) {
  return wheel[Math.floor(Math.random() * wheel.length)];
}

const SHUFFLE_MS = 700;
const SHUFFLE_TICK_MS = 80;

export async function render(root) {
  root.innerHTML = `
    <h1>${t('oracle_title')}</h1>
    <p class="lede">${t('oracle_lede')}</p>

    <div class="section-head">${t('oracle_consult')}</div>
    <label class="field-label" for="situacao">${t('oracle_situation')}</label>
    <input type="text" id="situacao" autocomplete="off" placeholder="${t('oracle_placeholder')}">
    <p class="hint" id="consulta-ajuda" data-role="hint">${t('oracle_hint')}</p>
    <button class="btn" id="consultar">${t('oracle_go')}</button>

    <div class="dice-row">
      <div class="die"><span class="glyph" id="dado1-glyph">?</span><div class="nome" id="dado1-nome">—</div><div class="desc" id="dado1-desc"></div></div>
      <div class="die"><span class="glyph" id="dado2-glyph">?</span><div class="nome" id="dado2-nome">—</div><div class="desc" id="dado2-desc"></div></div>
      <div class="die"><span class="glyph" id="dado3-glyph">?</span><div class="nome" id="dado3-nome">—</div><div class="desc" id="dado3-desc"></div></div>
    </div>

    <div class="leitura" id="leitura" hidden><p id="leitura-texto"></p></div>
  `;

  const q = root.querySelector('#situacao');
  const helper = root.querySelector('#consulta-ajuda');
  const button = root.querySelector('#consultar');
  const reading = root.querySelector('#leitura');
  const readingText = root.querySelector('#leitura-texto');
  const glyphs = [1, 2, 3].map((i) => root.querySelector(`#dado${i}-glyph`));

  function rollDice() {
    const situacao = q.value.trim();
    if (!situacao) {
      helper.dataset.role = 'error';
      helper.textContent = t('oracle_error_empty');
      q.setAttribute('aria-invalid', 'true');
      q.focus();
      return;
    }
    q.removeAttribute('aria-invalid');
    helper.dataset.role = 'hint';
    helper.textContent = t('oracle_spinning');
    button.disabled = true;
    reading.hidden = true;
    glyphs.forEach((el) => { el.classList.add('is-shuffling'); el.classList.remove('is-settled'); el.textContent = '?'; });

    const timer = setInterval(() => {
      glyphs.forEach((el, i) => { el.textContent = pick(WHEELS[i]).symbol; });
    }, SHUFFLE_TICK_MS);

    setTimeout(() => {
      clearInterval(timer);
      const drawn = WHEELS.map((wheel, i) => {
        const a = pick(wheel);
        glyphs[i].textContent = a.symbol;
        glyphs[i].classList.remove('is-shuffling');
        glyphs[i].classList.add('is-settled');
        root.querySelector(`#dado${i + 1}-nome`).textContent = a.name;
        root.querySelector(`#dado${i + 1}-desc`).textContent = a.desc;
        return a;
      });
      readingText.textContent = buildReading(situacao.replace(/["“”]/g, ''), drawn);
      reading.hidden = false;
      reading.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      button.disabled = false;
      helper.textContent = t('oracle_again');
    }, SHUFFLE_MS);
  }

  button.addEventListener('click', rollDice);
}
