import soundDb from '../data/sound.json' with { type: 'json' };
import { noteFrequencies, masterGain } from './synth.js';
import { t } from './i18n.js';
import { c } from './content.js';
// Same synthesis contract as features/sound/app/engine.py: sum of sines
// (0.25 amplitude each) over the note's frequency list, normalized.
// Offline we synthesize live with the Web Audio API — no WAV files needed.
let ctx = null;
let activeNodes = null;

function audioContext() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (err) {
    return null; // no audio output available on this device
  }
}

let activeNote = null;

function stopAudio() {
  if (!activeNodes) return;
  const { oscs, gain } = activeNodes;
  try {
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
  } catch { /* node already stopped */ }
  const toStop = oscs.slice();
  setTimeout(() => toStop.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }), 150);
  activeNodes = null;
  activeNote = null;
}

export function stop() {
  stopAudio();
}

// Toggle: same note again stops it, a different note switches.
function playNote(name) {
  if (activeNote === name) {
    stopAudio();
    return 'stopped';
  }
  const freqs = noteFrequencies(soundDb, name);
  if (!freqs.length) return false;
  const ac = audioContext();
  if (!ac) return null;
  stopAudio();

  const master = ac.createGain();
  master.gain.value = 0;
  master.gain.setTargetAtTime(masterGain(freqs.length), ac.currentTime, 0.05);
  master.connect(ac.destination);

  const oscs = freqs.map((f) => {
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const g = ac.createGain();
    g.gain.value = 1;
    osc.connect(g).connect(master);
    osc.start();
    return osc;
  });

  activeNodes = { oscs, gain: master };
  activeNote = name;
  return true;
}


const FREQUENCY_LABELS = Object.fromEntries(
  Object.keys(soundDb).map((key) => [key, c(`sound.label.${key}`) || key]),
);

const CHAKRAS = [
  'Sahasrara', 'Ajna', 'Vishuddha', 'Anahata', 'Manipura', 'Svadhishthana', 'Muladhara',
];

// Visible-area rectangles on the 1000x700 illustration, mirroring the <map> coords.
const CHAKRA_AREAS = {
  Sahasrara: [4, 38, 996, 113],
  Ajna: [4, 117, 990, 184],
  Vishuddha: [4, 189, 985, 256],
  Anahata: [4, 262, 988, 328],
  Manipura: [5, 333, 994, 401],
  Svadhishthana: [5, 406, 996, 472],
  Muladhara: [5, 476, 998, 636],
};

function setupChakraImage(container, onPick) {
  const img = container.querySelector('.chakra-img');
  img.addEventListener('click', (e) => {
    const rect = img.getBoundingClientRect();
    const sx = img.naturalWidth / rect.width;
    const sy = img.naturalHeight / rect.height;
    const x = (e.clientX - rect.left) * sx;
    const y = (e.clientY - rect.top) * sy;
    for (const [note, [x1, y1, x2, y2]] of Object.entries(CHAKRA_AREAS)) {
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) { onPick(note); return; }
    }
  });
}

export async function render(root) {
  root.innerHTML = `
    <h1>${t('sound_title')}</h1>
    <p class="lede">${t('sound_lede')}</p>

    <div class="section-head">${t('sound_freqs')}</div>
    <label class="field-label" for="frequency-select">${t('sound_freq')}</label>
    <select id="frequency-select">
      ${Object.entries(FREQUENCY_LABELS)
        .filter(([k]) => soundDb[k])
        .map(([k, label]) => `<option value="${k}">${label}</option>`).join('')}
    </select>
    <button class="btn" id="playFreq">${t('sound_play')}</button>
    <p class="hint" id="freqHint"></p>

    <div class="section-head">${t('sound_chakras')}</div>
    <div>
      ${CHAKRAS.map((c) => `<button type="button" class="chakra-chip" data-note="${c}">${c}</button>`).join('')}
    </div>
    <img class="chakra-img" src="assets/chakras.jpg" alt="Ilustração dos sete chakras, do coronário ao básico">
    <p class="hint" id="chakraHint"></p>
  `;

  setupChakraImage(root, (note) => {
    const played = playNote(note);
    root.querySelector('#chakraHint').textContent = soundHint(played, note, true);
  });

  root.querySelectorAll('.chakra-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const note = chip.dataset.note;
      const played = playNote(note);
      root.querySelector('#chakraHint').textContent = soundHint(played, note, false);
    });
  });

  root.querySelector('#playFreq').addEventListener('click', () => {
    const name = root.querySelector('#frequency-select').value;
    const played = playNote(name);
    root.querySelector('#freqHint').textContent = played === 'stopped'
      ? t('sound_stopped')
      : played === null
        ? t('sound_no_audio')
        : played
          ? `${t('sound_playing')} ${FREQUENCY_LABELS[name]}. ${t('sound_play_more')}`
          : t('sound_no_freqs');
  });
}

function soundHint(played, note, isMap) {
  if (played === 'stopped') return `${t('sound_playing_note')} ${note} ${t('sound_stopped_note')}`;
  if (played === null) return t('sound_no_audio');
  if (played) return `${t('sound_playing_note')} ${note}.${isMap ? ` ${t('sound_play_switch')}` : ''}`;
  return `${t('sound_no_freqs_note')} ${note}.`;
}
