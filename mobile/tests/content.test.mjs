// Content packs: every manifest id translated, pt canonical identity.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../data/content/manifest.json', import.meta.url)));
const en = JSON.parse(await readFile(new URL('../data/content/en.json', import.meta.url)));
const es = JSON.parse(await readFile(new URL('../data/content/es.json', import.meta.url)));

test('en and es cover every manifest id with nonempty text', () => {
  const ids = Object.keys(manifest);
  assert.ok(ids.length > 1000, `manifest unexpectedly small: ${ids.length}`);
  for (const id of ids) {
    assert.ok((en[id] ?? '').trim(), `en missing: ${id}`);
    assert.ok((es[id] ?? '').trim(), `es missing: ${id}`);
  }
});

test('packs carry no ids absent from the manifest', () => {
  const ids = new Set(Object.keys(manifest));
  for (const pack of [en, es]) {
    const extra = Object.keys(pack).filter((k) => !ids.has(k));
    assert.deepEqual(extra, []);
  }
});

test('placeholders survive translation', () => {
  for (const id of ['template.angel', 'template.sephiroth', 'template.buildreading', 'template.hermetic_title']) {
    for (const pack of [en, es]) {
      const vars = (pack[id].match(/\{(\w+)\}/g) ?? []).sort().join(',');
      const want = (manifest[id].match(/\{(\w+)\}/g) ?? []).sort().join(',');
      assert.equal(vars, want, id);
    }
  }
});

test('html tag balance survives translation', () => {
  const count = (s) => (s.match(/</g) ?? []).length;
  for (const id of Object.keys(manifest)) {
    assert.equal(count(manifest[id]), count(en[id]), `en html: ${id}`);
    assert.equal(count(manifest[id]), count(es[id]), `es html: ${id}`);
  }
});
