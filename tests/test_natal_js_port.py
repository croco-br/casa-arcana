"""Differential test driver: the offline JS natal port must reproduce the
Python engine bit-for-bit (within 1e-6 deg; observed ~3e-10).

Runs `node --test mobile/tests/` against:
  - 60 chart fixtures generated from features.natal.app.engine
    (mobile/tests/fixtures/charts.json — full calculate_chart() results for
    12 birth cases x 5 methods, including DST gap/ambiguity error cases),
  - a pytz transition-table probe (~2469 zone/instants),
  - the behavioral mirror of tests/test_natal.py (sephiroth/hermetic/angels/
    agathadaimon/geocoder/interpretation/glossary/engine sections).

Regenerates fixtures/data when missing. Requires: node >= 20, repo venv.
"""
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
VENV_PY = REPO / ".venv" / "bin" / "python"
MOBILE = REPO / "mobile"
FIXTURES = MOBILE / "tests" / "fixtures" / "charts.json"

REQUIRED_DATA = [
    MOBILE / "data" / "natal-glossary.json",
    MOBILE / "data" / "natal-tz.json",
    MOBILE / "data" / "natal-cities.json",
    MOBILE / "data" / "natal-agathadaimon.json",
    MOBILE / "package.json",
    MOBILE / "node_modules" / "swisseph-wasm",
]


def _regen():
    subprocess.run(
        [str(VENV_PY), str(MOBILE / "tests" / "fixtures" / "gen_data.py")],
        check=True, cwd=str(REPO), capture_output=True,
    )
    subprocess.run(
        [str(VENV_PY), str(MOBILE / "tests" / "fixtures" / "gen_fixtures.py")],
        check=True, cwd=str(REPO), capture_output=True,
    )


def setup_module(module=None):
    if not FIXTURES.exists() or any(not p.exists() for p in REQUIRED_DATA):
        _regen()


def test_node_natal_suite():
    result = subprocess.run(
        ["node", "--test", *sorted((MOBILE / "tests").glob("*.test.mjs"))],
        cwd=str(MOBILE), capture_output=True, text=True, timeout=600,
    )
    if result.returncode != 0:
        sys.stderr.write(result.stdout[-8000:] + "\n" + result.stderr[-4000:])
    assert result.returncode == 0, "node --test mobile/tests/ failed"
