// Differential test: every fixture (full Python calculate_chart output, incl.
// interpretations and the agathadaimon dict) must be reproduced by the JS
// engine. Position/lon/orb tolerance 1e-6 degrees (observed ~3e-10); other
// numbers exact; all strings exact.
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateChart, zoneOffsetSeconds } from "../js/natal-engine.js";
import { FIXTURES, CASES, METHODS, compare } from "./helpers.mjs";

const NUM_TOL = 1e-6;
const ORB_TOL = 5e-3; // Python round(x, 2) banker's rounding vs JS half-up

let maxDev = 0;

for (const [date, time, city, tag] of CASES) {
  for (const method of METHODS) {
    test(`fixture ${tag} ${date} ${time} ${method}`, async () => {
      const py = FIXTURES.charts[`${tag}:${date}:${time}:${method}`];
      assert.ok(py, `fixture missing for ${tag}:${date}:${time}:${method}`);
      if (py.error !== undefined) {
        // Python raised (DST nonexistent/ambiguous wall time) — JS must too.
        await assert.rejects(
          () => calculateChart({ date, time, city, name: tag, method }),
          /NonExistent|Ambiguous/,
        );
        return;
      }
      const js = await calculateChart({ date, time, city, name: tag, method });
      let err = compare(js.chart, py.chart, { numTol: NUM_TOL });
      assert.equal(err, null, `chart: ${err}`);
      err = compare(js.interpretation, py.interpretation, { numTol: 1e-9 });
      assert.equal(err, null, `interpretation: ${err}`);
      if (py.daimon !== undefined) {
        err = compare(js.daimon, py.daimon, { numTol: 1e-9 });
        assert.equal(err, null, `daimon: ${err}`);
      }
      // Max longitude deviation over all points.
      for (const key of Object.keys(py.chart.points)) {
        maxDev = Math.max(maxDev, Math.abs(
          py.chart.points[key].lon - js.chart.points[key].lon,
        ));
        assert.ok(
          Math.abs(py.chart.points[key].position - js.chart.points[key].position) < NUM_TOL,
        );
      }
      for (const asp of py.interpretation.aspects) {
        const jsAsp = js.interpretation.aspects.find(
          (a) => a.a === asp.a && a.b === asp.b && a.aspect === asp.aspect,
        );
        assert.ok(jsAsp, `aspect missing ${asp.a}/${asp.b}`);
        assert.ok(Math.abs(asp.orb - jsAsp.orb) <= ORB_TOL, "orb rounding");
      }
    });
  }
}

test("overall positional precision", () => {
  console.log(`max longitude deviation across all fixtures: ${maxDev} deg`);
  assert.ok(maxDev < 1e-4, `deviation too large: ${maxDev}`);
});

// Timezone offset parity: JS offset must equal the Python zone offset
// (wall - utc) stored in the fixture.
for (const [zone, wall, offsetOrErr] of FIXTURES.tz_probe) {
  test(`tz ${zone} @${wall}`, () => {
    if (offsetOrErr === "error") {
      assert.throws(() => zoneOffsetSeconds(zone, wall), /NonExistent|Ambiguous/);
    } else {
      assert.equal(zoneOffsetSeconds(zone, wall), offsetOrErr, `${zone} @${wall}`);
    }
  });
}
