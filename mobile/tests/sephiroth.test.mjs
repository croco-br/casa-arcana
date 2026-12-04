// Mirrors tests/test_natal.py "sephiroth" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decanIndex, sephirahByDecan, sephirahTraditional } from "../js/natal-sources.js";
import { CANONICAL_POINTS } from "./helpers.mjs";

test("decan bins are half open", () => {
  assert.equal(decanIndex(0), 0);
  assert.equal(decanIndex(9.999), 0);
  assert.equal(decanIndex(10), 1);
  assert.equal(decanIndex(19.999), 1);
  assert.equal(decanIndex(20), 2);
  assert.equal(decanIndex(29.999), 2);
  assert.equal(decanIndex(30), 2); // clamped, never out of range
});

test("decan scheme covers every quality and bin", () => {
  for (const quality of ["Cardinal", "Fixed", "Mutable"]) {
    for (let bin = 0; bin < 3; bin++) {
      assert.notEqual(sephirahByDecan(quality, bin * 10), "Unknown");
    }
  }
});

test("unknown quality falls back", () => {
  assert.equal(sephirahByDecan("Whatever", 5), "Unknown");
  assert.equal(sephirahTraditional("not-a-point"), "Unknown");
});

test("traditional scheme covers every canonical point", () => {
  for (const point of CANONICAL_POINTS) {
    assert.notEqual(sephirahTraditional(point), "Unknown", point);
  }
});
