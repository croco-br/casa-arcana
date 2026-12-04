// Pure-JS port of the natal "sources" layer: offline geocoder (geocoder.py),
// sephiroth.py, hermetic.py, angels.py, agathadaimon.py, glossary.py +
// interpretation.py. All tables are hermetic data; charts are never mutated.
import citiesDb from "../data/natal-cities.json" with { type: "json" };
import glossary from "../data/natal-glossary.json" with { type: "json" };
import { c, cf } from "./content.js";
import { signName } from "./i18n.js";
import agathadaimonData from "../data/natal-agathadaimon.json" with { type: "json" };

export { glossary as GLOSSARY };

// ================================================================== geocoder

const DEGREE_RE = /[\u0300-\u036f]/g; // combining diacritics

export function normalizeKey(s) {
  return String(s).normalize("NFD").replace(DEGREE_RE, "").toLowerCase();
}

function cityDisplay(name, cc) {
  const country = citiesDb.countries[cc] || cc;
  return `${name}, ${country}`;
}
let _cityIndex = null;

function cityIndex() {
  if (!_cityIndex) {
    _cityIndex = new Map();
    for (const [name, cc, tz, lat, lon] of citiesDb.cities) {
      const norm = normalizeKey(cityDisplay(name, cc));
      if (!_cityIndex.has(norm)) {
        _cityIndex.set(norm, { name, cc, tz, lat, lon });
      }
    }
  }
  return _cityIndex;
}

export function resolveLocation(city) {
  const demo = citiesDb.demo[city];
  if (demo) return [demo.lat, demo.lon, demo.tz];

  const hit = cityIndex().get(normalizeKey(city));
  if (!hit) throw new Error("Não foi possível localizar a cidade informada.");
  return [hit.lat, hit.lon, hit.tz];
}

// Up to ~8 case/diacritic-insensitive substring matches over the cities DB;
// every returned string is accepted by resolveLocation. Used for <datalist>.
resolveLocation.suggest = async function suggest(query) {
  const q = normalizeKey(query ?? "");
  if (!q) return [];
  const out = new Map();
  for (const [name, cc, tz, lat, lon] of citiesDb.cities) {
    if (out.size >= 8) break;
    const disp = cityDisplay(name, cc);
    if (normalizeKey(disp).includes(q)) out.set(disp, true);
  }
  return [...out.keys()];
};

// ================================================================= sephiroth

const DECAN_SEPHIROTH = {
  Cardinal: ["Chockmah", "Binah", "Chesed"],
  Fixed: ["Geburah", "Tiferet", "Netzach"],
  Mutable: ["Hod", "Yesod", "Malkuth"],
};

const TRADITIONAL_SEPHIROTH = {
  sun: "Tiferet", moon: "Yesod", mercury: "Hod", venus: "Netzach",
  mars: "Geburah", jupiter: "Chesed", saturn: "Binah", uranus: "Chockmah",
  neptune: "Kether", pluto: "Daath", asc: "Malkuth",
};

export function decanIndex(position) {
  return Math.min(Math.floor(position / 10), 2);
}

export function sephirahByDecan(quality, position) {
  const table = DECAN_SEPHIROTH[quality];
  if (!table) return "Unknown";
  return table[decanIndex(position)];
}

export function sephirahTraditional(pointName) {
  return TRADITIONAL_SEPHIROTH[pointName] ?? "Unknown";
}

// ================================================================== hermetic

// Titles are stored as parts so each language composes its own word order
// ("Rainha de Bastões" / "Queen of Wands" / "Reina de Bastos").
const HERMETIC_EARLY = {
  Ari: ["queen", "wands"], Tau: ["prince", "coins"], Gem: ["king", "swords"],
  Can: ["queen", "cups"], Leo: ["prince", "wands"], Vir: ["king", "coins"],
  Lib: ["queen", "swords"], Sco: ["prince", "cups"], Sag: ["king", "wands"],
  Cap: ["queen", "coins"], Aqu: ["prince", "swords"], Pis: ["king", "cups"],
};
const HERMETIC_LATE = {
  Ari: ["prince", "coins"], Tau: ["king", "swords"], Gem: ["queen", "cups"],
  Can: ["prince", "wands"], Leo: ["king", "coins"], Vir: ["queen", "swords"],
  Lib: ["prince", "cups"], Sco: ["king", "wands"], Sag: ["queen", "coins"],
  Cap: ["prince", "swords"], Aqu: ["king", "cups"], Pis: ["queen", "wands"],
};

export function hermeticParts(sign, pos) {
  if (pos <= 5) return HERMETIC_EARLY[sign] ?? null;
  if (pos >= 25) return HERMETIC_LATE[sign] ?? null;
  return null;
}

export function hermeticTitle(sign, pos) {
  const parts = hermeticParts(sign, pos);
  if (!parts) return null;
  return cf("template.hermetic_title", {
    rank: c(`hermetic.rank.${parts[0]}`),
    suit: c(`hermetic.suit.${parts[1]}`),
  });
}


// ==================================================================== angels

const ANGELS_BY_BIN = {
  Ari: ["Vehuiah", "Jeliel", "Sitael", "Elemiah", "Mahasiah", "Lelahel"],
  Tau: ["Achaiah", "Cahethel", "Haziel", "Aladiah", "Laoviah", "Hahahiah"],
  Gem: ["Yesalel", "Mebahel", "Hariel", "Hekamiah", "Lauviah", "Caliel"],
  Can: ["Leuviah", "Pahaliah", "Nelchael", "Ieiaiel", "Melahel", "Haheuiah"],
  Leo: ["Nith-Haiah", "Haaiah", "Ierathel", "Seheiah", "Reyel", "Omael"],
  Vir: ["Lecabel", "Vasahiah", "Iehuiah", "Lehaiah", "Chavakiah", "Menadel"],
  Lib: ["Aniel", "Haamiah", "Rehael", "Ieiazel", "Hahahel", "Mikael"],
  Sco: ["Veuliah", "Yelaiah", "Sealiah", "Ariel", "Asaliah", "Mihael"],
  Sag: ["Vehuel", "Daniel", "Hahasiah", "Imamiah", "Nanael", "Nithael"],
  Cap: ["Mebaiah", "Poiel", "Nemamiah", "Ieialel", "Harahel", "Mitzrael"],
  Aqu: ["Umabel", "Iah-Hel", "Anauel", "Mehiel", "Damabiah", "Manakel"],
  Pis: ["Ayel", "Habuhiah", "Rochel", "Yabamiah", "Haiaiel", "Mumiah"],
};

export function angelBin(position) {
  return Math.min(Math.floor(position / 5), 5);
}

export function angelFor(sign, position) {
  const bin = angelBin(position);
  const name = (ANGELS_BY_BIN[sign] || [])[bin];
  if (!name) return null;
  return glossary.angels.find(
    (a) => a.sign === sign && a.bin === bin,
  ) ?? null;
}

// ======================================================== chart enrichment
//
// Python returns a deep-copied Chart; these return fresh point objects and
// never mutate the input chart.

export function enrichHermetic(chart) {
  const points = {};
  for (const [key, p] of Object.entries(chart.points)) {
    points[key] = { ...p, hermetic_title: hermeticTitle(p.sign, p.position) };
  }
  return { ...chart, points };
}

export function enrichAngels(chart) {
  const points = {};
  for (const [key, p] of Object.entries(chart.points)) {
    const angel = angelFor(p.sign, p.position);
    points[key] = { ...p, angel: angel ? `${p.sign} (${angel.angel})` : null };
  }
  return { ...chart, points };
}

// ================================================================ agathadaimon

const HEBREW_UNICODE = agathadaimonData.unicode;
const LETTER_CORRESPONDENCES = agathadaimonData.correspondences;
const HEBREW_LETTERS = agathadaimonData.letters;

function hebrewLetter(sign, position) {
  return HEBREW_LETTERS[`${sign}_${Math.floor(position)}`] ?? null;
}

export function enrichAgathadaimon(chart) {
  const sunLetter = hebrewLetter(chart.points.sun.sign, chart.points.sun.position);
  const moonLetter = hebrewLetter(chart.points.moon.sign, chart.points.moon.position);
  const ascLetter = hebrewLetter(chart.points.asc.sign, chart.points.asc.position);

  const hour = parseInt(String(chart.birth.time).split(":")[0], 10);
  const suffix = hour >= 6 && hour <= 18 ? "El" : "Iah";

  const name = `${sunLetter}-${moonLetter}-${ascLetter}-${suffix}`;
  const hebrew = (
    HEBREW_UNICODE[sunLetter] + HEBREW_UNICODE[moonLetter]
    + HEBREW_UNICODE[ascLetter] + HEBREW_UNICODE[suffix]
  );
  const meaning = [
    c(`agath.corr.${sunLetter}`),
    c(`agath.corr.${moonLetter}`),
    c(`agath.corr.${ascLetter}`),
  ].join(" ");

  const letters = [
    { point: c("daimon.point.sun"), letter: sunLetter, hebrew: HEBREW_UNICODE[sunLetter], description: c(`agath.corr.${sunLetter}`) },
    { point: c("daimon.point.moon"), letter: moonLetter, hebrew: HEBREW_UNICODE[moonLetter], description: c(`agath.corr.${moonLetter}`) },
    { point: c("daimon.point.asc"), letter: ascLetter, hebrew: HEBREW_UNICODE[ascLetter], description: c(`agath.corr.${ascLetter}`) },
  ];

  return {
    name, hebrew_letter: hebrew, meaning, description: meaning,
    letters, suffix,
  };
}

// ============================================================ interpretation

const ASPECT_DEFS = [
  { key: "conjunction", angle: 0, orb: 8 },
  { key: "sextile", angle: 60, orb: 5 },
  { key: "square", angle: 90, orb: 6 },
  { key: "trine", angle: 120, orb: 7 },
  { key: "opposition", angle: 180, orb: 8 },
];

const SIGN_PT = {
  Ari: "Áries", Tau: "Touro", Gem: "Gêmeos", Can: "Câncer",
  Leo: "Leão", Vir: "Virgem", Lib: "Libra", Sco: "Escorpião",
  Sag: "Sagitário", Cap: "Capricórnio", Aqu: "Aquário", Pis: "Peixes",
};

const HOUSE_NUMBERS = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6,
  seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12,
};
const HOUSE_COMBINATION_CONTEXT = {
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

export function houseNumber(house) {
  if (!house || house === "None") return "";
  const normalized = String(house).toLowerCase().replace(/_/g, " ").trim();
  const name = normalized.endsWith(" house")
    ? normalized.slice(0, -" house".length)
    : normalized;
  return String(HOUSE_NUMBERS[name] ?? house);
}

export function circularSeparation(a, b) {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
}

export function computeAspects(points) {
  const names = Object.keys(points);
  const out = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const pa = points[names[i]];
      const pb = points[names[j]];
      const sep = circularSeparation(pa.lon, pb.lon);
      for (const asp of ASPECT_DEFS) {
        const d = Math.abs(sep - asp.angle);
        if (d <= asp.orb) {
          const info = glossary.aspects[asp.key];
          const comboA = (glossary.aspect_combinations[asp.key]?.[names[i]]?.[names[j]]) ?? "";
          const comboB = (glossary.aspect_combinations[asp.key]?.[names[j]]?.[names[i]]) ?? "";
          out.push({
            a: names[i], b: names[j], aspect: asp.key,
            aspect_name: c(`gloss.aspect.${asp.key}.name`), aspect_glyph: info.glyph,
            harmony: info.harmony, orb: round2(d),
            description: c(`gloss.aspect.${asp.key}.description`),
            light: info.light ?? "", shadow: info.shadow ?? "",
            integration: info.integration ?? "",
            a_interpretation: comboA, b_interpretation: comboB,
          });
          break;
        }
      }
    }
  }
  return out;
}

function round2(x) {
  return Math.round(x * 100) / 100;
}

function combinationWithHouse(description, house) {
  const context = HOUSE_COMBINATION_CONTEXT[houseNumber(house)];
  return context ? `${description}\n${context}` : description;
}

function courtCardInfo(title) {
  if (!title) return null;
  const parts = String(title).split(" de ");
  if (parts.length !== 2) return null;
  const [card, suit] = parts;
  const suitInfo = glossary.tarot.suits[suit] ?? {};
  return {
    card, suit,
    suit_element: suitInfo.element ?? "",
    suit_description: suitInfo.description ?? "",
    court_description: glossary.tarot.court_cards[card] ?? "",
  };
}

function methodIntro(method) {
  if (method === "kabbalah" || method === "sephiroth") return c("gloss.kabbalah.intro");
  if (method === "hermetic") return c("gloss.tarot.intro");
  if (method === "angels") return c("gloss.intro.angels");
  if (method === "agathadaimon") return c("gloss.agath.intro");
  return c("gloss.intro.traditional");
}

function pointMethodLayer(method, point) {
  const layer = { label: "", text: "" };
  if (method === "traditional") {
    const house = point.house;
    if (house && house !== "None") {
      layer.label = c("label.house");
      layer.text = houseNumber(house);
    }
  } else if (method === "hermetic") {
    layer.label = c("label.hermetic");
    const title = point.hermetic_title;
    const info = title ? courtCardInfo(title) : null;
    layer.text = info
      ? `<strong>${title}</strong>. ${info.court_description} ${info.suit_description}`
      : c("hermetic.none");
  } else if (method === "angels") {
    layer.label = c("label.angel");
    const angel = angelFor(point.sign, point.position);
    const idx = angel ? glossary.angels.indexOf(angel) : -1;
    layer.text = angel
      ? cf("template.angel", {
          angel: angel.angel,
          degrees: angel.degrees,
          sign: signName(angel.sign),
          virtue: c(`gloss.angel.${idx}.virtue`),
          description: c(`gloss.angel.${idx}.description`),
        })
      : "—";
  } else if (method === "sephiroth") {
    layer.label = c("label.sephirah");
    const sepName = point.sephirah_traditional;
    const sep = glossary.kabbalah.sephiroth[sepName];
    layer.text = sep
      ? cf("template.sephiroth", {
          name: sepName,
          hebrew: sep.hebrew ?? "",
          title: c(`gloss.kabbalah.sep.${sepName}.title`),
          description: c(`gloss.kabbalah.sep.${sepName}.description`),
          pillar: c(`gloss.kabbalah.sep.${sepName}.pillar`),
          planet: c(`gloss.kabbalah.sep.${sepName}.planet`),
        })
      : "—";
  }
  return layer;
}

export function composeInterpretation(chart, method, daimon = null) {
  const points = chart.points ?? {};
  const pointInterps = [];
  for (const [key, p] of Object.entries(points)) {
    const planet = glossary.planets[key] ?? {};
    const sign = glossary.signs[p.sign] ?? {};
    const combination = combinationWithHouse(
      (glossary.combinations[key]?.[p.sign]) ?? "",
      p.house,
    );
    const layer = pointMethodLayer(method, p);
    pointInterps.push({
      key,
      name: c(`gloss.planet.${key}.name`) || key,
      glyph: planet.glyph ?? "",
      title: c(`gloss.planet.${key}.title`),
      planet_description: c(`gloss.planet.${key}.description`),
      planet_light: c(`gloss.planet.${key}.light`),
      planet_shadow: c(`gloss.planet.${key}.shadow`),
      planet_integration: c(`gloss.planet.${key}.integration`),
      sign_name: c(`gloss.sign.${p.sign}.name`) || p.sign || "",
      sign_glyph: sign.glyph ?? "",
      sign_description: sign.description ?? "",
      sign_light: sign.light ?? "",
      sign_shadow: sign.shadow ?? "",
      sign_integration: sign.integration ?? "",
      sign_element: sign.element ?? "",
      sign_quality: sign.quality ?? "",
      sign_ruler: sign.ruler ?? "",
      position: p.position,
      lon: p.lon,
      retrograde: p.retrograde ?? false,
      combination,
      method_label: layer.label,
      method_text: layer.text,
    });
  }

  const aspects = computeAspects(points);

  let agathadaimonSection = null;
  if (method === "agathadaimon" && daimon != null) {
    const suffix = daimon.suffix ?? "";
    agathadaimonSection = {
      name: daimon.name ?? "",
      hebrew_letter: daimon.hebrew_letter ?? "",
      suffix,
      suffix_meaning: glossary.agathadaimon.suffixes[suffix] ?? "",
      letters: (daimon.letters ?? []).map((entry) => ({
        point: entry.point ?? "", letter: entry.letter ?? "",
        hebrew: entry.hebrew ?? "", description: entry.description ?? "",
      })),
    };
  }

  return {
    method,
    method_intro: methodIntro(method),
    points: pointInterps,
    aspects,
    agathadaimon: agathadaimonSection,
  };
}

export function asDict() {
  return glossary;
}
