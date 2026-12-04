from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from features.static_url import FingerprintedStaticFiles, fingerprinted
from features.tarot.engine import generate_reading, readings
from features.sound.app.main import app as sound_app
from features.oracle.app.main import app as oracle_app
from features.natal.app.main import app as natal_app

ROOT = Path(__file__).resolve().parent
app = FastAPI(title="Casa Arcana", description="Um espaço para explorar símbolos, céu e som.")
templates = Jinja2Templates(directory=ROOT / "templates")
tarot_templates = Jinja2Templates(directory=ROOT / "features" / "tarot" / "templates")
tarot_templates.env.globals["static_url"] = fingerprinted(
    ROOT / "features" / "tarot" / "static", "tarot-static"
)

app.mount(
    "/tarot/static",
    FingerprintedStaticFiles(directory=ROOT / "features" / "tarot" / "static"),
    name="tarot-static",
)


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(request, "index.html")


@app.get("/site.css", include_in_schema=False)
async def site_stylesheet():
    return FileResponse(
        ROOT / "site.css",
        media_type="text/css",
        headers={"Cache-Control": "public, max-age=300"},
    )


@app.get("/tokens.css", include_in_schema=False)
async def design_tokens():
    return FileResponse(
        ROOT / "tokens.css",
        media_type="text/css",
        headers={"Cache-Control": "public, max-age=300"},
    )


@app.get("/lang-menu.js", include_in_schema=False)
async def lang_menu_script():
    return FileResponse(
        ROOT / "lang-menu.js",
        media_type="text/javascript",
        headers={"Cache-Control": "public, max-age=300"},
    )


@app.middleware("http")
async def cache_policy(request: Request, call_next):
    response = await call_next(request)
    if 200 <= response.status_code < 300 and "/static/" in request.url.path:
        # Content-hashed asset URLs (index.<digest>.js) never change content;
        # they are immutable for a year. 404s and dynamic routes stay unpinned.
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif "text/html" in response.headers.get("content-type", ""):
        # HTML references the hashed asset URLs. A heuristically cached HTML
        # keeps old asset URLs alive after they stop existing (the tarot
        # "show_loader is not defined" bug). HTML must always revalidate.
        response.headers["Cache-Control"] = "no-cache"
    return response


@app.post("/tarot/reading", response_class=JSONResponse)
async def tarot_reading(request: Request):
    try:
        payload = await request.json()
    except ValueError as exc:
        raise HTTPException(
            status_code=422, detail="Corpo da requisição não é JSON válido"
        ) from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=422, detail="Corpo da requisição deve ser um objeto JSON")
    reading_type = payload.get("reading_type")
    try:
        result = generate_reading(reading_type)
    except (KeyError, TypeError) as exc:
        raise HTTPException(status_code=422, detail="Tipo de leitura desconhecido") from exc
    for _, card in result["questions_and_cards"]:
        image_path = card.get("image_link", "")
        if image_path.startswith("/static/"):
            card["image_link"] = f"/tarot{image_path}"
    return JSONResponse(content=result)


@app.get("/tarot/", response_class=HTMLResponse)
async def tarot_page(request: Request):
    reading_questions = {
        key: value["questions"] for key, value in readings.get("reading_list", {}).items()
    }
    return tarot_templates.TemplateResponse(
        request,
        "index.html",
        {"static_prefix": "/tarot/static", "reading_questions": reading_questions},
    )


app.mount("/sound", sound_app, name="sound")
app.mount("/oracle", oracle_app, name="oracle")
app.mount("/natal", natal_app, name="natal")
