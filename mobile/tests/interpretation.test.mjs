// Mirrors tests/test_natal.py "interpretation" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  circularSeparation, computeAspects, houseNumber,
} from "../js/natal-sources.js";

test("circular separation wraps across zero", () => {
  assert.equal(circularSeparation(350, 10), 20);
  assert.equal(circularSeparation(10, 350), 20);
  assert.equal(circularSeparation(0, 180), 180);
});

test("aspect detection matches orbs and ignores noise", () => {
  const found = new Map();
  for (const a of computeAspects({
    sun: { lon: 0 }, moon: { lon: 121 }, mars: { lon: 50 }, jupiter: { lon: 355 },
  })) {
    found.set(`${a.a}|${a.b}`, a);
  }
  assert.equal(found.get("sun|moon").aspect, "trine");
  assert.equal(found.get("sun|moon").orb, 1.0);
  assert.equal(found.get("sun|jupiter").aspect, "conjunction"); // wrap-around 5°
  assert.equal(found.get("sun|mars"), undefined); // 50°: no aspect within any orb
  assert.ok(found.get("sun|moon").description);
});

test("house labels become numbers", () => {
  assert.equal(houseNumber("first_house"), "1");
  assert.equal(houseNumber("twelfth_house"), "12");
  assert.equal(houseNumber("None"), "");
  assert.equal(houseNumber(null), "");
  assert.equal(houseNumber("junk"), "junk");
});
