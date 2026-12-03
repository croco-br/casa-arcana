// Mirrors tests/test_natal.py "engine (calc)" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateChart } from "../js/natal-engine.js";
import { CANONICAL_POINTS, DEMO_CITY } from "./helpers.mjs";

test("engine validates input before geocoding", async () => {
  await assert.rejects(
    () => calculateChart({ date: "1990-01-01", time: "12:00", city: DEMO_CITY, method: "tarot" }),
    /Unknown method/,
  );
  await assert.rejects(
    () => calculateChart({ date: "1990-01-01", time: "  ", city: DEMO_CITY }),
    /Birth time is required/,
  );
  await assert.rejects(
    () => calculateChart({ date: "not-a-date", time: "12:00", city: DEMO_CITY }),
  );
  await assert.rejects(
    () => calculateChart({ date: "1990-01-01", time: "25:00", city: DEMO_CITY }),
  );
});

test("traditional chart is complete and location resolved", async () => {
  const result = await calculateChart({ date: "1990-01-01", time: "12:00", city: DEMO_CITY });
  const chart = result.chart;
  assert.deepEqual(Object.keys(chart.points).sort(), [...CANONICAL_POINTS].sort());
  assert.equal(chart.birth.tz, "Europe/Berlin");
  assert.ok(Math.abs(chart.birth.lat - 48.4011) < 1e-9);
  for (const point of Object.values(chart.points)) {
    assert.ok(point.lon >= 0 && point.lon < 360);
    assert.ok(point.sign);
    assert.ok([1, 2, 3].includes(point.decan));
  }
  const pointsByKey = Object.fromEntries(
    result.interpretation.points.map((p) => [p.key, p]),
  );
  assert.ok(pointsByKey.sun.title);
});

for (const method of ["hermetic", "angels", "sephiroth", "agathadaimon"]) {
  test(`each method adds its layer: ${method}`, async () => {
    const result = await calculateChart({ date: "1990-01-01", time: "12:00", city: DEMO_CITY, method });
    const pointsByKey = Object.fromEntries(
      result.interpretation.points.map((p) => [p.key, p]),
    );
    assert.ok(pointsByKey.sun.title);
    if (method !== "agathadaimon") { // its layer lives in the daimon section
      for (const p of result.interpretation.points) {
        assert.ok(p.method_text, p.key);
      }
    }
    assert.equal(result.interpretation.method, method);
    if (method === "agathadaimon") {
      assert.ok(result.daimon.name);
      assert.equal(result.interpretation.agathadaimon.name, result.daimon.name);
    }
  });
}
