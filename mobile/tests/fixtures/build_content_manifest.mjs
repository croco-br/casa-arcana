// Builds mobile/data/content/manifest.json — the canonical pt-BR content
// surface that the mobile UI actually renders. en/es packs translate it 1:1.
// Run: node tests/fixtures/build_content_manifest.mjs
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = (f) => path.join(ROOT, "data", f);

const manifest = {};

// ---- glossary (fields the mobile natal view renders) ----
const glossary = JSON.parse(await readFile(DATA("natal-glossary.json"), "utf8"));
for (const [key, p] of Object.entries(glossary.planets)) {
  for (const f of ["name", "title", "description", "light", "shadow", "integration"]) {
    manifest[`gloss.planet.${key}.${f}`] = p[f];
  }
}
for (const [key, s] of Object.entries(glossary.signs)) {
  manifest[`gloss.sign.${key}.name`] = s.name;
  for (const f of ["description", "light", "shadow", "integration"]) {
    manifest[`gloss.sign.${key}.${f}`] = s[f] ?? "";
  }
}
for (const [key, a] of Object.entries(glossary.aspects)) {
  manifest[`gloss.aspect.${key}.name`] = a.name;
  manifest[`gloss.aspect.${key}.description`] = a.description;
  for (const f of ["light", "shadow", "integration"]) {
    manifest[`gloss.aspect.${key}.${f}`] = a[f] ?? "";
  }
}
for (const [planet, signs] of Object.entries(glossary.combinations)) {
  for (const [sign, text] of Object.entries(signs)) {
    manifest[`gloss.combo.${planet}.${sign}`] = text;
  }
}
for (const [asp, pairs] of Object.entries(glossary.aspect_combinations)) {
  for (const [p1, inner] of Object.entries(pairs)) {
    for (const [p2, text] of Object.entries(inner)) {
      manifest[`gloss.aspcombo.${asp}.${p1}.${p2}`] = text;
    }
  }
}
// House context appended to planet+sign / aspect combinations (natal-sources.js).
const HOUSE_CONTEXT = {
  1: "Na casa 1, isso aparece na postura, no corpo e na maneira de iniciar situações.",
  2: "Na casa 2, isso se mostra em dinheiro, posses, autoestima e critérios de valor.",
  3: "Na casa 3, isso se expressa em conversas, estudos básicos, deslocamentos e relações próximas.",
  4: "Na casa 4, isso ganha força no lar, na família, nas memórias e na vida privada.",
  5: "Na casa 5, isso aparece em criatividade, romances, prazer, filhos e projetos autorais.",
  6: "Na casa 6, isso entra na rotina, no trabalho diário, na saúde e nas responsabilidades práticas.",
  7: "Na casa 7, isso se aprende e se negocia em parcerias, acordos e relações a dois.",
  8: "Na casa 8, isso envolve intimidade, recursos compartilhados, perdas, confiança e mudanças profundas.",
  9: "Na casa 9, isso se amplia por estudos, viagens, crenças, ensino e visão de mundo.",
  10: "Na casa 10, isso fica visível na carreira, reputação, metas públicas e relação com autoridade.",
  11: "Na casa 11, isso se desenvolve em amizades, grupos, redes e planos para o futuro.",
  12: "Na casa 12, isso atua em bastidores, descanso, mundo interno, medos e formas de cuidado silencioso.",
};
for (const [n, text] of Object.entries(HOUSE_CONTEXT)) {
  manifest[`gloss.house.${n}`] = text;
}
manifest["gloss.tarot.intro"] = glossary.tarot.intro;
for (const [suit, info] of Object.entries(glossary.tarot.suits)) {
  manifest[`gloss.tarot.suit.${suit}.element`] = info.element;
  manifest[`gloss.tarot.suit.${suit}.description`] = info.description;
}
for (const [card, desc] of Object.entries(glossary.tarot.court_cards)) {
  manifest[`gloss.tarot.court.${card}`] = desc;
}
manifest["gloss.kabbalah.intro"] = glossary.kabbalah.intro;
for (const [name, sep] of Object.entries(glossary.kabbalah.sephiroth)) {
  manifest[`gloss.kabbalah.sep.${name}.title`] = sep.title;
  manifest[`gloss.kabbalah.sep.${name}.description`] = sep.description;
  manifest[`gloss.kabbalah.sep.${name}.pillar`] = sep.pillar;
  manifest[`gloss.kabbalah.sep.${name}.planet`] = sep.planet;
}
manifest["gloss.agath.intro"] = glossary.agathadaimon.intro;
for (const [suffix, meaning] of Object.entries(glossary.agathadaimon.suffixes ?? {})) {
  manifest[`gloss.agath.suffix.${suffix}`] = meaning;
}
manifest["gloss.tarot.intro"] = glossary.tarot.intro;
manifest["gloss.tarot.cuspal_rule"] = glossary.tarot.cuspal_rule ?? "";
for (const [i, angel] of glossary.angels.entries()) {
  manifest[`gloss.angel.${i}.virtue`] = angel.virtue;
  manifest[`gloss.angel.${i}.description`] = angel.description;
}
// ---- agathadaimon letter correspondences (shown as daimon letters) ----
const agath = JSON.parse(await readFile(DATA("natal-agathadaimon.json"), "utf8"));
for (const [letter, desc] of Object.entries(agath.correspondences)) {
  manifest[`agath.corr.${letter}`] = desc;
}

// ---- hermetic title parts (rank + suit compose the title per language) ----
const RANKS = { Rei: "king", Rainha: "queen", "Príncipe": "prince", Princesa: "princess" };
const SUITS = { "Bastões": "wands", Moedas: "coins", Espadas: "swords", "Taças": "cups" };
for (const [pt, key] of Object.entries(RANKS)) manifest[`hermetic.rank.${key}`] = pt;
manifest["template.hermetic_title"] = "{rank} de {suit}";
for (const [pt, key] of Object.entries(SUITS)) manifest[`hermetic.suit.${key}`] = pt;
manifest["hermetic.none"] = "Sem título hermético (grau não cuspal, entre 6° e 24°).";

// ---- composition templates + labels (natal-sources inline pt strings) ----
manifest["gloss.intro.traditional"] =
  "A <strong>Astrologia Tradicional</strong> divide o zodíaco em 12 signos "
  + "de 30°. Cada planeta manifesta-se segundo o signo em que se encontra, "
  + "a casa em que cai e os aspectos que forma com os outros pontos. A "
  + "interpretação abaixo combina o significado do planeta, do signo e da "
  + "combinação específica planeta+signo para cada ponto do mapa.";
manifest["gloss.intro.angels"] =
  "Os <strong>72 Anjos do Shem HaMephorash</strong> são as expressões "
  + "do Nome Divino na Cabala — 6 anjos por signo, um por cada intervalo "
  + "de 5° do zodíaco. Cada ponto do mapa cai no setor do seu anjo "
  + "regente, que influencia a expressão daquele planeta.";
manifest["label.house"] = "Casa";
manifest["label.hermetic"] = "Título Hermético";
manifest["label.angel"] = "Anjo Regente";
manifest["label.sephirah"] = "Sephirah";
manifest["label.virtue"] = "Virtude";
manifest["label.pillar"] = "Pilar";
manifest["label.planet"] = "Planeta";
manifest["daimon.point.sun"] = "Sol";
manifest["daimon.point.moon"] = "Lua";
manifest["daimon.point.asc"] = "Ascendente";
manifest["template.angel"] =
  "<strong>{angel}</strong> ({degrees} de {sign}). <em>Virtude:</em> {virtue}. {description}";
manifest["template.sephiroth"] =
  "<strong>{name}</strong> ({hebrew} — {title}). {description} <em>Pilar:</em> {pillar}. <em>Planeta:</em> {planet}.";
manifest["template.buildreading"] =
  "Com a situação “{question}”, {planet} fala {sign} — {planet_desc}, e o modo de {sign} é {sign_desc} O número {number} fecha a tiragem: {number_desc}";
manifest["oracle.wheel.planet"] = "planeta";
manifest["oracle.wheel.sign"] = "signo";
manifest["oracle.wheel.number"] = "número";


// ---- tarot feature data ----
const cards = JSON.parse(await readFile(DATA("cards.json"), "utf8")).tarot_cards;
cards.forEach((card, i) => {
  const slug = card.image_link.split("/").pop().replace(/\.jpg$/, "");
  manifest[`card.${slug}.name`] = card.name;
  manifest[`card.${slug}.desc`] = card.description;
});
const readings = JSON.parse(await readFile(DATA("readings.json"), "utf8")).reading_list;
for (const [type, spec] of Object.entries(readings)) {
  spec.questions.forEach((q, i) => {
    manifest[`reading.${type}.${i}`] = q;
  });
}

const SPREAD_LABELS = {
  "one-card": "Resposta para uma pergunta (1 carta)",
  "past-present-future": "Passado, Presente e Futuro (3 cartas)",
  "question-influence": "Pergunta, influência e conselho (3 cartas)",
  "spiritual-guidance": "Orientação Espiritual (3 cartas)",
  health: "Saúde (3 cartas)",
  decision: "Decisão (3 cartas)",
  finance: "Finanças (3 cartas)",
  "self-discovery": "Auto-Descoberta (3 cartas)",
  career: "Carreira (4 cartas)",
  relationship: "Relacionamento (4 cartas)",
  "celtic-cross": "Cruz Celta (10 cartas)",
  "astrological-mandala": "Mandala Astrológica (12 cartas)",
};
for (const [type, label] of Object.entries(SPREAD_LABELS)) {
  manifest[`reading.label.${type}`] = label;
}

// ---- sound frequency labels (sound.js select options) ----
const soundLabels = JSON.parse(await readFile(DATA("sound-labels.json"), "utf8"));
for (const [key, label] of Object.entries(soundLabels)) {
  manifest[`sound.label.${key}`] = label;
}

// ---- oracle dice (name + sentence) ----
const oraclePt = JSON.parse(await readFile(DATA("oracle-dice.json"), "utf8"));
oraclePt.forEach((wheel, w) => {
  wheel.forEach((item) => {
    manifest[`oracle.${w}.${item.name}`] = item.name;
    manifest[`oracle.${w}.${item.name}.desc`] = item.desc;
  });
});

await mkdir(path.join(ROOT, "data", "content"), { recursive: true });
await writeFile(
  path.join(ROOT, "data", "content", "manifest.json"),
  JSON.stringify(manifest, null, 1) + "\n",
);
const count = Object.keys(manifest).length;
console.log(`manifest: ${count} strings, ${JSON.stringify(manifest).length} bytes`);
