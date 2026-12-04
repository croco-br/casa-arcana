"""Offline data generation for the mobile natal port.

Run with the repo venv python:
    .venv/bin/python mobile/tests/fixtures/gen_data.py

Generates (all deterministic, from the *installed* Python packages so the JS
port and the pytest fixtures agree bit-for-bit):
  - mobile/data/natal-glossary.json   (features.natal.app.glossary dump)
  - mobile/data/natal-tz.json         (pytz transition tables per zone)
  - mobile/data/natal-cities.json     (DEMO_LOCATIONS + geonames cities15000)

Cities source: cities15000.txt from https://download.geonames.org/export/dump/
is NOT kept in the repo (2MB); place it next to this script when
regenerating. The committed natal-cities.json is the source of truth at
runtime — regenerate only when intentionally refreshing the offline DB.
"""
import json
import sys
from datetime import datetime
from pathlib import Path
REPO = Path(__file__).resolve().parents[3]

sys.path.insert(0, str(REPO))

import pytz  # noqa: E402
from pytz.tzinfo import StaticTzInfo  # noqa: E402

DATA = REPO / "mobile" / "data"
DATA.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- glossary
from features.natal.app.glossary import as_dict as glossary_as_dict  # noqa: E402

(DATA / "natal-glossary.json").write_text(
    json.dumps(glossary_as_dict(), ensure_ascii=False, indent=1) + "\n",
    encoding="utf-8",
)

# ------------------------------------------------------------------ tz data
# Zones: every zone the offline city DB can produce. We dump them all from
# pytz so the JS engine matches Python (incl. LMT offsets and the far-future
# "last transition" behaviour) exactly.
ALL_ZONES = sorted(pytz.all_timezones)

tz_dump = {}
EPOCH = datetime(1970, 1, 1)
for zone in ALL_ZONES:
    tz = pytz.timezone(zone)
    if isinstance(tz, StaticTzInfo) or not hasattr(tz, "_utc_transition_times"):
        off = int(tz.utcoffset(datetime(2000, 1, 1)).total_seconds())
        tz_dump[zone] = [[-1, off]]
        continue
    # DstTzInfo
    times = tz._utc_transition_times  # naive UTC datetimes
    infos = tz._transition_info      # (utcoffset, dstoffset, tzname)
    rows = []
    for t, inf in zip(times, infos, strict=False):
        if t.year < 1800 and len(rows) > 0:
            continue
        off = int(inf[0].total_seconds())
        if rows and rows[-1][1] == off:
            continue  # merge identical-offset neighbours
        sec = int((t - EPOCH).total_seconds())
        rows.append([sec, off])
    if not rows:
        rows.append([-1, int(infos[0][0].total_seconds())])
    tz_dump[zone] = rows

(DATA / "natal-tz.json").write_text(
    json.dumps(tz_dump, ensure_ascii=False, indent=0) + "\n", encoding="utf-8"
)

# ------------------------------------------------------------------- cities
from features.natal.app.geocoder import DEMO_LOCATIONS  # noqa: E402

COUNTRIES = {
    # ISO2 -> pt-BR-ish display kept English; demo keys already carry pt-BR.
}
src = Path(__file__).parent / "cities15000.txt"
cities = []
if src.exists():
    for line in src.read_text(encoding="utf-8").splitlines():
        f = line.split("\t")
        if len(f) < 17:
            continue
        name, lat, lon, cc, pop, zone = f[1], f[4], f[5], f[8], f[14], f[17]
        try:
            pop = int(pop)
        except ValueError:
            pop = 0
        cities.append({
            "name": name, "cc": cc, "tz": zone,
            "lat": round(float(lat), 4), "lon": round(float(lon), 4),
            "pop": pop,
        })
else:
    print("cities15000.txt not found next to gen_data.py — "
          "keeping existing natal-cities.json unchanged", file=sys.stderr)

countries_src = Path(__file__).parent / "countryInfo.txt"
if countries_src.exists():
    for line in countries_src.read_text(encoding="utf-8").splitlines():
        if line.startswith("#"):
            continue
        f = line.split("\t")
        if len(f) > 4:
            COUNTRIES[f[0]] = f[4]

demo = {
    city: {"lat": lat, "lon": lon, "tz": tz}
    for city, (lat, lon, tz) in DEMO_LOCATIONS.items()
}

cities.sort(key=lambda c: (-c["pop"], c["name"]))
out_cities = [[c["name"], c["cc"], c["tz"], c["lat"], c["lon"]] for c in cities]
payload = {
    "demo": demo,
    "countries": COUNTRIES,
    "cities": out_cities,
    "_pop": [c["pop"] for c in cities],  # parallel population ranks
}
(DATA / "natal-cities.json").write_text(
    json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
    encoding="utf-8",
)

print("glossary:", (DATA / "natal-glossary.json").stat().st_size)
print("tz:", (DATA / "natal-tz.json").stat().st_size)
print("cities:", (DATA / "natal-cities.json").stat().st_size, len(out_cities))
