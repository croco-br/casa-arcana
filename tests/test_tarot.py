import pytest
from pathlib import Path


from features.tarot.engine import cards, generate_reading, readings

CARDS = cards["tarot_cards"]
READING_LIST = readings["reading_list"]


def test_every_reading_type_draws_one_card_per_question():
    """Any reading type offered by the UI must resolve to a full draw: one
    card per question, question order preserved."""
    for reading_type, spec in READING_LIST.items():
        result = generate_reading(reading_type)
        pairs = result["questions_and_cards"]
        assert len(pairs) == len(spec["questions"]), reading_type
        for (question, card), expected in zip(pairs, spec["questions"], strict=False):
            assert question == expected
            assert card["name"]


def test_multi_card_spread_draws_distinct_cards():
    """random.sample semantics: the 12-card astrological-mandala spread must
    never repeat a card (e.g. if sample were swapped for choices)."""
    pairs = generate_reading("astrological-mandala")["questions_and_cards"]
    names = [card["name"] for _, card in pairs]
    assert len(names) == len(set(names))


def test_every_card_image_resolves_on_disk():
    """Every card must point to a real file under the tarot static dir.
    test_app.py rewrites '/static/...' to '/tarot/static/...' in place, so
    accept either prefix but require the file to exist either way."""
    static_root = Path(__file__).resolve().parents[1] / "features" / "tarot" / "static"
    for card in CARDS:
        link = card["image_link"]
        rel = link.removeprefix("/tarot")
        assert rel.startswith("/static/img/"), card["name"]
        assert (static_root / rel.removeprefix("/static/")).is_file(), link

def test_unknown_reading_type_raises():
    """reading_list.get() returns None for unknown keys, so the subscript
    raises TypeError; main.py maps both KeyError and TypeError to 422."""
    with pytest.raises(TypeError):
        generate_reading("not-a-spread")
