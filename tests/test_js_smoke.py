"""Smoke harness for non-module feature JS.

pytest can't see JavaScript, so this runs the page script in node with a
minimal DOM stub and asserts every function the page wires up is actually
defined in the file. Guards the class of bug where a refactor drops a
function the HTML onclick handlers still call.
"""

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
TAROT_JS = ROOT / "features" / "tarot" / "static" / "js" / "index.js"

HARNESS = """
const fs = require('fs');
const vm = require('vm');

const stubEl = () => ({
    textContent: '{}',
    value: 'one-card',
    innerHTML: '',
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    appendChild() {},
    setAttribute() {},
    querySelectorAll: () => [],
});
globalThis.document = {
    getElementById: () => stubEl(),
    createElement: () => stubEl(),
    querySelectorAll: () => [],
};

vm.runInThisContext(fs.readFileSync(process.argv[1], 'utf8'));

const missing = process.argv.slice(2).filter(
    (name) => typeof globalThis[name] !== 'function',
);
if (missing.length) {
    console.error('missing definitions: ' + missing.join(', '));
    process.exit(1);
}
"""


@pytest.mark.skipif(shutil.which("node") is None, reason="node not available")
def test_tarot_page_script_defines_every_wired_function():
    """Regression: reading() called show_loader() after the definition had
    been dropped in a refactor — the draw button failed silently."""
    result = subprocess.run(
        [
            "node", "-e", HARNESS, str(TAROT_JS),
            "reading", "drawCards", "show_loader", "hide_loader",
            "renderPlaceholders", "questionHeading",
        ],
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert result.returncode == 0, result.stderr.strip()
