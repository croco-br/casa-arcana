import { calculateChart, resolveLocation } from './natal-engine.js';

const METHODS = {
  traditional: 'Tradicional',
  hermetic: 'Hermeticismo',
  angels: 'Anjos',
  sephiroth: 'Sephirah',
  agathadaimon: 'Agathadaimon',
};

const SYMBOLS = {
  sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂',
  jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', asc: 'AC',
};

const POINT_LABELS = {
  sun: 'Sol', moon: 'Lua', mercury: 'Mercúrio', venus: 'Vênus', mars: 'Marte',
  jupiter: 'Júpiter', saturn: 'Saturno', uranus: 'Urano', neptune: 'Netuno',
  pluto: 'Plutão', asc: 'Ascendente',
};

function fmt(n) {
  return Number(n).toFixed(2);
}

// "Tenth_House" -> "Casa 10" (kerykeion emits English ordinals).
const ORDINALS = { First: 1, Second: 2, Third: 3, Fourth: 4, Fifth: 5, Sixth: 6, Seventh: 7, Eighth: 8, Ninth: 9, Tenth: 10, Eleventh: 11, Twelfth: 12 };

function houseLabel(house) {
  const n = ORDINALS[String(house).split('_')[0]];
  return n ? `Casa ${n}` : house;
}

function pointHtml(name, p) {
  const extra = [];
  if (p.retrograde) extra.push('retrógrado');
  if (p.element) extra.push(p.element);
  if (p.quality) extra.push(p.quality);
  if (p.house) extra.push(houseLabel(p.house));
  return `
    <div class="chart-point">
      <div class="sym">${SYMBOLS[name] || '·'}</div>
      <div class="who"><b>${POINT_LABELS[name] || name}</b><small>${extra.join(' · ') || '&nbsp;'}</small></div>
      <div class="pos"><b>${p.sign} ${fmt(p.position)}°</b><small>${fmt(p.lon)}° · decan ${p.decan}</small></div>
    </div>
  `;
}

function interpHtml(interp) {
  if (!interp) return '';
  if (typeof interp === 'string') return `<div class="interp">${interp}</div>`;
  let html = `<div class="section-head">Interpretação</div>`;
  if (interp.method_intro) html += `<div class="interp"><p>${interp.method_intro}</p></div>`;
  for (const p of interp.points || []) {
    html += `
      <div class="interp">
        <p><b>${p.glyph || ''} ${p.name}</b> — ${p.title || ''} (${p.sign_name || ''} ${fmt(p.position)}°${p.retrograde ? ', retrógrado' : ''})</p>
        <p>${p.planet_description || ''}</p>
        <p><b>Luz:</b> ${p.planet_light || ''}</p>
        ${p.planet_shadow ? `<p><b>Sombra:</b> ${p.planet_shadow}</p>` : ''}
        ${p.planet_integration ? `<p><b>Integração:</b> ${p.planet_integration}</p>` : ''}
        ${p.method_text ? `<p><b>${p.method_label || ''}</b> ${p.method_text}</p>` : ''}
      </div>
    `;
  }
  for (const a of interp.aspects || []) {
    html += `
      <div class="interp">
        <p><b>${a.aspect_glyph || ''} ${a.aspect_name || a.aspect}</b> — ${a.a} × ${a.b} (orbe ${fmt(a.orb)}°)</p>
        <p>${a.description || ''}</p>
      </div>
    `;
  }
  if (interp.agathadaimon) {
    html += `<div class="section-head">Daimon</div><div class="interp"><p>${typeof interp.agathadaimon === 'string' ? interp.agathadaimon : JSON.stringify(interp.agathadaimon)}</p></div>`;
  }
  return html;
}

function chartHtml(chart) {
  const points = Object.entries(chart.points).map(([name, p]) => pointHtml(name, p)).join('');
  const aspects = (chart.aspects || [])
    .map((a) => `<li>${POINT_LABELS[a.a] || a.a} — ${POINT_LABELS[a.b] || a.b}: ${a.type} (${fmt(a.orb)}°)</li>`)
    .join('');
  return `
    <div class="section-head">Pontos</div>
    ${points}
    ${aspects ? `<div class="section-head">Aspectos</div><ul style="margin:8px 0 0 18px; font-size:13px; color: var(--muted)">${aspects}</ul>` : ''}
  `;
}

export async function render(root) {
  root.innerHTML = `
    <h1>Mapa natal</h1>
    <p class="lede">O céu de um momento específico, calculado no aparelho.</p>
    <form id="natalForm">
      <label class="field-label" for="n-name">Nome (opcional)</label>
      <input type="text" id="n-name" autocomplete="off">
      <label class="field-label" for="n-date">Data de nascimento</label>
      <input type="date" id="n-date" required>
      <label class="field-label" for="n-time">Hora local</label>
      <input type="time" id="n-time" required>
      <label class="field-label" for="n-city">Cidade</label>
      <input type="text" id="n-city" required list="cityList" autocomplete="off" placeholder="Ex.: Campinas, São Paulo, Brasil">
      <datalist id="cityList"></datalist>
      <label class="field-label" for="n-method">Método</label>
      <select id="n-method">
        ${Object.entries(METHODS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
      </select>
      <button class="btn" type="submit">Calcular</button>
    </form>
    <div id="natalResult"></div>
  `;

  const result = root.querySelector('#natalResult');
  const cityInput = root.querySelector('#n-city');
  const datalist = root.querySelector('#cityList');

  // Suggest cities as you type (offline db).
  let suggestTimer = null;
  cityInput.addEventListener('input', () => {
    clearTimeout(suggestTimer);
    suggestTimer = setTimeout(async () => {
      const q = cityInput.value.trim();
      if (q.length < 2) { datalist.innerHTML = ''; return; }
      try {
        const matches = await resolveLocation.suggest(q);
        datalist.innerHTML = matches.slice(0, 8).map((m) => `<option value="${m}">`).join('');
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
        result.innerHTML = `<div class="error-box">${err.message || 'Cidade não encontrada.'}</div>`;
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
      let html = chartHtml(out.chart);
      html += interpHtml(out.interpretation);
      if (out.daimon) {
        const d = out.daimon;
        html += `
          <div class="section-head">Daimon</div>
          <div class="interp">
            <p><b>${d.name}</b> ${d.hebrew_letter ? `· ${d.hebrew_letter}` : ''}</p>
            <p>${d.description || d.meaning || ''}</p>
          </div>
        `;
      }
      result.innerHTML = html;
    } catch (err) {
      result.innerHTML = `<div class="error-box">${err.message || 'Não foi possível calcular o mapa.'}</div>`;
    } finally {
      button.disabled = false;
    }
  });
}
