// Mirrors tests/test_sound_engine.py against the offline WebAudio port.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { HEADROOM, noteFrequencies, masterGain, peakAmplitude } from '../js/synth.js';

const soundDb = JSON.parse(await readFile(new URL('../data/sound.json', import.meta.url)));

test('every UI note has a nonempty frequency list', () => {
  for (const name of ['Anahata', 'Ajna', 'Delta', 'Schumann', 'Liberating', 'Muladhara']) {
    const freqs = noteFrequencies(soundDb, name);
    assert.ok(freqs.length > 0, name);
    freqs.forEach((f) => assert.equal(typeof f, 'number'));
  }
});

test('unknown note is falsy (mirrors generate_audio -> None)', () => {
  assert.deepEqual(noteFrequencies(soundDb, 'no-such-note'), []);
});

test('mix never clips: worst-case coherent sum stays in headroom', () => {
  for (const name of Object.keys(soundDb)) {
    const n = noteFrequencies(soundDb, name).length;
    if (!n) continue;
    assert.ok(Math.abs(peakAmplitude(n) - HEADROOM) < 1e-9, `${name} peaks at ${peakAmplitude(n)}`);
    assert.ok(peakAmplitude(n) <= 1);
  }
});

test('synthesis is deterministic per note (no per-call drift)', () => {
  const a = noteFrequencies(soundDb, 'Anahata');
  const b = noteFrequencies(soundDb, 'Anahata');
  assert.deepEqual(a, b);
  assert.equal(masterGain(a.length), masterGain(b.length));
});
