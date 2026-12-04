"""Translations for the oracle page.

Wheel data (symbols, names, sentences) and the reading template come from
the mobile content packs — single source of truth already verified on
device. Strings unique to the web page (lede, catalog intro, colophon…)
live in PAGE below.
"""

import json
from functools import lru_cache
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
PACK_DIR = REPO / "mobile" / "www" / "data" / "content"
DICE_FILE = REPO / "mobile" / "www" / "data" / "oracle-dice.json"

PACK_FILES = {"pt-BR": "manifest.json", "en": "en.json", "es": "es.json"}
LANGS = tuple(PACK_FILES)
DEFAULT_LANG = "pt-BR"

PAGE = {
    "pt-BR": {
        "title": "Oráculo Astrológico",
        "masthead": 'Três dados<span class="sep">·</span>Doze rodas'
        '<span class="sep">·</span>Uma resposta',
        "lede": (
            "Desde a Antiguidade, quem tinha uma dúvida que não cabia em conselho de amigo "
            "recorria às rodas do céu: uma para os planetas, uma para os signos, uma para os "
            "números. Este oráculo conserva o rito. Escreva o que lhe pesa, gire as rodas e leia "
            "a tiragem como se lê um almanaque — devagar, com atenção ao que se repete."
        ),
        "wheel_planet": "Planetas",
        "wheel_sign": "Signos",
        "wheel_number": "Números",
        "dice_desc_planet": "a força que atravessa a questão",
        "dice_desc_sign": "o modo como ela se apresenta",
        "dice_desc_number": "a medida final da resposta",
        "placeholder": "Ex.: aceito a proposta de emprego?",
        "hint": "Uma frase basta. O oráculo lê a pergunta, não a gramática.",
        "consult": "Consultar os oráculos",
        "consult_section": "A consulta",
        "situation": "A situação",
        "reading_intro": "A leitura",
        "three_dice": "Os três dados",
        "catalog_intro": (
            "Cada roda tem doze entradas. Conheça-as antes de consultar — a leitura fica mais "
            "fina quando se sabe quem fala."
        ),
        "colophon": (
            "✳ Oráculo Astrológico — tiragem por três rodas de doze entradas: planetas, signos, "
            "números. Cada consulta sorteia uma entrada de cada roda e compõe a leitura. Servido "
            "por FastAPI; publicado em https://astro-oracle.onrender.com. O repositório é de "
            "domínio público, sob a licença UNLICENSE — gire as rodas, altere as senteças, faça "
            "seu almanaque."
        ),
        "ui_empty": "Escreva a situação antes de consultar os oráculos.",
        "ui_spinning": "Os oráculos giram…",
        "ui_again": "Consulte de novo quantas vezes quiser.",
    },
    "en": {
        "title": "Astrological Oracle",
        "masthead": 'Three dice<span class="sep">·</span>Twelve wheels'
        '<span class="sep">·</span>One answer',
        "lede": (
            "Since Antiquity, whoever had a doubt too heavy for a friend's advice turned to the "
            "wheels of the sky: one for the planets, one for the signs, one for the numbers. "
            "This oracle keeps the rite. Write what weighs on you, spin the wheels and read the "
            "spread as you read an almanac — slowly, paying attention to what repeats."
        ),
        "wheel_planet": "Planets",
        "wheel_sign": "Signs",
        "wheel_number": "Numbers",
        "dice_desc_planet": "the force that runs through the question",
        "dice_desc_sign": "the way it presents itself",
        "dice_desc_number": "the final measure of the answer",
        "placeholder": "e.g. should I take the job offer?",
        "hint": "One sentence is enough. The oracle reads the question, not the grammar.",
        "consult": "Consult the oracles",
        "consult_section": "The consultation",
        "situation": "The situation",
        "reading_intro": "The reading",
        "three_dice": "The three dice",
        "catalog_intro": (
            "Each wheel has twelve entries. Meet them before consulting — the reading gets "
            "finer when you know who speaks."
        ),
        "colophon": (
            "✳ Astrological Oracle — a spread of three twelve-entry wheels: planets, signs, "
            "numbers. Each draw picks one entry from each wheel and composes the reading. "
            "Served by FastAPI; published at https://astro-oracle.onrender.com. The repository "
            "is public domain, under the UNLICENSE — spin the wheels, change the sentences, "
            "make your almanac."
        ),
        "ui_empty": "Write the situation before consulting the oracles.",
        "ui_spinning": "The oracles are spinning…",
        "ui_again": "Consult again as many times as you like.",
    },
    "es": {
        "title": "Oráculo Astrológico",
        "masthead": 'Tres datos<span class="sep">·</span>Doce ruedas'
        '<span class="sep">·</span>Una respuesta',
        "lede": (
            "Desde la Antigüedad, quien tenía una duda que no cabía en consejo de amigo "
            "recurría a las ruedas del cielo: una para los planetas, una para los signos, una "
            "para los números. Este oráculo conserva el rito. Escribe lo que le pesa, gira las "
            "ruedas y lee la tirada como se lee un almanaque — despacio, con atención a lo que "
            "se repite."
        ),
        "wheel_planet": "Planetas",
        "wheel_sign": "Signos",
        "wheel_number": "Números",
        "dice_desc_planet": "la fuerza que atraviesa la cuestión",
        "dice_desc_sign": "el modo como se presenta",
        "dice_desc_number": "la medida final de la respuesta",
        "placeholder": "Ej.: ¿acepto la oferta de trabajo?",
        "hint": "Una frase basta. El oráculo lee la pregunta, no la gramática.",
        "consult": "Consultar los oráculos",
        "consult_section": "La consulta",
        "situation": "La situación",
        "reading_intro": "La lectura",
        "three_dice": "Los tres dados",
        "catalog_intro": (
            "Cada rueda tiene doce entradas. Conócelas antes de consultar — la lectura queda "
            "más fina cuando se sabe quién habla."
        ),
        "colophon": (
            "✳ Oráculo Astrológico — tirada por tres ruedas de doce entradas: planetas, "
            "signos, números. Cada consulta sortea una entrada de cada rueda y compone la "
            "lectura. Servido por FastAPI; publicado en https://astro-oracle.onrender.com. El "
            "repositorio es de dominio público, bajo la licencia UNLICENSE — gira las ruedas, "
            "cambia las sentencias, haz tu almanaque."
        ),
        "ui_empty": "Escribe la situación antes de consultar los oráculos.",
        "ui_spinning": "Los oráculos giran…",
        "ui_again": "Consulta otra vez cuantas veces quieras.",
    },
}

# Keys pulled verbatim from the mobile packs (canonical pt-BR surface).
PACK_KEYS = ("template.buildreading",)


def normalize(lang: str | None) -> str:
    return lang if lang in PACK_FILES else DEFAULT_LANG


@lru_cache(maxsize=len(PACK_FILES))
def _pack(lang: str) -> dict:
    return json.loads((PACK_DIR / PACK_FILES[lang]).read_text(encoding="utf-8"))


def strings(lang: str | None) -> dict:
    lang = normalize(lang)
    pack = _pack(lang)
    s = dict(PAGE[lang])
    for key in PACK_KEYS:
        s[key] = pack[key]
    return s


def wheels(lang: str | None) -> list[list[dict]]:
    """Localized wheels: [planets, zodiac, numbers] with clean glyphs."""
    lang = normalize(lang)
    pack = _pack(lang)
    dice = json.loads(DICE_FILE.read_text(encoding="utf-8"))
    return [
        [
            {
                "symbol": item["symbol"],
                "name": pack.get(f"oracle.{w}.{item['name']}", item["name"]),
                "desc": pack.get(f"oracle.{w}.{item['name']}.desc", item["desc"]),
            }
            for item in wheel
        ]
        for w, wheel in enumerate(dice)
    ]
