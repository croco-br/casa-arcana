from pathlib import Path

from fastapi import FastAPI
from fastapi.templating import Jinja2Templates
from fastapi.responses import (
    HTMLResponse,
)
from fastapi.requests import Request
from features.static_url import FingerprintedStaticFiles, fingerprinted

from . import i18n

app = FastAPI()

FEATURE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = FEATURE_DIR / "app" / "static"
templates = Jinja2Templates(directory=FEATURE_DIR / "app" / "templates")
app.mount("/static", FingerprintedStaticFiles(directory=STATIC_DIR), name="static")


templates.env.globals["static_url"] = fingerprinted(STATIC_DIR, "oracle:static")


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    lang = i18n.normalize(request.cookies.get("lang"))
    s = i18n.strings(lang)
    wheel_data = i18n.wheels(lang)
    return templates.TemplateResponse(
        request,
        "index.html",
        {
            "current_page": "index",
            "lang": lang,
            "s": s,
            "wheels": wheel_data,
            "data": {
                "wheels": wheel_data,
                "ui": {
                    "empty": s["ui_empty"],
                    "spinning": s["ui_spinning"],
                    "again": s["ui_again"],
                    "reading": s["template.buildreading"],
                },
            },
        },
    )
