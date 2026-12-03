// Mirrors tests/test_natal.py "geocoder" section (offline subset — the
// Nominatim outage cases are server-side and have no offline equivalent).
import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveLocation } from "../js/natal-sources.js";

test("demo locations resolve offline", () => {
  const [lat, lon, tz] = resolveLocation("Londres, Inglaterra");
  assert.equal(tz, "Europe/London");
  assert.ok(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180);
});

test("unknown city raises lookup error", () => {
  assert.throws(() => resolveLocation("Nowhere, Narnia"), /Não foi possível localizar a cidade informada/);
});

// --- contract addition: resolveLocation.suggest (datalist support) ---

test("suggest returns substring matches accepted by resolveLocation", async () => {
  const suggestions = await resolveLocation.suggest("camp");
  assert.ok(suggestions.length > 0);
  assert.ok(suggestions.length <= 8);
  for (const s of suggestions) {
    assert.doesNotThrow(() => resolveLocation(s), s);
    assert.match(normalize(s), /camp/);
  }
});

test("suggest is case and diacritic insensitive", async () => {
  const plain = await resolveLocation.suggest("campinas");
  const accented = await resolveLocation.suggest("São Paulo");
  const upper = await resolveLocation.suggest("CAMPINAS");
  assert.ok(plain.length > 0, "campinas");
  assert.ok(accented.length > 0, "São Paulo");
  assert.ok(upper.length > 0, "CAMPINAS");
  // no-match returns empty
  assert.deepEqual(await resolveLocation.suggest("zzzznowhere"), []);
});

function normalize(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
