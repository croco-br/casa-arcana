// Port of features/oracle/app/static/script.js — the three dice stay identical.
const planets = [
  { symbol: '☉', name: 'Sol', desc: 'Vitalidade e aquilo que ilumina a questão.' },
  { symbol: '☽', name: 'Lua', desc: 'Intuição, memória e o que ainda não foi dito.' },
  { symbol: '☿', name: 'Mercúrio', desc: 'Palavras, contratos, viagens e recados.' },
  { symbol: '♀', name: 'Vênus', desc: 'Afeição, acordos, prazer e o que se atrai.' },
  { symbol: '♂', name: 'Marte', desc: 'Coragem, disputa e o impulso de agir.' },
  { symbol: '♃', name: 'Júpiter', desc: 'Expansão, sorte generosa e conselhos de quem sabe mais.' },
  { symbol: '♄', name: 'Saturno', desc: 'Tempo, limite, paciência e dívidas que vencem.' },
  { symbol: '♅', name: 'Urano', desc: 'Ruptura, novidade e o imprevisto que reorganiza tudo.' },
  { symbol: '♆', name: 'Netuno', desc: 'Sonho, fé e a névoa que embaralha os fatos.' },
  { symbol: '♇', name: 'Plutão', desc: 'Fim de ciclo, poder e a verdade debaixo do tapete.' },
  { symbol: '☊', name: 'Nodo Norte', desc: 'O caminho que cresce quando você o segue.' },
  { symbol: '☋', name: 'Nodo Sul', desc: 'Hábitos antigos e o que se repete sem perceber.' },
];

const zodiac = [
  { symbol: '♈\uFE0E', name: 'Áries', desc: 'Começo impetuoso; melhor não esperar.' },
  { symbol: '♉\uFE0E', name: 'Touro', desc: 'Passo firme; o valor está no que dura.' },
  { symbol: '♊\uFE0E', name: 'Gêmeos', desc: 'Duas versões do mesmo caso; ouça as duas.' },
  { symbol: '♋\uFE0E', name: 'Câncer', desc: 'Casa, família e o cuidado que sustenta.' },
  { symbol: '♌\uFE0E', name: 'Leão', desc: 'Vista a coroa; a cena pede presença.' },
  { symbol: '♍\uFE0E', name: 'Virgem', desc: 'O detalhe pequeno decide o todo.' },
  { symbol: '♎\uFE0E', name: 'Libra', desc: 'Pesa os dois pratos antes de fechar.' },
  { symbol: '♏\uFE0E', name: 'Escorpião', desc: 'Fundo do poço e a força de sair dele.' },
  { symbol: '♐\uFE0E', name: 'Sagitário', desc: 'Horizonte largo; vale apostar longe.' },
  { symbol: '♑\uFE0E', name: 'Capricórnio', desc: 'Escada degrau por degrau, sem pressa.' },
  { symbol: '♒\uFE0E', name: 'Aquário', desc: 'O inesperado chega por pessoas diferentes.' },
  { symbol: '♓\uFE0E', name: 'Peixes', desc: 'Corrente subterrânea; confie no que se sente.' },
];

const numbers = [
  { symbol: '1', name: 'Um', desc: 'Tudo começa por uma decisão sua.' },
  { symbol: '2', name: 'Dois', desc: 'Ninguém atravessa isso sozinho.' },
  { symbol: '3', name: 'Três', desc: 'Uma terceira via que ainda não apareceu.' },
  { symbol: '4', name: 'Quatro', desc: 'Fundamento, quatro paredes, trabalho lento.' },
  { symbol: '5', name: 'Cinco', desc: 'Mudança no meio do caminho; adapte-se.' },
  { symbol: '6', name: 'Seis', desc: 'Harmonia devolvida depois do atrito.' },
  { symbol: '7', name: 'Sete', desc: 'Recolhimento e estudo antes da resposta.' },
  { symbol: '8', name: 'Oito', desc: 'Colheita do que foi semeado — bom ou ruim.' },
  { symbol: '9', name: 'Nove', desc: 'Fim de capítulo; deixe o que cumpriu seu papel.' },
  { symbol: '10', name: 'Dez', desc: 'Ciclo completo; o próximo já se anuncia.' },
  { symbol: '11', name: 'Onze', desc: 'Aviso e segunda chance na mesma mensagem.' },
  { symbol: '12', name: 'Doze', desc: 'As doze casas: a roda inteira gira com você.' },
];

export const WHEELS = [planets, zodiac, numbers];

export function buildReading(questionText, [planet, sign, number]) {
  return (
    'Com a situação “' + questionText + '”, ' +
    planet.name + ' fala ' + sign.name + ' — ' + planet.desc.toLowerCase().replace(/\.$/, '') +
    ', e o modo de ' + sign.name + ' é ' + sign.desc.toLowerCase() +
    ' O número ' + number.name.toLowerCase() + ' fecha a tiragem: ' + number.desc
  );
}

export function pick(wheel) {
  return wheel[Math.floor(Math.random() * wheel.length)];
}

const SHUFFLE_MS = 700;
const SHUFFLE_TICK_MS = 80;

export async function render(root) {
  root.innerHTML = `
    <h1>Oráculo Astrológico</h1>
    <p class="lede">Três roda-globos: planeta, signo e número, cada um com sua sentença.</p>

    <div class="section-head">A consulta</div>
    <label class="field-label" for="situacao">A situação</label>
    <input type="text" id="situacao" autocomplete="off" placeholder="Sobre o que você quer consultar?">
    <p class="hint" id="consulta-ajuda" data-role="hint">Escreva a situação e gire os três oráculos.</p>
    <button class="btn" id="consultar">Consultar</button>

    <div class="dice-row">
      <div class="die"><span class="glyph" id="dado1-glyph">?</span><div class="nome" id="dado1-nome">—</div><div class="desc" id="dado1-desc"></div></div>
      <div class="die"><span class="glyph" id="dado2-glyph">?</span><div class="nome" id="dado2-nome">—</div><div class="desc" id="dado2-desc"></div></div>
      <div class="die"><span class="glyph" id="dado3-glyph">?</span><div class="nome" id="dado3-nome">—</div><div class="desc" id="dado3-desc"></div></div>
    </div>

    <div class="leitura" id="leitura" hidden><p id="leitura-texto"></p></div>
  `;

  const q = root.querySelector('#situacao');
  const helper = root.querySelector('#consulta-ajuda');
  const button = root.querySelector('#consultar');
  const reading = root.querySelector('#leitura');
  const readingText = root.querySelector('#leitura-texto');
  const glyphs = [1, 2, 3].map((i) => root.querySelector(`#dado${i}-glyph`));

  function rollDice() {
    const situacao = q.value.trim();
    if (!situacao) {
      helper.dataset.role = 'error';
      helper.textContent = 'Escreva a situação antes de consultar os oráculos.';
      q.setAttribute('aria-invalid', 'true');
      q.focus();
      return;
    }
    q.removeAttribute('aria-invalid');
    helper.dataset.role = 'hint';
    helper.textContent = 'Os oráculos giram…';
    button.disabled = true;
    reading.hidden = true;
    glyphs.forEach((el) => { el.classList.add('is-shuffling'); el.classList.remove('is-settled'); el.textContent = '?'; });

    const timer = setInterval(() => {
      glyphs.forEach((el, i) => { el.textContent = pick(WHEELS[i]).symbol; });
    }, SHUFFLE_TICK_MS);

    setTimeout(() => {
      clearInterval(timer);
      const drawn = WHEELS.map((wheel, i) => {
        const a = pick(wheel);
        glyphs[i].textContent = a.symbol;
        glyphs[i].classList.remove('is-shuffling');
        glyphs[i].classList.add('is-settled');
        root.querySelector(`#dado${i + 1}-nome`).textContent = a.name;
        root.querySelector(`#dado${i + 1}-desc`).textContent = a.desc;
        return a;
      });
      readingText.textContent = buildReading(situacao.replace(/["“”]/g, ''), drawn);
      reading.hidden = false;
      reading.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      button.disabled = false;
      helper.textContent = 'Consulte de novo quantas vezes quiser.';
    }, SHUFFLE_MS);
  }

  button.addEventListener('click', rollDice);
}
