// Mirrors tests/test_tarot.py against the offline JS port.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { generateReading } from '../js/tarot.js';

const cardsData = JSON.parse(await readFile(new URL('../data/cards.json', import.meta.url)));
const readingsData = JSON.parse(await readFile(new URL('../data/readings.json', import.meta.url)));
const CARDS = cardsData.tarot_cards;
const READING_LIST = readingsData.reading_list;

test('every reading type draws one card per question, order preserved', () => {
  for (const [readingType, spec] of Object.entries(READING_LIST)) {
    const result = generateReading(readingType);
    assert.ok(result, readingType);
    const pairs = result.questions_and_cards;
    assert.equal(pairs.length, spec.questions.length, readingType);
    pairs.forEach(([question, card], i) => {
      assert.equal(question, spec.questions[i]);
      assert.ok(card.name);
    });
  }
});

test('multi-card spread draws distinct cards', () => {
  const pairs = generateReading('astrological-mandala').questions_and_cards;
  const names = pairs.map(([, card]) => card.name);
  assert.equal(names.length, new Set(names).size);
});

test('every card image resolves on disk', async () => {
  const dir = new URL('../assets/cards/', import.meta.url);
  const files = new Set(await readdir(dir));
  for (const card of CARDS) {
    const file = card.image_link.split('/').pop();
    assert.ok(files.has(file), `${card.name}: ${file}`);
  }
});

test('unknown reading type returns null', () => {
  assert.equal(generateReading('not-a-spread'), null);
});

test('card pool intact (78 cards)', () => {
  assert.equal(CARDS.length, 78);
});
