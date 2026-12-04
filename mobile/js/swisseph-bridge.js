// Thin async seam over swisseph-wasm so callers (and tests) can lazily get
// one initialized Swiss Eph instance. No ephemeris files are shipped by this
// app: all planet calls pass SEFLG_MOSEPH so both the Python reference
// (kerykeion, which bundles only seas_18.se1) and this side compute with the
// Swiss Ephemeris Moshier fallback.
//
// kerykeion quirk faithfully reproduced: it calls the *deprecated*
// swe.calc(jd, ...) — the ET-based C entry point (no deltaT correction) —
// with a UT Julian day. We mirror that via swe.calc(), NOT calc_ut().
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";

let _swe = null;

export async function getSwe() {
  if (!_swe) {
    _swe = new SwissEph();
    await _swe.initSwissEph();
  }
  return _swe;
}

// SEFLG_MOSEPH | SEFLG_SPEED
export const CALC_FLAGS = 4 | 256;
