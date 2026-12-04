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
            "node",
            "-e",
            HARNESS,
            str(TAROT_JS),
            "reading",
            "drawCards",
            "show_loader",
            "hide_loader",
            "renderPlaceholders",
            "questionHeading",
        ],
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert result.returncode == 0, result.stderr.strip()


ORACLE_JS = ROOT / "features" / "oracle" / "app" / "static" / "script.js"

ORACLE_HARNESS = """
const fs = require('fs');
const vm = require('vm');

const stubEl = () => ({
    textContent: '',
    value: 'teste',
    hidden: true,
    disabled: false,
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    appendChild() {},
    setAttribute() {},
    removeAttribute() {},
    focus() {},
});
globalThis.document = {
    getElementById: (id) => (
        id === 'oracle-data'
            ? { textContent: JSON.stringify({
                wheels: [[{ symbol: '☉', name: 'Sol', desc: 'Vitalidade.' }],
                         [{ symbol: '♈', name: 'Áries', desc: 'Começo.' }],
                         [{ symbol: '1', name: 'Um', desc: 'Começa.' }]],
                ui: { empty: 'vazio', spinning: 'gira', again: 'de novo',
                      reading: 'Com a situação “{question}”, {planet} fala {sign} — {planet_desc}, '
                          + 'e o modo de {sign} é {sign_desc} O número {number} '
                          + 'fecha a tiragem: {number_desc}' },
              }) }
            : stubEl()
    ),
};

vm.runInThisContext(fs.readFileSync(process.argv[1], 'utf8'));

const missing = process.argv.slice(2).filter(
    (name) => typeof globalThis[name] !== 'function',
);
if (missing.length) {
    console.error('missing definitions: ' + missing.join(', '));
    process.exit(1);
}
const reading = buildReading([
    { symbol: '☉', name: 'Sol', desc: 'Vitalidade.' },
    { symbol: '♈', name: 'Áries', desc: 'Começo.' },
    { symbol: '1', name: 'Um', desc: 'Começa.' },
]);
const expected = 'Com a situação “teste”, Sol fala Áries — vitalidade, '
    + 'e o modo de Áries é começo. O número um fecha a tiragem: Começa.';
if (reading !== expected) {
    console.error('reading mismatch:\\n  got      ' + JSON.stringify(reading)
        + '\\n  expected ' + JSON.stringify(expected));
    process.exit(1);
}
console.log('ok');
"""


@pytest.mark.skipif(shutil.which("node") is None, reason="node not available")
def test_oracle_page_script_builds_localized_reading():
    """Regression: the wheels moved to server-injected JSON; the script must
    still define every function the HTML wires up and compose the reading
    from the injected pack (same wording as the mobile app)."""
    result = subprocess.run(
        ["node", "-e", ORACLE_HARNESS, str(ORACLE_JS), "rollDice", "buildReading", "pick"],
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert result.returncode == 0, result.stderr.strip()
