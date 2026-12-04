import { calculateChart, resolveLocation } from './natal-engine.js';
import { t, signName, elementName, qualityName, aspectName, pointName, countryName } from './i18n.js';

const METHODS = {
  traditional: 'method_traditional',
  hermetic: 'method_hermetic',
  angels: 'method_angels',
  sephiroth: 'method_sephiroth',
  agathadaimon: 'method_agathadaimon',
};

const SYMBOLS = {
  sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂',
  jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', asc: 'AC',
};

const POINT_LABELS = {
  sun: 'point_sun', moon: 'point_moon', mercury: 'point_mercury', venus: 'point_venus', mars: 'point_mars',
  jupiter: 'point_jupiter', saturn: 'point_saturn', uranus: 'point_uranus', neptune: 'point_neptune',
  pluto: 'point_pluto', asc: 'point_asc',
};

function fmt(n) {
  return Number(n).toFixed(2);
}

// kerykeion emits English ordinals ("Tenth_House"); show "Casa/House/Casa N".
const ORDINALS = { First: 1, Second: 2, Third: 3, Fourth: 4, Fifth: 5, Sixth: 6, Seventh: 7, Eighth: 8, Ninth: 9, Tenth: 10, Eleventh: 11, Twelfth: 12 };

function houseLabel(house) {
  const n = ORDINALS[String(house).split('_')[0]];
  return n ? `${t('natal_house')} ${n}` : house;
}

function pointHtml(name, p) {
  const extra = [];
  if (p.retrograde) extra.push(t('natal_retrograde'));
  if (p.element) extra.push(elementName(p.element));
  if (p.quality) extra.push(qualityName(p.quality));
  if (p.house) extra.push(houseLabel(p.house));
  return `
    <div class="chart-point">
      <div class="sym">${SYMBOLS[name] || '·'}</div>
      <div class="who"><b>${t(POINT_LABELS[name]) || name}</b><small>${extra.join(' · ') || '&nbsp;'}</small></div>
      <div class="pos"><b>${signName(p.sign)} ${fmt(p.position)}°</b><small>${fmt(p.lon)}° · ${t('natal_decan')} ${p.decan}</small></div>
    </div>
  `;
}

function interpHtml(interp) {
  if (!interp) return '';
  if (typeof interp === 'string') return `<div class="interp">${interp}</div>`;
  let html = `<div class="section-head">${t('natal_interp')}</div>`;
  if (interp.method_intro) html += `<div class="interp"><p>${interp.method_intro}</p></div>`;
  for (const p of interp.points || []) {
    html += `
      <div class="interp">
        <p><b>${p.glyph || ''} ${p.name}</b> — ${p.title || ''} (${p.sign_name || ''} ${fmt(p.position)}°${p.retrograde ? `, ${t('natal_retrograde')}` : ''})</p>
        <p>${p.planet_description || ''}</p>
        <p><b>${t('natal_light')}:</b> ${p.planet_light || ''}</p>
        ${p.planet_shadow ? `<p><b>${t('natal_shadow')}:</b> ${p.planet_shadow}</p>` : ''}
        ${p.planet_integration ? `<p><b>${t('natal_integration')}:</b> ${p.planet_integration}</p>` : ''}
        ${p.method_text ? `<p><b>${p.method_label || ''}</b> ${p.method_text}</p>` : ''}
      </div>
    `;
  }
  for (const a of interp.aspects || []) {
    html += `
      <div class="interp">
        <p><b>${a.aspect_glyph || ''} ${a.aspect_name || aspectName(a.aspect)}</b> — ${pointName(a.a)} × ${pointName(a.b)} (${t('natal_orb')} ${fmt(a.orb)}°)</p>
        <p>${a.description || ''}</p>
      </div>
    `;
  }
  if (interp.agathadaimon) {
    html += `<div class="section-head">${t('natal_daimon')}</div>${daimonHtml(interp.agathadaimon)}`;
  }
  return html;
}

function chartHtml(chart) {
  const points = Object.entries(chart.points).map(([name, p]) => pointHtml(name, p)).join('');
  const aspects = (chart.aspects || [])
    .map((a) => `<li>${pointName(a.a)} — ${pointName(a.b)}: ${aspectName(a.type)} (${fmt(a.orb)}°)</li>`)
    .join('');
  return `
    <div class="section-head">${t('natal_points')}</div>
    ${points}
    ${aspects ? `<div class="section-head">${t('natal_aspects')}</div><ul style="margin:8px 0 0 18px; font-size:13px; color: var(--muted)">${aspects}</ul>` : ''}
  `;
}


// --- method-specific views (mobile): each method shows only what is its own ---

function daimonHtml(d) {
  if (!d) return `<div class="error-box">${t('natal_daimon_missing')}</div>`;
  return `
    <div class="section-head">${t('natal_daimon')}</div>
    <div class="interp">
      <p><b>${d.name}</b> ${d.hebrew_letter ? `· ${d.hebrew_letter}` : ''}</p>
      ${d.meaning ? `<p>${d.meaning}</p>` : ''}
      ${(d.letters || []).map((l) => `
        <p><b>${l.point} → ${l.letter} ${l.hebrew || ''}</b><br>${l.description || ''}</p>
      `).join('')}
      ${d.suffix ? `<p><b>${d.suffix}</b>${d.suffix_meaning ? ` — ${d.suffix_meaning}` : ''}</p>` : ''}
      ${d.description && d.description !== d.meaning && !(d.letters || []).length ? `<p>${d.description}</p>` : ''}
    </div>
  `;
}

// kerykeion emits "Cap (Nemamiah)" — show the sign in the active language.
function localizeAngel(angel) {
  const m = /^(\w{3})\s*\((.+)\)$/.exec(angel || "");
  return m ? `${signName(m[1])} (${m[2]})` : angel;
}

function fieldPointsHtml(chart, get, label) {
  const rows = Object.entries(chart.points).map(([name, p]) => `
    <div class="chart-point">
      <div class="sym">${SYMBOLS[name] || '·'}</div>
      <div class="who"><b>${t(POINT_LABELS[name]) || name}</b><small>${signName(p.sign)} ${fmt(p.position)}°${get(p) ? ` · ${label}: ${get(p)}` : ''}</small></div>
    </div>
  `).join('');
  return `<div class="section-head">${label}</div>${rows}`;
}

// Sephiroth tree (Etz Chaim) with the traditional planet->sephirah scheme,
// annotated with each chart point's sign. Classic 3-pillar layout.
const SEPHIROTH_LAYOUT = {
  Kether:   { x: 200, y: 40,  planet: 'neptune' },
  Chockmah: { x: 330, y: 105, planet: 'uranus' },
  Binah:    { x: 70,  y: 105, planet: 'saturn' },
  Daath:    { x: 200, y: 160, planet: 'pluto' },
  Chesed:   { x: 330, y: 215, planet: 'jupiter' },
  Geburah:  { x: 70,  y: 215, planet: 'mars' },
  Tiferet:  { x: 200, y: 270, planet: 'sun' },
  Netzach:  { x: 330, y: 325, planet: 'venus' },
  Hod:      { x: 70,  y: 325, planet: 'mercury' },
  Yesod:    { x: 200, y: 380, planet: 'moon' },
  Malkuth:  { x: 200, y: 445, planet: 'asc' },
};
const SEPHIROTH_PATHS = [
  ['Kether', 'Chockmah'], ['Kether', 'Binah'], ['Chockmah', 'Binah'],
  ['Chockmah', 'Tiferet'], ['Binah', 'Geburah'], ['Chockmah', 'Chesed'],
  ['Chesed', 'Geburah'], ['Chesed', 'Tiferet'], ['Geburah', 'Tiferet'],
  ['Chesed', 'Netzach'], ['Geburah', 'Hod'], ['Netzach', 'Hod'],
  ['Netzach', 'Yesod'], ['Hod', 'Yesod'], ['Tiferet', 'Yesod'],
  ['Yesod', 'Malkuth'], ['Tiferet', 'Malkuth'], ['Daath', 'Tiferet'],
  ['Daath', 'Chesed'], ['Daath', 'Geburah'],
];

function sephirothHtml(chart) {
  const nodes = Object.entries(SEPHIROTH_LAYOUT).map(([name, { x, y, planet }]) => {
    const p = chart.points[planet];
    const sign = p ? `${signName(p.sign)} ${fmt(p.position)}°` : name;
    return `
      <g>
        <circle cx="${x}" cy="${y}" r="26" fill="var(--paper3)" stroke="var(--rule)"></circle>
        <text x="${x}" y="${y - 34}" text-anchor="middle" font-size="10" fill="var(--muted)">${name}</text>
        <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="16" fill="var(--accent)">${SYMBOLS[planet] || '·'}</text>
        <text x="${x}" y="${y + 40}" text-anchor="middle" font-size="10" fill="var(--muted)">${sign}</text>
      </g>
    `;
  }).join('');
  const lines = SEPHIROTH_PATHS.map(([a, b]) => {
    const A = SEPHIROTH_LAYOUT[a], B = SEPHIROTH_LAYOUT[b];
    return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="var(--rule)" stroke-width="1"></line>`;
  }).join('');
  return `
    <div class="section-head">${t('natal_sephirah')}</div>
    <svg viewBox="0 0 400 490" style="width:100%; max-width:400px; display:block; margin:12px auto">${lines}${nodes}</svg>
  `;
}
export async function render(root) {
  root.innerHTML = `
    <h1>${t('natal_title')}</h1>
    <p class="lede">${t('natal_lede')}</p>
    <form id="natalForm">
      <label class="field-label" for="n-name">${t('natal_name')}</label>
      <input type="text" id="n-name" autocomplete="off">
      <label class="field-label" for="n-date">${t('natal_date')}</label>
      <input type="date" id="n-date" required value="1990-06-25">
      <label class="field-label" for="n-time">${t('natal_time')}</label>
      <input type="time" id="n-time" required value="22:15">
      <label class="field-label" for="n-city">${t('natal_city')}</label>
      <input type="text" id="n-city" required list="cityList" autocomplete="off" value="São Paulo, Brazil" placeholder="${t('natal_city_ph')}">
      <datalist id="cityList"></datalist>
      <label class="field-label" for="n-method">${t('natal_method')}</label>
      <select id="n-method">
        ${Object.entries(METHODS).map(([k, v]) => `<option value="${k}">${t(v)}</option>`).join('')}
      </select>
      <button class="btn" type="submit">${t('natal_calculate')}</button>
    </form>
    <div id="natalResult"></div>
  `;

  const result = root.querySelector('#natalResult');
  const cityInput = root.querySelector('#n-city');
  const datalist = root.querySelector('#cityList');

// datalist shows localized country labels but keeps the value the engine resolves.
function localizeSuggestion(s) {
  const sep = s.lastIndexOf(', ');
  if (sep < 0) return s;
  return `${s.slice(0, sep)}, ${countryName(s.slice(sep + 2))}`;
}

  // Suggest cities as you type (offline db).
  let suggestTimer = null;
  cityInput.addEventListener('input', () => {
    clearTimeout(suggestTimer);
    suggestTimer = setTimeout(async () => {
      const q = cityInput.value.trim();
      if (q.length < 2) { datalist.innerHTML = ''; return; }
      try {
        const matches = await resolveLocation.suggest(q);
        datalist.innerHTML = matches.slice(0, 8).map((m) => `<option value="${m}">${localizeSuggestion(m)}</option>`).join('');
      } catch { /* suggestion failure is non-fatal */ }
    }, 250);
  });

  root.querySelector('#natalForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    result.innerHTML = '';
    const button = e.target.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
      const city = cityInput.value.trim();
      let loc;
      try {
        loc = await resolveLocation(city);
      } catch (err) {
        result.innerHTML = `<div class="error-box">${t('natal_city_error')}</div>`;
        button.disabled = false;
        return;
      }
      const payload = {
        date: root.querySelector('#n-date').value,
        time: root.querySelector('#n-time').value,
        lat: loc.lat, lon: loc.lon, tz: loc.tz,
        city, name: root.querySelector('#n-name').value.trim() || undefined,
        method: root.querySelector('#n-method').value,
      };
      const out = await calculateChart(payload);
      const method = root.querySelector('#n-method').value;
      let html = '';
      if (method === 'agathadaimon') {
        html = daimonHtml(out.interpretation.agathadaimon || out.daimon);
      } else if (method === 'sephiroth') {
        html = sephirothHtml(out.chart);
      } else if (method === 'angels') {
        html = fieldPointsHtml(out.chart, (p) => localizeAngel(p.angel), t('natal_angel')) + (out.interpretation ? interpHtml(out.interpretation) : '');
      } else if (method === 'hermetic') {
        html = fieldPointsHtml(out.chart, (p) => p.hermetic_title, t('natal_hermetic'));
      } else {
        html = chartHtml(out.chart) + interpHtml(out.interpretation);
      }
      result.innerHTML = html;
    } catch (err) {
      result.innerHTML = `<div class="error-box">${err.message || t('natal_calc_error')}</div>`;
    } finally {
      button.disabled = false;
    }
  });
}
