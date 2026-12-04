// Mirrors tests/test_natal.py "agathadaimon" section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { enrichAgathadaimon } from "../js/natal-sources.js";
import { makeChart } from "./helpers.mjs";

test("daimon name from sun moon asc degrees", () => {
  const daimon = enrichAgathadaimon(makeChart(["Ari", 3], ["Tau", 7], ["Gem", 1]));
  assert.equal(daimon.name, "Daleth-Ayin-Tsadi-El");
  assert.notEqual(daimon.hebrew_letter, daimon.name); // Hebrew script, not latin
  assert.ok(daimon.meaning);
  assert.deepEqual(
    daimon.letters.map((l) => l.point),
    ["Sol", "Lua", "Ascendente"],
  );
});

for (const [time, suffix] of [["05:59", "Iah"], ["06:00", "El"], ["18:59", "El"], ["19:00", "Iah"]]) {
  test(`daimon day/night suffix boundary ${time}`, () => {
    assert.equal(enrichAgathadaimon(makeChart(["Ari", 0], ["Can", 15], ["Lib", 10], time)).suffix, suffix);
  });
}
