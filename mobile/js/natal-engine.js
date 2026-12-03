// Pure-JS port of features/natal/app/engine.py (+ kerykeion AstrologicalSubject
import { getSwe, CALC_FLAGS } from "./swisseph-bridge.js";
import { resolveLocation, sephirahByDecan, sephirahTraditional,
  enrichHermetic, enrichAngels, enrichAgathadaimon, composeInterpretation } from "./natal-sources.js";
// Precision contract (differentially tested against Python):
//   - swe.calc(jd, body, SEFLG_MOSEPH|SEFLG_SPEED)  — Moshier, ET entry point
//     like kerykeion's deprecated swe.calc() call (no deltaT).
//   - swe.houses(jd, lat, lon, 'P')                 — Placidus, tropic.
//   - local -> UTC via pytz transition tables dumped to data/natal-tz.json,
//     including ambiguous/nonexistent wall times (is_dst=None) raising.
import tzData from "../data/natal-tz.json" with { type: "json" };

export const CANONICAL_POINTS = [
  "sun", "moon", "mercury", "venus", "mars",
  "jupiter", "saturn", "uranus", "neptune", "pluto", "asc",
];

// kerykeion planet ids (C swe ids).
const PLANET_ID = {
  sun: 0, moon: 1, mercury: 2, venus: 3, mars: 4,
  jupiter: 5, saturn: 6, uranus: 7, neptune: 8, pluto: 9,
};

const METHODS = new Set(["traditional", "hermetic", "angels", "sephiroth", "agathadaimon"]);

// kerykeion.utilities.calculate_position — sign table per 30° slice.
const SIGN_TABLE = [
  { sign: "Ari", quality: "Cardinal", element: "Fire" },
  { sign: "Tau", quality: "Fixed", element: "Earth" },
  { sign: "Gem", quality: "Mutable", element: "Air" },
  { sign: "Can", quality: "Cardinal", element: "Water" },
  { sign: "Leo", quality: "Fixed", element: "Fire" },
  { sign: "Vir", quality: "Mutable", element: "Earth" },
  { sign: "Lib", quality: "Cardinal", element: "Air" },
  { sign: "Sco", quality: "Fixed", element: "Water" },
  { sign: "Sag", quality: "Mutable", element: "Fire" },
  { sign: "Cap", quality: "Cardinal", element: "Earth" },
  { sign: "Aqu", quality: "Fixed", element: "Air" },
  { sign: "Pis", quality: "Mutable", element: "Water" },
];

const HOUSE_NAMES = [
  "First_House", "Second_House", "Third_House", "Fourth_House",
  "Fifth_House", "Sixth_House", "Seventh_House", "Eighth_House",
  "Ninth_House", "Tenth_House", "Eleventh_House", "Twelfth_House",
];

// ------------------------------------------------------------- time & zones

const EPOCH = Date.UTC(1970, 0, 1);

function parseDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso).trim());
  if (!m) throw new Error(`Invalid birth date: ${JSON.stringify(iso)}`);
  const y = +m[1], mo = +m[2], d = +m[3];
  // Python date.fromisoformat validates ranges.
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) {
    throw new Error(`Invalid birth date: ${JSON.stringify(iso)}`);
  }
  return { y, mo, d };
}

function parseTime(value) {
  const parts = String(value).trim().split(":");
  const hour = parseInt(parts[0], 10);
  const minute = parts.length > 1 ? parseInt(parts[1], 10) : 0;
  if (!Number.isInteger(hour) || !Number.isInteger(minute) ||
      !(hour >= 0 && hour < 24 && minute >= 0 && minute < 60)) {
    throw new Error(`Invalid birth time: ${JSON.stringify(value)}`);
  }
  return [hour, minute];
}

function requireTime(birthTime) {
  if (birthTime == null || String(birthTime).trim() === "") {
    throw new Error("Birth time is required (the Ascendant and houses depend on it).");
  }
}

// pytz DstTzInfo.localize(dt, is_dst=None) port: an offset is valid for a wall
// time iff wall - offset lies inside that offset's validity interval. Zero or
// two candidates -> NonExistentTimeError / AmbiguousTimeError.
export function zoneOffsetSeconds(zone, wallSec) {
  const rows = tzData[zone];
  if (!rows) throw new Error(`Não foi possível determinar o fuso horário da cidade informada.`);
  const candidates = [];
  const n = rows.length;
  for (let i = 0; i < n; i++) {
    const off = rows[i][1];
    const u = wallSec - off;
    const lo = i === 0 ? -Infinity : rows[i][0];
    const hi = i + 1 < n ? rows[i + 1][0] : Infinity;
    if (u >= lo && u < hi) candidates.push(off);
  }
  if (candidates.length === 0) {
    throw new Error(`NonExistentTimeError: ${zone}`);
  }
  if (candidates.length > 1) {
    throw new Error(`AmbiguousTimeError: ${zone}`);
  }
  return candidates[0];
}

// Days-to-civil (proleptic Gregorian), Howard Hinnant's algorithm.
function civilFromDays(z) {
  z += 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;                                  // [0, 146096]
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365); // [0, 399]
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)); // [0, 365]
  const mp = Math.floor((5 * doy + 2) / 153);                    // [0, 11]
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;            // [1, 31]
  const m = mp < 10 ? mp + 3 : mp - 9;                           // [1, 12]
  return { y: y + (m <= 2 ? 1 : 0), m, d };
}

function utcFromWall(y, mo, d, hour, minute, zone) {
  const wallSec = Math.floor((Date.UTC(y, mo - 1, d) - EPOCH) / 1000)
    + hour * 3600 + minute * 60;
  const utcSec = wallSec - zoneOffsetSeconds(zone, wallSec);
  const days = Math.floor(utcSec / 86400);
  const secs = utcSec - days * 86400;
  const civil = civilFromDays(days);
  // Python: swe.julday(..., hour + minute/60)
  const utcHour = Math.floor(secs / 3600) + Math.floor((secs % 3600) / 60) / 60;
  return { ...civil, utcHour, hourFrac: hour + minute / 60 };
}

// ------------------------------------------------------------------ points

// kerykeion house-of-planet (point_between) — ported verbatim.
function pointBetween(p1, p2, p3) {
  const p1p2 = ((p2 - p1 + 360) % 360 + 360) % 360;
  const p1p3 = ((p3 - p1 + 360) % 360 + 360) % 360;
  return (p1p2 <= 180) !== (p1p3 > p1p2);
}

function houseFor(planetDeg, cusps) {
  for (let i = 0; i < 12; i++) {
    if (pointBetween(cusps[i], cusps[(i + 1) % 12], planetDeg)) return HOUSE_NAMES[i];
  }
  return "error!";
}

function calculatePosition(degree, name, pointType) {
  const idx = Math.min(Math.floor(degree / 30), 11);
  const t = SIGN_TABLE[idx];
  const position = degree - idx * 30;
  return {
    name, point_type: pointType,
    quality: t.quality, element: t.element, sign: t.sign,
    position, abs_pos: degree,
  };
}


// ------------------------------------------------------------------ engine

export async function calculateChart({
  date, time, lat, lon, tz, city, name = null, method = "traditional",
}) {
  if (typeof method !== "string" || !METHODS.has(method)) {
    throw new Error(`Unknown method: ${JSON.stringify(method)}`);
  }
  requireTime(time);
  const { y, mo, d } = parseDate(date);
  const [hour, minute] = parseTime(time);

  let geo;
  if (city != null && (lat === undefined || lon === undefined || tz === undefined)) {
    geo = resolveLocation(city);
  } else {
    geo = [lat, lon, tz];
  }
  const [gLat, gLon, gTz] = geo;

  const utc = utcFromWall(y, mo, d, hour, minute, gTz);
  const swe = await getSwe();
  const jd = swe.julday(utc.y, utc.m, utc.d, utc.utcHour);

  const cuspsPy = swe.houses(jd, gLat, gLon, "P").cusps; // [0] unused, 1..12
  const cusps = [];
  for (let i = 1; i <= 12; i++) cusps.push(cuspsPy[i]);

  const points = {};
  for (const key of CANONICAL_POINTS) {
    if (key === "asc") {
      const asc = calculatePosition(cusps[0], "Ascendant", "House");
      points.asc = {
        name: "asc",
        lon: asc.abs_pos % 360,
        sign: asc.sign,
        position: asc.position,
        decan: Math.min(Math.floor(asc.position / 10), 2) + 1,
        quality: asc.quality,
        element: asc.element,
        house: null,
        retrograde: false,
        sephirah_decan: sephirahByDecan(asc.quality, asc.position),
        sephirah_traditional: sephirahTraditional("asc"),
        hermetic_title: null,
        angel: null,
      };
      continue;
    }
    const r = swe.calc(jd, PLANET_ID[key], CALC_FLAGS);
    const deg = r.longitude;
    const pos = calculatePosition(deg, key, "Planet");
    points[key] = {
      name: key,
      lon: pos.abs_pos % 360,
      sign: pos.sign,
      position: pos.position,
      decan: Math.min(Math.floor(pos.position / 10), 2) + 1,
      quality: pos.quality,
      element: pos.element,
      house: houseFor(deg, cusps),
      retrograde: r.longitudeSpeed < 0,
      sephirah_decan: sephirahByDecan(pos.quality, pos.position),
      sephirah_traditional: sephirahTraditional(key),
      hermetic_title: null,
      angel: null,
    };
  }

  const birth = {
    date: `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    city,
    lat: gLat, lon: gLon, tz: gTz,
  };

  let chart = { birth, points, name };
  if (method === "hermetic") chart = enrichHermetic(chart);
  if (method === "angels") chart = enrichAngels(chart);
  const chart_dict = chartToDict(chart);

  const result = { chart: chart_dict, interpretation: composeInterpretation(chart_dict, method) };
  if (method === "agathadaimon") {
    const daimon = enrichAgathadaimon(chart);
    result.daimon = daimon;
    result.interpretation = composeInterpretation(chart_dict, method, daimon);
  }
  return result;
}

function chartToDict(chart) {
  return {
    id: null,
    name: chart.name ?? null,
    birth: { ...chart.birth },
    points: Object.fromEntries(Object.entries(chart.points).map(
      ([k, p]) => [k, { ...p }],
    )),
    aspects: [],
    embedding: null,
  };
}

// sephiroth/hermetic/angels/agathadaimon live in natal-sources.js and are
// re-exported from the engine's import for single-import convenience.
export {
  sephirahByDecan, sephirahTraditional, enrichHermetic, enrichAngels,
  enrichAgathadaimon, composeInterpretation, resolveLocation,
};
