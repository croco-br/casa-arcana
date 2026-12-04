import soundDb from '../data/sound.json' with { type: 'json' };
import { noteFrequencies, masterGain } from './synth.js';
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


const FREQUENCY_LABELS = {
  'Foundation': 'Frequência de fundação: 174 Hz',
  'Liberating': 'Frequência libertadora: 396 Hz',
  'Resonating': 'Frequência ressonante: 417 Hz',
  'Healing': 'Frequência de cura: 285 Hz',
  'Love': 'Frequência do amor: 528 Hz',
  'Connecting': 'Frequência de conexão: 639 Hz',
  'Awakening': 'Frequência de despertar: 741 Hz',
  'Intuition': 'Frequência da intuição: 852 Hz',
  'Universe': 'Frequência do universo: 963 Hz',
  'Spiritual': 'Frequência espiritual: 1074 Hz',
  'Balance': 'Frequência de equilíbrio: 1174 Hz',
  'Purification': 'Purificação espiritual: 1152 Hz',
  'Enlightenment': 'Iluminação espiritual: 2172 Hz',
  'Delta': 'Delta (1–4 Hz): sono profundo',
  'Theta': 'Theta (4–8 Hz): meditação profunda',
  'Alpha': 'Alpha (8–12 Hz): relaxamento e clareza',
  'Beta': 'Beta (12–30 Hz): foco e concentração',
  'Gamma': 'Gamma (30–100 Hz): consciência elevada',
  'Schumann': 'Ressonância de Schumann: 7,83 Hz',
  'Earth': 'Terra: 126,22 Hz',
  'Moon': 'Lua: 210,42 Hz',
  'Mercury': 'Mercúrio: 141,27 Hz',
  'Mars': 'Marte: 144,72 Hz',
  'Venus': 'Vênus: 221,23 Hz',
  'Jupiter': 'Júpiter: 183,58 Hz',
  'Saturn': 'Saturno: 147,85 Hz',
  'Uranus': 'Urano: 207,36 Hz',
  'Neptune': 'Netuno: 211,44 Hz',
  'Pluto': 'Plutão: 140,25 Hz',
};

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
    <h1>Som</h1>
    <p class="lede">Tons puros e batimentos, sintetizados no aparelho. Toque de novo para parar.</p>

    <div class="section-head">Frequências</div>
    <label class="field-label" for="frequency-select">Frequência</label>
    <select id="frequency-select">
      ${Object.entries(FREQUENCY_LABELS)
        .filter(([k]) => soundDb[k])
        .map(([k, label]) => `<option value="${k}">${label}</option>`).join('')}
    </select>
    <button class="btn" id="playFreq">Tocar</button>
    <p class="hint" id="freqHint"></p>

    <div class="section-head">Chakras</div>
    <div>
      ${CHAKRAS.map((c) => `<button type="button" class="chakra-chip" data-note="${c}">${c}</button>`).join('')}
    </div>
    <img class="chakra-img" src="assets/chakras.jpg" alt="Ilustração dos sete chakras, do coronário ao básico">
    <p class="hint" id="chakraHint"></p>
  `;

  setupChakraImage(root, (note) => {
    const played = playNote(note);
    root.querySelector('#chakraHint').textContent = played === 'stopped'
      ? `Som de ${note} parado.`
      : played === null
        ? 'Áudio indisponível neste aparelho.'
        : played
          ? `Tocando ${note}. Toque em outro chakra para trocar.`
          : `Sem frequências para ${note}.`;
  });

  root.querySelectorAll('.chakra-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const note = chip.dataset.note;
      const played = playNote(note);
      root.querySelector('#chakraHint').textContent = played === 'stopped'
        ? `Som de ${note} parado.`
        : played === null
          ? 'Áudio indisponível neste aparelho.'
          : played
            ? `Tocando ${note}.`
            : `Sem frequências para ${note}.`;
    });
  });

  root.querySelector('#playFreq').addEventListener('click', () => {
    const name = root.querySelector('#frequency-select').value;
    const played = playNote(name);
    root.querySelector('#freqHint').textContent = played === 'stopped'
      ? 'Som parado.'
      : played === null
        ? 'Áudio indisponível neste aparelho.'
        : played
          ? `Tocando ${FREQUENCY_LABELS[name]}. Escolha outra ou toque de novo para parar.`
          : 'Sem frequências para esta nota.';
  });
}
