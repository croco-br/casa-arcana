// Mirrors tests/test_natal.py "hermetic" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hermeticTitle, enrichHermetic } from "../js/natal-sources.js";
import { SIGNS, makeChart } from "./helpers.mjs";

test("hermetic title only in edge degrees", () => {
  assert.notEqual(hermeticTitle("Leo", 0), null);
  assert.notEqual(hermeticTitle("Leo", 5), null);
  assert.equal(hermeticTitle("Leo", 6), null);
  assert.equal(hermeticTitle("Leo", 24), null);
  assert.notEqual(hermeticTitle("Leo", 25), null);
  assert.notEqual(hermeticTitle("Leo", 30), null);
});

test("hermetic tables cover all twelve signs", () => {
  for (const sign of SIGNS) {
    assert.notEqual(hermeticTitle(sign, 0), null, sign);
    assert.notEqual(hermeticTitle(sign, 29), null, sign);
  }
});

test("hermetic enrich returns new chart without mutating input", () => {
  const chart = makeChart(["Leo", 2]); // sun in early Leo
  const enriched = enrichHermetic(chart);
  assert.notEqual(enriched, chart);
  assert.equal(chart.points.sun.hermetic_title, null);
  assert.notEqual(enriched.points.sun.hermetic_title, null);
});
