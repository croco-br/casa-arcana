"""Runs the offline mobile (Android) JS test suite from pytest.

Mirrors tests/test_js_smoke.py: pytest can't see JavaScript directly, so this
shells out to node --test over mobile/tests/*.test.mjs and fails if any node
test fails. Keeps the Android port under the same `pytest` gate as the web app.
"""

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
MOBILE_TESTS = ROOT / "mobile" / "tests"


@pytest.mark.skipif(shutil.which("node") is None, reason="node not available")
def test_mobile_js_suite_passes():
    result = subprocess.run(
        [
            "node", "--test",
            *[str(p) for p in sorted(MOBILE_TESTS.glob("*.test.mjs"))],
        ],
        capture_output=True,
        text=True,
        timeout=120,
        cwd=ROOT / "mobile",
    )
    assert result.returncode == 0, result.stdout + result.stderr
