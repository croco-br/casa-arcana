"""Sound engine: WAV format, normalization, cache determinism."""

import wave

from features.sound.app.engine import generate_audio


def _pcm_samples(name):
    buf = generate_audio(name)
    buf.seek(0)
    with wave.open(buf, "rb") as wav:
        assert (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) == (1, 2, 48000)
        assert wav.getnframes() == 48000 * 30  # 30 s of audio, as documented
        return wav.readframes(wav.getnframes())


def test_note_renders_as_normalized_48k_mono_wav():
    """The synthesis contract the <audio> element depends on: mono 16-bit PCM
    at 48 kHz, peak normalized so the mix of frequencies never clips."""
    import array

    frames = _pcm_samples("Anahata")
    samples = array.array("h", frames)
    peak = max(abs(s) for s in samples)
    assert 32000 < peak <= 32767


def test_output_is_cached_deterministic():
    """Second call must replay identical bytes — the cache doubles as the
    determinism guard (no per-call RNG or float drift)."""
    first = generate_audio("Ajna").getvalue()
    second = generate_audio("Ajna").getvalue()
    assert first == second


def test_unknown_note_is_none():
    assert generate_audio("no-such-note") is None
