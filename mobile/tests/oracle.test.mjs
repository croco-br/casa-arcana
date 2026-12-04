// Oracle: mirrors features/oracle/app/static/script.js behavior.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WHEELS, buildReading, pick } from '../js/oracle.js';

test('three wheels: 12 planets, 12 signs, 12 numbers', () => {
  assert.deepEqual(WHEELS.map((w) => w.length), [12, 12, 12]);
});

test('pick stays inside its wheel', () => {
  for (const wheel of WHEELS) {
    for (let i = 0; i < 50; i++) {
      assert.ok(wheel.includes(pick(wheel)));
    }
  }
});

test('buildReading composes the fixed sentence shape', () => {
  const [planet, sign, number] = WHEELS.map((w) => w[0]);
  const text = buildReading('perda de emprego', [planet, sign, number]);
  assert.ok(text.startsWith('Com a situação “perda de emprego”, Sol fala Áries'));
  assert.ok(text.includes('O número um fecha a tiragem'));
});

test('buildReading wraps a quote-stripped question', () => {
  const [planet, sign, number] = WHEELS.map((w) => w[1]);
  const text = buildReading('“dúvida”'.replace(/["“”]/g, ''), [planet, sign, number]);
  assert.ok(text.includes('dúvida'));
  assert.ok(!text.includes('““'));
});
