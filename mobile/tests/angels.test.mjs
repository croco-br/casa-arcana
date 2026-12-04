// Mirrors tests/test_natal.py "angels" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { angelBin, angelFor, enrichAngels } from "../js/natal-sources.js";
import { SIGNS, makeChart } from "./helpers.mjs";

test("angel bins are half open", () => {
  assert.equal(angelBin(0), 0);
  assert.equal(angelBin(4.999), 0);
  assert.equal(angelBin(5), 1); // regression: never bin 0
  assert.equal(angelBin(25), 5);
  assert.equal(angelBin(30), 5);
});

test("angel enrichment covers every sign and bin", () => {
  for (const sign of SIGNS) {
    for (const position of [0, 5, 10, 15, 20, 25]) {
      const chart = makeChart([sign, position]);
      const enriched = enrichAngels(chart);
      assert.notEqual(enriched.points.sun.angel, null, [sign, position]);
      assert.ok(enriched.points.sun.angel.includes("("));
    }
  }
});

test("angel enrich does not mutate input", () => {
  const chart = makeChart();
  const enriched = enrichAngels(chart);
  for (const p of Object.values(chart.points)) {
    assert.equal(p.angel, null);
  }
  for (const p of Object.values(enriched.points)) {
    assert.notEqual(p.angel, null);
  }
});
