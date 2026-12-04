"""Runs the mobile lint gates (mobile/scripts/lint.mjs) from pytest.

Guards against the classes of regression that already shipped once: literal
\\uXXXX escapes reaching user-visible text, view modules missing the render
export the router calls, i18n/content ids referenced by views but missing
from their tables, and tabbar routes without a router entry.
"""

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
MOBILE = ROOT / "mobile"


@pytest.mark.skipif(shutil.which("node") is None, reason="node not available")
def test_mobile_lint_passes():
    result = subprocess.run(
        ["node", "scripts/lint.mjs"],
        capture_output=True,
        text=True,
        timeout=120,
        cwd=MOBILE,
    )
    assert result.returncode == 0, result.stdout + result.stderr
