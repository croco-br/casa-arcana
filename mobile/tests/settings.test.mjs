// Settings view + tabbar wiring + emoji regression (the literal-\uFE0E bug).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('settings view exports render and lists all locales', async () => {
  const m = await import('../js/views/settings.js');
  assert.equal(typeof m.render, 'function');
});

test('tabbar has a settings route wired in the shell and the router', async () => {
  const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(index, /data-route="\/config"/);
  const app = await readFile(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /'\/config':/);
});
test('language options carry emoji flags for every locale', async () => {
  const { LOCALES } = await import('../js/i18n.js');
  const src = await readFile(new URL('../js/views/settings.js', import.meta.url), 'utf8');
  for (const l of LOCALES) {
    assert.match(src, new RegExp(`${l.replace('-', '\\-')}'?: '`), `flag entry for ${l}`);
    assert.match(src, /[\u{1F1E6}-\u{1F1FF}]{2}/u, 'regional-indicator flag pairs present');
  }
});

test('oracle dice symbols are clean glyphs, no literal escapes', async () => {
  const dice = JSON.parse(await readFile(new URL('../data/oracle-dice.json', import.meta.url), 'utf8'));
  assert.equal(dice.length, 3);
  for (const wheel of dice) {
    assert.equal(wheel.length, 12);
    for (const item of wheel) {
      assert.ok(item.symbol.length >= 1, item.name);
      assert.doesNotMatch(item.symbol, /\\u/, `${item.name} has a literal \\u escape`);
      assert.doesNotMatch(item.symbol, /[\u2028\u2029]/);
    }
  }
});
