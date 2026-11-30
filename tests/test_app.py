import re
from hashlib import blake2s
from html import unescape
from pathlib import Path

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_home_links_all_practices():
    response = client.get("/")
    assert response.status_code == 200
    for path in ("/sound/", "/oracle/", "/natal/", "/tarot/"):
        assert path in response.text
    assert client.get("/site.css").status_code == 200
NAV_RE = re.compile(
    r'<nav class="unified-nav" aria-label="Navegação principal">(.*?)</nav>', re.S
)


def test_primary_navigation_is_consistent_across_features():
    expected = [
        "Casa Arcana", "Oráculo", "Mapa astral", "Tarot", "Chakras", "Frequências", "Glossário",
    ]
    pages = (
        "/", "/sound/", "/sound/frequencies", "/oracle/", "/natal/", "/natal/glossary", "/tarot/",
    )
    for path in pages:
        response = client.get(path)
        assert response.status_code == 200, path
        nav = NAV_RE.search(response.text)
        assert nav is not None, path
        for label in expected:
            assert label in nav.group(1), (path, label)
    assert "Frequências" in client.get("/sound/").text
    assert "Glossário" in client.get("/natal/").text
    assert "Fraunces" not in client.get("/sound/").text
    assert "Source Serif" not in client.get("/natal/").text


def test_shared_styles_define_consistent_controls():
    css = client.get("/site.css").text
    assert ".btn-primary, .btn-ghost, .btn-generate" in css
    assert "font-family: var(--font-body)" in css
    assert "min-height: 44px" in css


def test_home_has_four_short_module_cards():
    cards = re.findall(
        r'<a class="practice [^"]+".*?<h2>(.*?)</h2><p>(.*?)</p>',
        client.get("/").text, re.S,
    )
    assert len(cards) == 4
    assert [unescape(title) for title, _ in cards] == [
        "Sons & frequências",
        "Oráculo astrológico",
        "Mapa natal",
        "Tarot",
    ]
    assert all(len(description.split()) <= 10 for _, description in cards)


def test_sound_tools_are_integrated_into_main_navigation():
    for path, current in (("/sound/", "Chakras"), ("/sound/frequencies", "Frequências")):
        response = client.get(path)
        nav = NAV_RE.search(response.text)
        assert nav is not None
        assert re.search(rf'<a href="[^"]+" aria-current="page">{current}</a>', nav.group(1))
        assert 'aria-label="Ferramentas de som"' not in response.text


def test_feature_pages_and_scoped_assets_render():
    for path in (
        "/sound/", "/sound/frequencies", "/oracle/", "/natal/", "/natal/glossary", "/tarot/",
    ):
        response = client.get(path)
        assert response.status_code == 200, path

    assert client.get("/sound/static/css/app.css").status_code == 200
    assert client.get("/oracle/static/styles.css").status_code == 200
    assert client.get("/natal/static/js/index.js").status_code == 200
    assert client.get("/tarot/static/img/card-back.png").status_code == 200
    assert "/site.css" in client.get("/sound/").text
    assert "/site.css" in client.get("/oracle/").text
    assert "/site.css" in client.get("/natal/").text
    assert "/site.css" in client.get("/tarot/").text
    assert "bulma.min.css" not in client.get("/tarot/").text


def test_feature_api_routes_are_scoped():
    assert client.get("/natal/api/glossary").status_code == 200
    response = client.post("/tarot/reading", json={"reading_type": "one-card"})
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["questions_and_cards"]) == 1
    assert payload["questions_and_cards"][0][1]["image_link"].startswith("/tarot/static/")


def test_unknown_tarot_spread_returns_validation_error():
    response = client.post("/tarot/reading", json={"reading_type": "unknown"})
    assert response.status_code == 422


def test_renamed_chakra_note_resolves_to_audio():
    """Regression: crown chakra was misspelled 'Sarashara', breaking the audio lookup."""
    from features.sound.app.engine import generate_audio
    assert generate_audio("Sahasrara") is not None
    assert client.get("/sound/").text.count("Sarashara") == 0


def test_feature_static_assets_are_content_hashed():
    """Static subresources must be content-hashed URLs (name.<digest>.ext) so
    browsers can pin them forever and never serve stale JS/CSS."""
    for path in ("/oracle/", "/sound/", "/sound/frequencies", "/natal/", "/tarot/"):
        html = client.get(path).text
        attrs = re.findall(
            r'(?:src|href)="([^"]*/(?:oracle|sound|tarot|natal)/static/[^"]+)"', html,
        )
        assert attrs, path
        for url in attrs:
            assert re.search(r"\.[0-9a-f]{16}\.[a-z]+$", url), (path, url)
            assert client.get(url).status_code == 200, url


def test_geocoder_outage_reports_portuguese_error(monkeypatch):
    """User-visible 503 must be pt-BR, never the raw English exception text."""
    from geopy.exc import GeocoderServiceError
    from features.natal.app import geocoder

    def boom(self, query):
        raise GeocoderServiceError("network down")

    monkeypatch.setattr(geocoder.Nominatim, "geocode", boom)
    response = client.post("/natal/calculate", json={
        "date": "1990-05-12", "time": "14:30",
        "city": "Xyzzyville Nowhere", "name": None, "method": "traditional",
    })
    assert response.status_code == 503
    message = response.json()["error"]
    assert "Serviço de localização" in message
    assert "Location service" not in message


def test_tarot_reading_rejects_invalid_json_body():
    """Regression: malformed JSON used to surface as an unhandled 500."""
    response = client.post(
        "/tarot/reading", content=b"{not json",
        headers={"content-type": "application/json"},
    )
    assert response.status_code == 422


def test_tarot_reading_rejects_non_object_json_body():
    """Regression: a JSON array body used to crash payload.get() with a 500."""
    response = client.post("/tarot/reading", json=[1, 2, 3])
    assert response.status_code == 422


def test_tarot_reading_rejects_empty_body():
    """Regression: an empty body used to surface as an unhandled 500."""
    response = client.post("/tarot/reading")
    assert response.status_code == 422


def test_unknown_natal_method_is_validated_before_geocoding(monkeypatch):
    """Regression: unknown method used to hit the network geocoder first,
    surfacing a 503 outage instead of the 422 validation error."""
    from geopy.exc import GeocoderServiceError
    from features.natal.app import geocoder

    def boom(self, query):
        raise GeocoderServiceError("network down")

    monkeypatch.setattr(geocoder.Nominatim, "geocode", boom)
    response = client.post("/natal/calculate", json={
        "date": "1990-05-12", "time": "14:30",
        "city": "Recife, Pernambuco, Brasil", "name": None, "method": "bogus",
    })
    assert response.status_code == 422


def test_tokens_css_is_registered_exactly_once():
    """Regression: /tokens.css was declared twice; the duplicate was dead code."""
    paths = [getattr(route, "path", None) for route in app.routes]
    assert paths.count("/tokens.css") == 1


def test_cache_policy_pins_only_hashed_static_assets():
    """Hashed asset URLs (name.<digest>.ext) are immutable for a year; 404s
    and dynamic routes must never be pinned."""
    js_path = Path(__file__).resolve().parents[1] / "features/tarot/static/js/index.js"
    digest = blake2s(js_path.read_bytes(), digest_size=8).hexdigest()
    js = client.get(f"/tarot/static/js/index.{digest}.js")
    assert js.status_code == 200
    assert "immutable" in js.headers["cache-control"]

    missing = client.get("/tarot/static/nope.0123456789abcdef.js")
    assert missing.status_code == 404
    assert "cache-control" not in missing.headers

    dynamic = client.get("/natal/api/glossary")
    assert dynamic.status_code == 200
    assert "immutable" not in dynamic.headers.get("cache-control", "")


def test_html_pages_must_not_be_heuristically_cached():
    """Regression: users kept the tarot 'show_loader is not defined' error
    after the JS was fixed, because stale HTML kept referencing the old
    content hash and the old hash was immutable-cached for a year."""
    for path in ("/", "/tarot/", "/sound/", "/oracle/", "/natal/"):
        response = client.get(path)
        assert response.status_code == 200
        assert response.headers["cache-control"] == "no-cache", path
    # The hashed static assets themselves stay immutable.
    js_path = Path(__file__).resolve().parents[1] / "features/tarot/static/js/index.js"
    digest = blake2s(js_path.read_bytes(), digest_size=8).hexdigest()
    js = client.get(f"/tarot/static/js/index.{digest}.js")
    assert "immutable" in js.headers["cache-control"]


def test_sound_audio_serves_precompressed_gzip():
    """Regression: a note used to ship as a 2.9 MB raw WAV; gzip-capable
    clients must get the precompressed ~40 KB body with the right header."""
    response = client.get("/sound/audio/Liberating", headers={"Accept-Encoding": "gzip"})
    assert response.status_code == 200
    assert response.headers["content-encoding"] == "gzip"
    # httpx transparently decompresses; the body must be a valid WAV.
    assert response.content[:4] == b"RIFF"


def test_sound_audio_without_gzip_support_gets_raw_wav():
    response = client.get("/sound/audio/Liberating", headers={"Accept-Encoding": "identity"})
    assert response.status_code == 200
    assert "content-encoding" not in response.headers
    assert response.content[:4] == b"RIFF"


def test_sound_audio_gzip_unknown_note_is_404():
    response = client.get("/sound/audio/nope", headers={"Accept-Encoding": "gzip"})
    assert response.status_code == 404


def test_generate_audio_gzip_is_cached_and_compact():
    """30 s of sine compresses to ~1-2 % of raw; the gzip must be cached like
    the raw bytes so the precompression cost is paid once per note."""
    from features.sound.app.engine import generate_audio, generate_audio_gzip

    raw = generate_audio("Liberating").getvalue()
    first = generate_audio_gzip("Liberating")
    second = generate_audio_gzip("Liberating")
    assert first == second
    assert len(first) < len(raw) * 0.05
    import gzip as gzip_mod

    assert gzip_mod.decompress(first) == raw


def test_generate_audio_gzip_unknown_note_is_none():
    from features.sound.app.engine import generate_audio_gzip

    assert generate_audio_gzip("not-a-note") is None
