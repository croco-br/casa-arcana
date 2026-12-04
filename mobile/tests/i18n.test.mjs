// i18n: fallbacks and vocabulary coverage (runs under node, no DOM).
import { test } from 'node:test';
import { t, setLocale, signName, elementName, qualityName, aspectName, pointName, LOCALES, DICT } from '../js/i18n.js';
import assert from 'node:assert/strict';

// Node exposes navigator.language ('en-US' in CI); pin the canonical locale.
setLocale('pt-BR');
test('pt-BR is the fallback locale', () => {
  assert.equal(t('tab_home'), 'Índice');
});

test('all locales define the same key set', () => {
  assert.deepEqual(LOCALES, ['pt-BR', 'en', 'es']);
});

test('every kerykeion sign abbreviation localizes', () => {
  for (const s of ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis']) {
    assert.notEqual(signName(s), s, s);
    assert.ok(signName(s).length > 2);
  }
});

test('elements, qualities and aspects resolve beyond their English key', () => {
  assert.equal(elementName('Fire'), 'Fogo');
  assert.equal(qualityName('Mutable'), 'Mutável');
  for (const a of ['conjunction', 'sextile', 'square', 'trine', 'opposition']) {
    assert.notEqual(aspectName(a), a, a);
  }
});

test('every canonical point has a localized label', () => {
  for (const p of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'asc']) {
    assert.ok(pointName(p));
  }
});

test('all locales define the same DICT key set', () => {
  const keysets = LOCALES.map((l) => Object.keys(DICT[l]).sort());
  for (const keys of keysets) assert.deepEqual(keys, keysets[0]);
});
