// Pure synthesis math shared with mobile/tests/sound.test.mjs.
// Mirrors features/sound/app/engine.py: each frequency contributes a sine of
// amplitude 1; the master gain normalizes the worst-case sum so the mix never
// clips (0.9 headroom, like Python's peak normalization to 32767/32768).

export const HEADROOM = 0.9;

export function noteFrequencies(db, name) {
  const note = db[name];
  return (note && note.frequencies) || [];
}

export function masterGain(freqCount) {
  if (freqCount <= 0) return 0;
  return HEADROOM / freqCount;
}

export function peakAmplitude(freqCount) {
  // Worst case: all sines add coherently at amplitude 1 each.
  return freqCount * masterGain(freqCount);
}
