// Shared helpers for the natal port tests. Mirrors tests/test_natal.py's
// make_chart/make_point fixtures and the fixture-comparison logic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const FIXTURES = JSON.parse(
  fs.readFileSync(path.join(HERE, "fixtures", "charts.json"), "utf8"),
);

export const SIGNS = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"];
export const CANONICAL_POINTS = [
  "sun", "moon", "mercury", "venus", "mars",
  "jupiter", "saturn", "uranus", "neptune", "pluto", "asc",
];
export const DEMO_CITY = "Ulm, Alemanha"; // offline via the demo table

export function makePoint(name, sign, position) {
  return {
    name, sign, position,
    lon: SIGNS.indexOf(sign) * 30 + position,
    decan: Math.min(Math.floor(position / 10), 2) + 1,
    quality: "Cardinal",
    element: "Fire",
    house: null,
    retrograde: false,
    sephirah_decan: "Chockmah",
    sephirah_traditional: "Tiferet",
    hermetic_title: null,
    angel: null,
  };
}

export function makeChart(sun = ["Ari", 0], moon = ["Can", 15], asc = ["Lib", 10], time = "12:00") {
  const fixed = { sun, moon, asc };
  const points = {};
  CANONICAL_POINTS.forEach((name, i) => {
    const [sign, position] = fixed[name] ?? [SIGNS[i], 0];
    points[name] = makePoint(name, sign, position);
  });
  return {
    birth: { date: "1990-01-01", time, city: "U", lat: 0.0, lon: 0.0, tz: "UTC" },
    points,
    name: null,
    id: null,
    aspects: [],
    embedding: null,
  };
}

// Deep-compare with number tolerance. Returns null on success, else the first
// mismatch path/description.
export function compare(a, b, { numTol = 0, path: p = "" } = {}) {
  if (typeof a === "number" && typeof b === "number") {
    const d = Math.abs(a - b);
    if (!(d <= numTol)) return `${p}: ${a} vs ${b} (diff ${d})`;
    return null;
  }
  if (a === null || b === null || a === undefined || b === undefined) {
    // Coerce JS undefined <-> Python null as equal.
    if ((a == null) && (b == null)) return null;
    return `${p}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return `${p}: array vs non-array`;
    for (let i = 0; i < a.length; i++) {
      const err = compare(a[i], b[i], { numTol, path: `${p}[${i}]` });
      if (err) return err;
    }
    return null;
  }
  if (typeof a === "object" && typeof b === "object") {
    const ka = Object.keys(a), kb = Object.keys(b);
    for (const k of ka) {
      if (!(k in b)) return `${p}.${k}: missing in B`;
    }
    for (const k of kb) {
      if (!(k in a)) return `${p}.${k}: missing in A`;
    }
    for (const k of ka) {
      const err = compare(a[k], b[k], { numTol, path: `${p}.${k}` });
      if (err) return err;
    }
    return null;
  }
  return a === b ? null : `${p}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
}

// Inputs backing tests/fixtures/charts.json (charts are committed; no live generator).
export const CASES = [
  ["1990-05-15", "12:30", "Campinas, São Paulo, Brasil", "T"],
  ["1950-07-04", "23:59", "Ulm, Alemanha", "U"],
  ["1988-11-20", "05:30", "Queens, Nova York, Estados Unidos", "Q"],
  ["2000-02-29", "00:00", "Londres, Inglaterra", "L"],
  ["1900-01-01", "00:00", "Honolulu, Havaí, Estados Unidos", "H"],
  ["2050-12-31", "23:11", "Porbandar, Índia", "P"],
  ["1969-07-20", "20:17", "Brooklyn, Nova York, Estados Unidos", "B"],
  ["1946-06-14", "07:58", "Brookline, Massachusetts, Estados Unidos", "K"],
  ["1963-05-17", "18:00", "Mvezo, África do Sul", "M"],
  ["1913-02-12", "06:30", "Coyoacán, Cidade do México, México", "C"],
  ["2024-03-10", "02:30", "Los Angeles, Estados Unidos", "LA"],
  ["2024-11-03", "01:30", "Queens, Nova York, Estados Unidos", "NY"],
];
export const METHODS = ["traditional", "hermetic", "angels", "sephiroth", "agathadaimon"];
