export function render(root) {
  root.innerHTML = `
    <div class="mast">
      <div class="star">✶ ✶ ✶</div>
      <h1>Casa Arcana</h1>
      <div class="sub">Símbolos · Céu · Som</div>
    </div>

    <div class="entry">
      <div class="num">I</div>
      <div>
        <h3>Tarot</h3>
        <p>Tiragens guiadas sobre o baralho clássico de setenta e oito lâminas.</p>
        <a class="go" href="#/tarot">Abrir</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">II</div>
      <div>
        <h3>Oráculo astrológico</h3>
        <p>Uma consulta simbólica a partir de três dados: momento, lugar e pergunta.</p>
        <a class="go" href="#/oraculo">Abrir</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">III</div>
      <div>
        <h3>Mapa natal</h3>
        <p>O céu do seu nascimento, calculado no próprio aparelho.</p>
        <a class="go" href="#/natal">Abrir</a>
      </div>
    </div>

    <div class="entry">
      <div class="num">IV</div>
      <div>
        <h3>Sons &amp; frequências</h3>
        <p>Tons puros e batimentos para meditação e relaxamento.</p>
        <a class="go" href="#/som">Abrir</a>
      </div>
    </div>
  `;
}
