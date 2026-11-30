"""Content-addressed static asset URLs.

Every asset is served under its content hash (``js/index.<digest>.js``), so
the URL itself is the cache key: browsers may pin it for a year, and a new
build gets new URLs — no ``?v=`` query strings, no stale caches.

``fingerprinted()`` builds the template global that emits hashed URLs;
``FingerprintedStaticFiles`` serves them by ignoring the digest segment.
"""

from hashlib import blake2s
from pathlib import Path
import re

from fastapi.staticfiles import StaticFiles

# A 16-hex digest embedded in the final filename: "index.<digest>.js".
_DIGEST_SEGMENT = re.compile(r"\.([0-9a-f]{16})(?=\.[^./]+$)")


def fingerprinted(static_dir: Path, route_name: str):
    """Build a template global `static_url(request, path)` returning a
    content-hashed asset URL, e.g. ``/static/js/index.350a18e1.js``."""

    def static_url(request, path: str) -> str:
        digest = blake2s((static_dir / path).read_bytes(), digest_size=8).hexdigest()
        stem, dot, ext = path.rpartition(".")
        hashed = f"{stem}.{digest}{dot}{ext}" if dot else f"{path}.{digest}"
        return str(request.url_for(route_name, path=hashed))

    return static_url


class FingerprintedStaticFiles(StaticFiles):
    """StaticFiles that resolves ``name.<digest>.ext`` to ``name.ext``."""

    def lookup_path(self, path: str):
        return super().lookup_path(_DIGEST_SEGMENT.sub("", path))
