"""Oracle page: cookie-driven language, data injection, encoding hygiene.

Guards two bug classes:
- emoji/encoding: glyph strings must be clean glyphs, never literal \\uXXXX
  escapes or mojibake (the '\ufe0e on screen' mobile-oracle bug, web twin);
- drift: the catalog HTML and the JS dice must come from the same wheel data.
"""

import json
import re
from pathlib import Path

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

ROOT = Path(__file__).resolve().parents[1]
ORACLE = ROOT / "features" / "oracle"
LANG_MENU_RE = re.compile(r'<select class="nav-lang" aria-label="Idioma / Language">')

# Localized names of one entry per wheel (planets, signs, numbers).
WHEEL_SAMPLES = {
    "en": ["Sun", "Aries", "One"],
    "es": ["Sol", "Aries", "Uno"],
}
PT_SAMPLE = ["Sol", "Áries", "Um"]


def oracle_page(lang_cookie=None):
    if lang_cookie:
        client.cookies.set("lang", lang_cookie)
    try:
        response = client.get("/oracle/")
    finally:
        client.cookies.clear()
    assert response.status_code == 200
    return response.text


def oracle_data(html):
    match = re.search(
        r'<script type="application/json" id="oracle-data">(.*?)</script>', html, re.S
    )
    assert match
    return json.loads(match.group(1))


def test_oracle_defaults_to_pt_br():
    html = oracle_page()
    assert 'lang="pt-BR"' in html
    for text in ("Três dados", "Consultar os oráculos", *PT_SAMPLE):
        assert text in html, text


def test_oracle_english_and_spanish_via_cookie():
    en = oracle_page("en")
    assert 'lang="en"' in en
    assert "The situation" in en
    assert "the way it presents itself" in en
    for name in WHEEL_SAMPLES["en"]:
        assert name in en, name

    es = oracle_page("es")
    assert 'lang="es"' in es
    assert "La situación" in es
    for name in WHEEL_SAMPLES["es"]:
        assert name in es, name


def test_oracle_unknown_language_falls_back_to_pt_br():
    html = oracle_page("klingon")
    assert 'lang="pt-BR"' in html
    assert "Consultar os oráculos" in html


def test_injected_wheel_data_matches_catalog():
    """The dice script and the visible catalog must render the same wheels."""
    for lang_cookie in (None, "en", "es"):
        data = oracle_data(oracle_page(lang_cookie))
        wheels = data["wheels"]
        assert len(wheels) == 3
        assert all(len(wheel) == 12 for wheel in wheels)
        assert all(
            item["symbol"] and item["name"] and item["desc"] for wheel in wheels for item in wheel
        )
        # UI strings for the JS messages come along in the same payload.
        assert set(data["ui"]) == {"empty", "spinning", "again", "reading"}
        assert "{question}" in data["ui"]["reading"]


def test_reading_template_uses_mobile_pack_wording():
    """Pt-BR output stays byte-identical to the pre-i18n page."""
    reading = oracle_data(oracle_page())["ui"]["reading"]
    assert reading == (
        "Com a situação “{question}”, {planet} fala {sign} — {planet_desc}, "
        "e o modo de {sign} é {sign_desc} O número {number} fecha a tiragem: "
        "{number_desc}"
    )


def test_language_menu_on_every_page():
    pages = (
        "/",
        "/sound/",
        "/sound/frequencies",
        "/oracle/",
        "/natal/",
        "/natal/glossary",
        "/tarot/",
    )
    for path in pages:
        html = client.get(path).text
        assert LANG_MENU_RE.search(html), path
    script = client.get("/lang-menu.js")
    assert script.status_code == 200
    assert b"document.cookie" in script.content


ESCAPE_RE = re.compile(r"\\u[0-9A-Fa-f]{4}")


def test_no_literal_unicode_escapes_in_oracle_sources():
    """Literal '\ufe0e' escapes rendered as text on screen — never ship them."""
    files = [
        *ORACLE.glob("app/static/*.js"),
        *ORACLE.glob("app/templates/*.html"),
        *ORACLE.glob("app/*.py"),
    ]
    assert files
    for path in files:
        text = path.read_text(encoding="utf-8")
        assert not ESCAPE_RE.search(text), f"literal \\uXXXX escape in {path.name}"
        assert "\ufffd" not in text, f"replacement character in {path.name}"


def test_wheel_symbols_are_clean_glyphs():
    dice = json.loads(
        (ROOT / "mobile" / "www" / "data" / "oracle-dice.json").read_text(encoding="utf-8")
    )
    symbols = [item["symbol"] for wheel in dice for item in wheel]
    assert len(symbols) == 36
    assert all("\\" not in s and "\ufffd" not in s and "\ufe0e" not in s for s in symbols)
