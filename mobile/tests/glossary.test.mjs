// Mirrors tests/test_natal.py "glossary integrity" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { GLOSSARY, asDict } from "../js/natal-sources.js";
import { SIGNS, CANONICAL_POINTS } from "./helpers.mjs";

const PLANETS = Object.keys(GLOSSARY.planets);
test("combinations cover every planet and sign", () => {
  assert.deepEqual(new Set(Object.keys(GLOSSARY.combinations)), new Set(PLANETS));
  for (const [planet, perSign] of Object.entries(GLOSSARY.combinations)) {
    assert.deepEqual(new Set(Object.keys(perSign)), new Set(SIGNS), planet);
    for (const [sign, text] of Object.entries(perSign)) {
      assert.ok(text.trim(), [planet, sign]);
    }
  }
});

test("signs and aspects have the fields the UI reads", () => {
  for (const [sign, data] of Object.entries(GLOSSARY.signs)) {
    for (const key of ["name", "element", "quality", "ruler"]) {
      assert.ok(data[key], [sign, key]);
    }
  }
  for (const key of ["conjunction", "sextile", "square", "trine", "opposition"]) {
    assert.ok(GLOSSARY.aspects[key].name);
  }
});

test("as_dict exposes all sections", () => {
  const payload = asDict();
  assert.deepEqual(new Set(Object.keys(payload)), new Set([
    "planets", "signs", "combinations", "aspects",
    "aspect_combinations", "kabbalah", "tarot", "angels", "agathadaimon",
  ]));
});
