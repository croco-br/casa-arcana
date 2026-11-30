"""Natal feature: schema, correspondences, enrichment, geocoder, engine,
interpretation composer, glossary completeness.

Pure-logic tests build synthetic Charts; integration tests use the offline
DEMO_LOCATIONS path so no network is touched.
"""

from types import SimpleNamespace

import pytest
from geopy.exc import GeocoderServiceError

from features.natal.app import geocoder as geocoder_mod
from features.natal.app import interpretation as interp
from features.natal.app.agathadaimon import enrich_agathadaimon
from features.natal.app.angels import _angel_bin, enrich_angels
from features.natal.app.engine import calculate_chart
from features.natal.app.geocoder import resolve_location
from features.natal.app.glossary import (
    ASPECTS,
    COMBINATIONS,
    SIGNS as GLOSSARY_SIGNS,
    PLANETS,
    as_dict,
)
from features.natal.app.hermetic import _hermetic_title, enrich_hermetic
from features.natal.app.schema import Birth, CANONICAL_POINTS, Chart, PointData
from features.natal.app.sephiroth import decan_index, sephirah_by_decan, sephirah_traditional

SIGNS = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"]
DEMO_CITY = "Ulm, Alemanha"  # offline via DEMO_LOCATIONS


def make_point(name, sign, position):
    return PointData(
        name=name,
        lon=SIGNS.index(sign) * 30 + position,
        sign=sign,
        position=position,
        decan=min(position // 10, 2) + 1,
        quality="Cardinal",
        element="Fire",
        house=None,
        retrograde=False,
        sephirah_decan="Chockmah",
        sephirah_traditional="Tiferet",
    )


def make_chart(sun=("Ari", 0), moon=("Can", 15), asc=("Lib", 10), time="12:00"):
    fixed = {"sun": sun, "moon": moon, "asc": asc}
    points = {
        name: make_point(name, *fixed.get(name, (SIGNS[i], 0)))
        for i, name in enumerate(CANONICAL_POINTS)
    }
    return Chart(
        birth=Birth(date="1990-01-01", time=time, city="U", lat=0.0, lon=0.0, tz="UTC"),
        points=points,
    )


# ---------------------------------------------------------------- sephiroth

def test_decan_bins_are_half_open():
    """Regression: old (0 < pos <= 10)-style bounds dropped position 0 and
    double-classified 10/20."""
    assert decan_index(0) == 0
    assert decan_index(9.9) == 0
    assert decan_index(10) == 1
    assert decan_index(19.9) == 1
    assert decan_index(20) == 2
    assert decan_index(29.9) == 2
    assert decan_index(30) == 2  # clamped, never IndexError


def test_decan_scheme_covers_every_quality_and_bin():
    for quality in ("Cardinal", "Fixed", "Mutable"):
        for bin_idx in range(3):
            assert sephirah_by_decan(quality, bin_idx * 10) != "Unknown"


def test_unknown_quality_falls_back():
    assert sephirah_by_decan("Whatever", 5) == "Unknown"
    assert sephirah_traditional("not-a-point") == "Unknown"


def test_traditional_scheme_covers_every_canonical_point():
    for point in CANONICAL_POINTS:
        assert sephirah_traditional(point) != "Unknown", point


# ----------------------------------------------------------------- hermetic

def test_hermetic_title_only_in_edge_degrees():
    assert _hermetic_title("Leo", 0) is not None
    assert _hermetic_title("Leo", 5) is not None
    assert _hermetic_title("Leo", 5.01) is None
    assert _hermetic_title("Leo", 24.99) is None
    assert _hermetic_title("Leo", 25) is not None
    assert _hermetic_title("Leo", 30) is not None


def test_hermetic_tables_cover_all_twelve_signs():
    for sign in SIGNS:
        assert _hermetic_title(sign, 0) is not None, sign
        assert _hermetic_title(sign, 29) is not None, sign


def test_hermetic_enrich_returns_new_chart_without_mutating_input():
    chart = make_chart(moon=("Leo", 2))
    enriched = enrich_hermetic(chart)
    assert enriched is not chart
    assert chart.points["moon"].hermetic_title is None
    assert enriched.points["moon"].hermetic_title is not None


# ------------------------------------------------------------------- angels

def _angel_for(chart, name):
    return chart.points[name].angel


def test_angel_bins_are_half_open():
    """Regression guard: pos=5 must land in bin 1, never bin 0."""
    assert _angel_bin(0) == 0
    assert _angel_bin(4.99) == 0
    assert _angel_bin(5) == 1
    assert _angel_bin(9.99) == 1
    assert _angel_bin(25) == 5
    assert _angel_bin(29.99) == 5
    assert _angel_bin(30) == 5


def test_angel_enrichment_covers_every_sign_and_bin():
    """Every (sign, 5°-bin) slot used by real charts must resolve to a named
    angel — a missing key silently renders an empty angel field."""
    for sign in SIGNS:
        for position in (0, 7, 12, 17, 22, 27):
            chart = enrich_angels(make_chart(sun=(sign, position)))
            assert _angel_for(chart, "sun") is not None, (sign, position)


def test_angel_enrich_does_not_mutate_input():
    chart = make_chart()
    enriched = enrich_angels(chart)
    assert all(p.angel is None for p in chart.points.values())
    assert all(p.angel is not None for p in enriched.points.values())


# ------------------------------------------------------------- agathadaimon

def test_daimon_name_from_sun_moon_asc_degrees():
    daimon = enrich_agathadaimon(make_chart(sun=("Ari", 3), moon=("Tau", 7), asc=("Gem", 1)))
    assert daimon["name"] == "Daleth-Ayin-Tsadi-El"
    assert daimon["hebrew_letter"] != daimon["name"]  # Hebrew script, not latin
    assert daimon["meaning"]
    assert [letter["point"] for letter in daimon["letters"]] == ["Sol", "Lua", "Ascendente"]


@pytest.mark.parametrize(
    "time,suffix", [("05:59", "Iah"), ("06:00", "El"), ("18:59", "El"), ("19:00", "Iah")]
)
def test_daimon_day_night_suffix_boundaries(time, suffix):
    assert enrich_agathadaimon(make_chart(time=time))["suffix"] == suffix


# ----------------------------------------------------------------- geocoder

def test_demo_locations_resolve_offline():
    lat, lon, tz = resolve_location("Londres, Inglaterra")
    assert tz == "Europe/London"
    assert -90 <= lat <= 90 and -180 <= lon <= 180


def test_unknown_city_raises_lookup_error(monkeypatch):
    class FakeNominatim:
        def __init__(self, user_agent):
            pass

        def geocode(self, city):
            return None

    monkeypatch.setattr(geocoder_mod, "Nominatim", FakeNominatim)
    with pytest.raises(LookupError, match="localizar"):
        resolve_location("Nowhere, Narnia")


def test_geocoder_outage_wraps_in_connection_error_pt_br(monkeypatch):
    class FakeNominatim:
        def __init__(self, user_agent):
            pass

        def geocode(self, city):
            raise GeocoderServiceError("boom")

    monkeypatch.setattr(geocoder_mod, "Nominatim", FakeNominatim)
    with pytest.raises(ConnectionError, match="indispon"):
        resolve_location("São Paulo, Brasil")


def test_missing_timezone_raises_lookup_error(monkeypatch):
    class FakeNominatim:
        def __init__(self, user_agent):
            pass

        def geocode(self, city):
            return SimpleNamespace(latitude=1.0, longitude=2.0)

    monkeypatch.setattr(geocoder_mod, "Nominatim", FakeNominatim)
    monkeypatch.setattr(geocoder_mod, "_tf", SimpleNamespace(timezone_at=lambda **kw: None))
    with pytest.raises(LookupError, match="fuso"):
        resolve_location("X, Y")


# ---------------------------------------------------------- engine (calc)

def test_engine_validates_input_before_geocoding():
    with pytest.raises(ValueError, match="Unknown method"):
        calculate_chart("1990-01-01", "12:00", DEMO_CITY, method="tarot")
    with pytest.raises(ValueError, match="Birth time is required"):
        calculate_chart("1990-01-01", "  ", DEMO_CITY)
    with pytest.raises(ValueError):
        calculate_chart("not-a-date", "12:00", DEMO_CITY)
    with pytest.raises(ValueError):
        calculate_chart("1990-01-01", "25:00", DEMO_CITY)


def test_traditional_chart_is_complete_and_location_resolved():
    result = calculate_chart("1990-01-01", "12:00", DEMO_CITY)
    chart = result["chart"]
    assert sorted(chart["points"]) == sorted(CANONICAL_POINTS)
    assert chart["birth"]["tz"] == "Europe/Berlin"
    assert chart["birth"]["lat"] == pytest.approx(48.4011)
    for point in chart["points"].values():
        assert 0 <= point["lon"] < 360
        assert point["sign"]
        assert point["decan"] in (1, 2, 3)
    points_by_key = {p["key"]: p for p in result["interpretation"]["points"]}
    assert points_by_key["sun"]["title"]


@pytest.mark.parametrize("method", ["hermetic", "angels", "sephiroth", "agathadaimon"])
def test_each_method_adds_its_layer(method):
    result = calculate_chart("1990-01-01", "12:00", DEMO_CITY, method=method)
    interp_by_key = {p["key"]: p for p in result["interpretation"]["points"]}
    assert interp_by_key["sun"]["title"]
    if method != "agathadaimon":  # its layer lives in the daimon section, not per-point
        assert all(p["method_text"] for p in result["interpretation"]["points"])
    assert result["interpretation"]["method"] == method
    if method == "agathadaimon":
        assert result["daimon"]["name"]
        assert result["interpretation"]["agathadaimon"]["name"] == result["daimon"]["name"]


# -------------------------------------------------------- interpretation

def test_circular_separation_wraps_across_zero():
    assert interp._circular_separation(350, 10) == 20
    assert interp._circular_separation(10, 350) == 20
    assert interp._circular_separation(0, 180) == 180


def test_aspect_detection_matches_orbs_and_ignores_noise():
    found = {
        (a["a"], a["b"]): a
        for a in interp._compute_aspects(
            {"sun": {"lon": 0}, "moon": {"lon": 121}, "mars": {"lon": 50}, "jupiter": {"lon": 355}}
        )
    }
    assert found[("sun", "moon")]["aspect"] == "trine"
    assert found[("sun", "moon")]["orb"] == pytest.approx(1.0)
    assert found[("sun", "jupiter")]["aspect"] == "conjunction"  # wrap-around 5°
    assert ("sun", "mars") not in found  # 50°: no aspect within any orb
    assert found[("sun", "moon")]["description"]


def test_house_labels_become_numbers():
    assert interp._house_number("first_house") == "1"
    assert interp._house_number("tenth_house") == "10"
    assert interp._house_number(None) == ""
    assert interp._house_number("None") == ""
    assert interp._house_number("junk") == "junk"


# ------------------------------------------------------ glossary integrity

def test_combinations_cover_every_planet_and_sign():
    """The composer reads COMBINATIONS[planet][sign]; any missing pair would
    render an empty paragraph in the interpretation."""
    assert set(COMBINATIONS) == set(PLANETS)
    for planet, per_sign in COMBINATIONS.items():
        assert set(per_sign) == set(GLOSSARY_SIGNS), planet
        for sign, text in per_sign.items():
            assert text.strip(), (planet, sign)


def test_signs_and_aspects_have_the_fields_the_ui_reads():
    for sign, data in GLOSSARY_SIGNS.items():
        for key in ("name", "element", "quality", "ruler"):
            assert data.get(key), (sign, key)
    for key in ("conjunction", "sextile", "square", "trine", "opposition"):
        assert ASPECTS[key]["name"]


def test_as_dict_exposes_all_sections():
    payload = as_dict()
    assert set(payload) == {
        "planets", "signs", "combinations", "aspects",
        "aspect_combinations", "kabbalah", "tarot", "angels", "agathadaimon",
    }
