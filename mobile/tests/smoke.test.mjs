// Mirrors tests/test_js_smoke.py: every wired module loads and exports what
// the router calls. Runs under plain node (no DOM) — views must not touch
// window/document at import time.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('home view exports render', async () => {
  const m = await import('../js/views/home.js');
  assert.equal(typeof m.render, 'function');
});

test('tarot module exports render and generateReading', async () => {
  const m = await import('../js/tarot.js');
  assert.equal(typeof m.render, 'function');
  assert.equal(typeof m.generateReading, 'function');
});

test('oracle module exports render, WHEELS, buildReading', async () => {
  const m = await import('../js/oracle.js');
  assert.equal(typeof m.render, 'function');
  assert.equal(m.WHEELS.length, 3);
  assert.equal(typeof m.buildReading, 'function');
});

test('sound module exports render', async () => {
  const m = await import('../js/sound.js');
  assert.equal(typeof m.render, 'function');
});

test('app router loads without touching DOM', async () => {
  // Module graph must import cleanly under node: no top-level window use.
  await assert.doesNotReject(import('../js/synth.js'));
});
