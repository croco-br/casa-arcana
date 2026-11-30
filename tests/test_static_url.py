"""Content-hashed static URLs: digest embedded in the filename, digest
segment stripped on serve, URL tracks content changes."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from features.static_url import FingerprintedStaticFiles, fingerprinted


class _Request:
    def url_for(self, route, path):
        return f"/static/{path}"


def test_hashed_url_embeds_digest_and_tracks_content_changes(tmp_path):
    asset = tmp_path / "a.js"
    asset.write_bytes(b"v1")
    static_url = fingerprinted(tmp_path, "assets")

    first = static_url(_Request(), "a.js")
    digest = first.split(".")[1]
    assert first == f"/static/a.{digest}.js"
    assert len(digest) == 16 and int(digest, 16) >= 0

    asset.write_bytes(b"v2")
    assert static_url(_Request(), "a.js") != first


def test_missing_asset_fails_loudly(tmp_path):
    static_url = fingerprinted(tmp_path, "assets")
    with pytest.raises(FileNotFoundError):
        static_url(_Request(), "ghost.js")


def test_serving_strips_the_digest_segment(tmp_path):
    """index.<digest>.js must resolve to index.js; plain names still work."""
    (tmp_path / "js").mkdir()
    (tmp_path / "js" / "index.js").write_bytes(b"console.log(1)")
    web = FastAPI()
    web.mount("/static", FingerprintedStaticFiles(directory=tmp_path), name="static")
    client = TestClient(web)

    hashed = fingerprinted(tmp_path, "static")(_Request(), "js/index.js")
    digest = hashed.split(".")[1]
    response = client.get(hashed)
    assert response.status_code == 200
    assert response.text == "console.log(1)"

    # A wrong digest for an existing file still serves the same file — the
    # digest is an address, not a validator; the content lives in the file.
    assert client.get(hashed.replace(digest, "0" * 16)).status_code == 200

    # Unknown file (with or without digest) is a 404.
    assert client.get("/static/js/nope.js").status_code == 404
    assert client.get("/static/js/nope.0123456789abcdef.js").status_code == 404
