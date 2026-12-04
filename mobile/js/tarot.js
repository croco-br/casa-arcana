import cardsData from '../data/cards.json' with { type: 'json' };
import readingsData from '../data/readings.json' with { type: 'json' };
import { t } from './i18n.js';

const cards = cardsData.tarot_cards;
const readingList = readingsData.reading_list;

const READING_LABELS = {
  'one-card': 'Resposta para uma pergunta (1 carta)',
  'past-present-future': 'Passado, Presente e Futuro (3 cartas)',
  'question-influence': 'Pergunta, influência e conselho (3 cartas)',
  'spiritual-guidance': 'Orientação Espiritual (3 cartas)',
  'health': 'Saúde (3 cartas)',
  'decision': 'Decisão (3 cartas)',
  'finance': 'Finanças (3 cartas)',
  'self-discovery': 'Auto-Descoberta (3 cartas)',
  'career': 'Carreira (4 cartas)',
  'relationship': 'Relacionamento (4 cartas)',
  'celtic-cross': 'Cruz Celta (10 cartas)',
  'astrological-mandala': 'Mandala Astrológica (12 cartas)',
};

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

function cardHtml(pair) {
  const [question, card] = pair;
  return `
    <div class="reading-card">
      <h3>${question}</h3>
      <img src="${localImage(card.image_link)}" alt="${card.name}" loading="lazy">
      <div class="name">${card.name}</div>
      <div class="desc">${card.description}</div>
    </div>
  `;
}

export async function render(root) {
  root.innerHTML = `
    <h1>${t('tarot_title')}</h1>
    <p class="lede">${t('tarot_lede')}</p>
    <label class="field-label" for="readingType">${t('tarot_pick')}</label>
    <select id="readingType">
      ${Object.keys(READING_LABELS).map((k) => `<option value="${k}">${READING_LABELS[k]}</option>`).join('')}
    </select>
    <button class="btn" id="drawButton">${t('tarot_draw')}</button>
    <div class="card-grid" id="cardDisplay"></div>
  `;

  const display = root.querySelector('#cardDisplay');
  const button = root.querySelector('#drawButton');

  function draw() {
    const reading = generateReading(root.querySelector('#readingType').value);
    display.innerHTML = reading.questions_and_cards.map(cardHtml).join('');
  }

  button.addEventListener('click', () => {
    button.disabled = true;
    draw();
    button.disabled = false;
  });

  draw();
}
