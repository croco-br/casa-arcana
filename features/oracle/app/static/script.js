// Wheels and UI strings arrive localized from the server (features/oracle/app/i18n.py),
// injected as JSON in #oracle-data — the dice and the catalog below the fold
// always speak the same language as the page. Symbols are clean glyphs (no
// \uXXXX escapes), so emoji-capable devices render them properly.
const DATA = JSON.parse(document.getElementById('oracle-data').textContent);
const WHEELS = DATA.wheels;
const UI = DATA.ui;
const GLYPH_IDS = ['dado1-glyph', 'dado2-glyph', 'dado3-glyph'];
const NAME_IDS = ['dado1-nome', 'dado2-nome', 'dado3-nome'];
const DESC_IDS = ['dado1-desc', 'dado2-desc', 'dado3-desc'];
const SHUFFLE_MS = 700;
const SHUFFLE_TICK_MS = 80;

function pick(wheel) {
    return wheel[Math.floor(Math.random() * wheel.length)];
}

function shuffleGlyphs() {
    GLYPH_IDS.forEach((id) => {
        const el = document.getElementById(id);
        el.classList.add('is-shuffling');
        el.classList.remove('is-settled');
        el.textContent = '?';
    });
}

function drawPair(wheel, glyphsEl) {
    const a = pick(wheel);
    glyphsEl.textContent = a.symbol;
    glyphsEl.classList.remove('is-shuffling');
    glyphsEl.classList.add('is-settled');
    return a;
}

function rollDice() {
    const question = document.getElementById('situacao');
    const helper = document.getElementById('consulta-ajuda');
    const button = document.getElementById('consultar');
    const reading = document.getElementById('leitura');
    const readingText = document.getElementById('leitura-texto');

    const situacao = question.value.trim();
    if (!situacao) {
        helper.dataset.role = 'error';
        helper.textContent = UI.empty;
        question.setAttribute('aria-invalid', 'true');
        question.focus();
        return;
    }
    question.removeAttribute('aria-invalid');
    helper.dataset.role = 'hint';
    helper.textContent = UI.spinning;

    button.setAttribute('data-state', 'loading');
    button.setAttribute('aria-disabled', 'true');
    button.disabled = true;
    reading.hidden = true;
    shuffleGlyphs();

    const timers = [];
    timers.push(setInterval(() => {
        GLYPH_IDS.forEach((id, i) => {
            document.getElementById(id).textContent = pick(WHEELS[i]).symbol;
        });
    }, SHUFFLE_TICK_MS));

    setTimeout(() => {
        timers.forEach(clearInterval);
        const drawn = WHEELS.map((wheel, i) => drawPair(wheel, document.getElementById(GLYPH_IDS[i])));
        drawn.forEach((item, i) => {
            document.getElementById(NAME_IDS[i]).textContent = item.name;
            document.getElementById(DESC_IDS[i]).textContent = item.desc;
        });
        readingText.textContent = buildReading(drawn);
        reading.hidden = false;
        reading.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        button.disabled = false;
        button.removeAttribute('aria-disabled');
        button.removeAttribute('data-state');
        helper.textContent = UI.again;
    }, SHUFFLE_MS);
}

function fill(template, key, value) {
    // Global replacement, function form: '$&' in user text must not act as a
    // pattern reference. Placeholders occur more than once ({sign} does).
    const pattern = new RegExp('\\{' + key + '\\}', 'g');
    return template.replace(pattern, () => value);
}

function buildReading([planet, sign, number]) {
    let text = fill(UI.reading, 'question', questionText());
    text = fill(text, 'planet', planet.name);
    text = fill(text, 'sign', sign.name);
    text = fill(text, 'planet_desc', planet.desc.toLowerCase().replace(/\.$/, ''));
    text = fill(text, 'sign_desc', sign.desc.toLowerCase());
    text = fill(text, 'number', number.name.toLowerCase());
    return fill(text, 'number_desc', number.desc);
}

function questionText() {
    return document.getElementById('situacao').value.trim().replace(/["“”]/g, '');
}
