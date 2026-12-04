import cardsData from '../data/cards.json' with { type: 'json' };
import readingsData from '../data/readings.json' with { type: 'json' };
import { t } from './i18n.js';
import { c } from './content.js';

const cards = cardsData.tarot_cards;
const readingList = readingsData.reading_list;

const SPREADS = Object.keys(readingList);

// Mirror of Python random.sample: pick num unique cards without replacement.
function sampleCards(n) {
  const pool = cards.slice();
  const out = [];
  for (let i = 0; i < n && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

// Port of features/tarot/engine.py generate_reading().
export function generateReading(readingType) {
  const selected = readingList[readingType];
  if (!selected) return null;
  const selectedCards = sampleCards(selected.questions.length);
  return {
    reading_type: readingType,
    questions_and_cards: selected.questions.map((q, i) => [q, selectedCards[i]]),
  };
}

// Offline image path: server URLs (/static/img/cards/X.jpg) -> assets/cards/X.jpg
function localImage(imageLink) {
  return 'assets/cards/' + imageLink.split('/').pop();
}

function cardSlug(card) {
  return card.image_link.split('/').pop().replace(/\.jpg$/, '');
}

export async function render(root) {
  root.innerHTML = `
    <h1>${t('tarot_title')}</h1>
    <p class="lede">${t('tarot_lede')}</p>
    <label class="field-label" for="readingType">${t('tarot_pick')}</label>
    <select id="readingType">
      ${SPREADS.map((k) => `<option value="${k}">${c(`reading.label.${k}`)}</option>`).join('')}
    </select>
    <button class="btn" id="drawButton">${t('tarot_draw')}</button>
    <div class="card-grid" id="cardDisplay"></div>
  `;

  const display = root.querySelector('#cardDisplay');
  const button = root.querySelector('#drawButton');

  function draw() {
    const type = root.querySelector('#readingType').value;
    const reading = generateReading(type);
    display.innerHTML = reading.questions_and_cards
      .map((pair, qi) => {
        const [, card] = pair;
        const slug = cardSlug(card);
        const question = c(`reading.${type}.${qi}`);
        return `
          <div class="reading-card">
            <h3>${question}</h3>
            <img src="${localImage(card.image_link)}" alt="${c(`card.${slug}.name`)}" loading="lazy">
            <div class="name">${c(`card.${slug}.name`)}</div>
            <div class="desc">${c(`card.${slug}.desc`)}</div>
          </div>
        `;
      }).join('');
  }

  button.addEventListener('click', () => {
    button.disabled = true;
    draw();
    button.disabled = false;
  });

  function placeholder() {
    const type = root.querySelector('#readingType').value;
    const questions = readingList[type].questions;
    display.innerHTML = questions
      .map((_, qi) => {
        const question = c(`reading.${type}.${qi}`);
        return `
          <div class="reading-card">
            <h3>${question}</h3>
            <img src="assets/cards/CardBacks.jpg" alt="" loading="lazy">
          </div>
        `;
      }).join('');
  }

  root.querySelector('#readingType').addEventListener('change', placeholder);
  placeholder();
}
