"""Generate differential test fixtures from the Python engine.

Run: .venv/bin/python mobile/tests/fixtures/gen_fixtures.py
Writes mobile/tests/fixtures/charts.json — the ground truth the node tests
compare mobile/js/natal-engine.js against.
"""
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO))

import pytz  # noqa: E402

from features.natal.app.engine import calculate_chart  # noqa: E402
from features.natal.app.geocoder import DEMO_LOCATIONS  # noqa: E402

OUT = Path(__file__).parent

CASES = [
    ("1990-05-15", "12:30", "Campinas, São Paulo, Brasil", "T"),
    ("1950-07-04", "23:59", "Ulm, Alemanha", "U"),
    ("1988-11-20", "05:30", "Queens, Nova York, Estados Unidos", "Q"),
    ("2000-02-29", "00:00", "Londres, Inglaterra", "L"),
    ("1900-01-01", "00:00", "Honolulu, Havaí, Estados Unidos", "H"),
    ("2050-12-31", "23:11", "Porbandar, Índia", "P"),
    ("1969-07-20", "20:17", "Brooklyn, Nova York, Estados Unidos", "B"),
    ("1946-06-14", "07:58", "Brookline, Massachusetts, Estados Unidos", "K"),
    ("1963-05-17", "18:00", "Mvezo, África do Sul", "M"),
    ("1913-02-12", "06:30", "Coyoacán, Cidade do México, México", "C"),
    ("2024-03-10", "02:30", "Los Angeles, Estados Unidos", "LA"),  # DST gap edge
    ("2024-11-03", "01:30", "Queens, Nova York, Estados Unidos", "NY"),     # DST ambiguous edge
]
METHODS = ["traditional", "hermetic", "angels", "sephiroth", "agathadaimon"]

charts = {}
for date, time, city, tag in CASES:
    for method in METHODS:
        try:
            result = calculate_chart(date, time, city, name=tag, method=method)
        except Exception as exc:  # DST gap/ambiguity cases raise in Python
            charts[f"{tag}:{date}:{time}:{method}"] = {"error": str(exc)}
            continue
        charts[f"{tag}:{date}:{time}:{method}"] = result

# ------------------------------------------------- tz offset probe fixture
# (zone, wall seconds since epoch -> JS must pick same UTC offset as pytz)
EPOCH = datetime(1970, 1, 1)
probe = []
zones = sorted({tz for (_, _, tz) in DEMO_LOCATIONS.values()})
probe_zones = zones + ["Asia/Tokyo", "Australia/Sydney", "America/Santiago",
                       "Europe/Berlin", "Asia/Kolkata", "Pacific/Auckland"]
for zone in probe_zones:
    tz = pytz.timezone(zone)
    dates = []
    for year in range(1893, 2101, 7):
        for month in (1, 4, 7, 10):
            dates.append(datetime(year, month, 15))
    # DST-transition edge days (±1 day around each transition in sample years)
    trans = [t for t in tz._utc_transition_times if 1893 <= t.year <= 2100]
    for t in trans[:: max(1, len(trans) // 8)]:
        dates += [t - timedelta(days=1), t, t + timedelta(hours=1)]
    for dt in dates:
        try:
            loc = tz.localize(dt, is_dst=None)
        except Exception:
            probe.append([zone, int((dt - EPOCH).total_seconds()), "error"])
            continue
        utc = loc.astimezone(pytz.utc).replace(tzinfo=None)
        # store the zone offset (wall - utc) so JS asserts wall - offset == utc
        probe.append([
            zone,
            int((dt - EPOCH).total_seconds()),
            int((dt - utc).total_seconds()),
        ])

json.dump({"charts": charts, "tz_probe": probe}, open(OUT / "charts.json", "w"),
          ensure_ascii=False, separators=(",", ":"))
print("charts:", len(charts), "tz_probe:", len(probe))
