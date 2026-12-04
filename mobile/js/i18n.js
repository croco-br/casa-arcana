// Minimal i18n: pt-BR is the canonical user language (all content data is
// pt-BR); 'en' and 'es' translate the interface chrome. Language is detected
// from the device and remembered in localStorage.

export const DICT = {
  'pt-BR': {
    settings_title: 'Configurações',
    settings_lede: 'Ajuste o app para o seu gosto.',
    tab_settings: 'Config',
    tab_home: 'Índice', tab_tarot: 'Tarot', tab_sound: 'Som', tab_natal: 'Natal', tab_oracle: 'Oráculo',
    tabbar_aria: 'Navegação principal',
    error_route: 'Não foi possível abrir esta seção',
    home_tagline: 'Símbolos · Céu · Som',
    home_tarot: 'Tarot',
    home_tarot_desc: 'Tiragens guiadas sobre o baralho clássico de setenta e oito lâminas.',
    home_oracle: 'Oráculo astrológico',
    home_oracle_desc: 'Uma consulta simbólica a partir de três dados: momento, lugar e pergunta.',
    home_natal: 'Mapa natal',
    home_natal_desc: 'O céu do seu nascimento, calculado no próprio aparelho.',
    home_sound: 'Sons & frequências',
    home_sound_desc: 'Tons puros e batimentos para meditação e relaxamento.',
    open: 'Abrir',
    language: 'Idioma',
    // tarot
    tarot_title: 'Tarot',
    tarot_lede: 'Escolha uma tiragem e observe as cartas que surgirem.',
    tarot_pick: 'Escolha a leitura',
    tarot_draw: 'Sortear cartas',
    // sound
    sound_title: 'Som',
    sound_lede: 'Tons puros e batimentos, sintetizados no aparelho. Toque de novo para parar.',
    sound_freqs: 'Frequências',
    sound_freq: 'Frequência',
    sound_play: 'Tocar',
    sound_playing: 'Tocando',
    sound_play_more: 'Escolha outra ou toque de novo para parar.',
    sound_stopped: 'Som parado.',
    sound_no_audio: 'Áudio indisponível neste aparelho.',
    sound_no_freqs: 'Sem frequências para esta nota.',
    sound_chakras: 'Chakras',
    sound_chakras_img: 'Ilustração dos sete chakras, do coronário ao básico',
    sound_playing_note: 'Tocando',
    sound_play_switch: 'Toque em outro chakra para trocar.',
    sound_stopped_note: 'parado',
    sound_no_freqs_note: 'Sem frequências para',
    // oracle
    oracle_title: 'Oráculo Astrológico',
    oracle_lede: 'Três roda-globos: planeta, signo e número, cada um com sua sentença.',
    oracle_consult: 'A consulta',
    oracle_situation: 'A situação',
    oracle_placeholder: 'Sobre o que você quer consultar?',
    oracle_hint: 'Escreva a situação e gire os três oráculos.',
    oracle_go: 'Consultar',
    oracle_error_empty: 'Escreva a situação antes de consultar os oráculos.',
    oracle_spinning: 'Os oráculos giram…',
    oracle_again: 'Consulte de novo quantas vezes quiser.',
    // natal
    natal_title: 'Mapa natal',
    natal_lede: 'O céu de um momento específico, calculado no aparelho.',
    natal_name: 'Nome (opcional)',
    natal_date: 'Data de nascimento',
    natal_time: 'Hora local',
    natal_city: 'Cidade',
    natal_city_ph: 'Ex.: Campinas, São Paulo, Brasil',
    natal_method: 'Método',
    natal_calculate: 'Calcular',
    natal_city_error: 'Cidade não encontrada.',
    natal_calc_error: 'Não foi possível calcular o mapa.',
    natal_points: 'Pontos',
    natal_aspects: 'Aspectos',
    natal_interp: 'Interpretação',
    natal_house: 'Casa',
    natal_orb: 'orbe',
    natal_decan: 'decanato',
    natal_retrograde: 'retrógrado',
    natal_light: 'Luz',
    natal_shadow: 'Sombra',
    natal_integration: 'Integração',
    natal_angel: 'Anjo',
    natal_hermetic: 'Título hermético',
    natal_sephirah: 'Sephirah',
    natal_daimon: 'Agathadaimon',
    natal_daimon_missing: 'Daimon indisponível.',
    method_traditional: 'Tradicional',
    method_hermetic: 'Hermeticismo',
    method_angels: 'Anjos',
    method_sephiroth: 'Sephirah',
    method_agathadaimon: 'Agathadaimon',
    // elements & qualities
    el_fire: 'Fogo', el_earth: 'Terra', el_air: 'Ar', el_water: 'Água',
    q_cardinal: 'Cardeal', q_fixed: 'Fixo', q_mutable: 'Mutável',
    point_sun: 'Sol', point_moon: 'Lua', point_mercury: 'Mercúrio', point_venus: 'Vênus', point_mars: 'Marte',
    point_jupiter: 'Júpiter', point_saturn: 'Saturno', point_uranus: 'Urano', point_neptune: 'Netuno',
    point_pluto: 'Plutão', point_asc: 'Ascendente',
    asp_conjunction: 'Conjunção', asp_sextile: 'Sextil', asp_square: 'Quadratura', asp_trine: 'Trígono', asp_opposition: 'Oposição',
  },
  en: {
    settings_title: 'Settings',
    settings_lede: 'Tune the app to your liking.',
    tab_settings: 'Settings',
    tab_home: 'Home', tab_tarot: 'Tarot', tab_sound: 'Sound', tab_natal: 'Natal', tab_oracle: 'Oracle',
    error_route: 'Could not open this section',
    home_tagline: 'Symbols · Sky · Sound',
    home_tarot: 'Tarot',
    home_tarot_desc: 'Guided spreads on the classic seventy-eight-card deck.',
    home_oracle: 'Astrological oracle',
    home_oracle_desc: 'A symbolic reading from three dice: moment, place and question.',
    home_natal: 'Natal chart',
    home_natal_desc: 'Your birth sky, calculated on the device.',
    home_sound: 'Sounds & frequencies',
    home_sound_desc: 'Pure tones and binaural beats for meditation and relaxation.',
    open: 'Open',
    tabbar_aria: 'Main navigation',
    language: 'Language',
    tarot_title: 'Tarot',
    tarot_lede: 'Pick a spread and watch the cards appear.',
    tarot_pick: 'Choose the reading',
    tarot_draw: 'Draw cards',
    sound_title: 'Sound',
    sound_lede: 'Pure tones and beats, synthesized on the device. Tap again to stop.',
    sound_freqs: 'Frequencies',
    sound_freq: 'Frequency',
    sound_play: 'Play',
    sound_playing: 'Playing',
    sound_play_more: 'Pick another or tap again to stop.',
    sound_stopped: 'Sound stopped.',
    sound_no_audio: 'Audio unavailable on this device.',
    sound_no_freqs: 'No frequencies for this note.',
    sound_chakras: 'Chakras',
    sound_chakras_img: 'Illustration of the seven chakras, from crown to root',
    sound_playing_note: 'Playing',
    sound_play_switch: 'Tap another chakra to switch.',
    sound_stopped_note: 'stopped',
    sound_no_freqs_note: 'No frequencies for',
    oracle_title: 'Astrological Oracle',
    oracle_lede: 'Three wheels: planet, sign and number, each with its sentence.',
    oracle_consult: 'The consultation',
    oracle_situation: 'The situation',
    oracle_placeholder: 'What do you want to ask about?',
    oracle_hint: 'Write the situation and spin the three oracles.',
    oracle_go: 'Consult',
    oracle_error_empty: 'Write the situation before consulting the oracles.',
    oracle_spinning: 'The oracles are spinning…',
    oracle_again: 'Consult again as many times as you like.',
    natal_title: 'Natal chart',
    natal_lede: 'The sky of a specific moment, calculated on the device.',
    natal_name: 'Name (optional)',
    natal_date: 'Birth date',
    natal_time: 'Local time',
    natal_city: 'City',
    natal_city_ph: 'e.g. Campinas, São Paulo, Brazil',
    natal_method: 'Method',
    natal_calculate: 'Calculate',
    natal_city_error: 'City not found.',
    natal_calc_error: 'Could not calculate the chart.',
    natal_points: 'Points',
    natal_aspects: 'Aspects',
    natal_interp: 'Interpretation',
    natal_house: 'House',
    natal_orb: 'orb',
    natal_decan: 'decan',
    natal_retrograde: 'retrograde',
    natal_light: 'Light',
    natal_shadow: 'Shadow',
    natal_integration: 'Integration',
    natal_angel: 'Angel',
    natal_hermetic: 'Hermetic title',
    natal_sephirah: 'Sephirah',
    natal_daimon: 'Agathadaimon',
    natal_daimon_missing: 'Daimon unavailable.',
    method_traditional: 'Traditional',
    method_hermetic: 'Hermeticism',
    method_angels: 'Angels',
    method_sephiroth: 'Sephirah',
    method_agathadaimon: 'Agathadaimon',
    el_fire: 'Fire', el_earth: 'Earth', el_air: 'Air', el_water: 'Water',
    q_cardinal: 'Cardinal', q_fixed: 'Fixed', q_mutable: 'Mutable',
    point_sun: 'Sun', point_moon: 'Moon', point_mercury: 'Mercury', point_venus: 'Venus', point_mars: 'Mars',
    point_jupiter: 'Jupiter', point_saturn: 'Saturn', point_uranus: 'Uranus', point_neptune: 'Neptune',
    point_pluto: 'Pluto', point_asc: 'Ascendant',
    asp_conjunction: 'Conjunction', asp_sextile: 'Sextile', asp_square: 'Square', asp_trine: 'Trine', asp_opposition: 'Opposition',
  },
  es: {
    settings_title: 'Configuración',
    settings_lede: 'Ajusta la app a tu gusto.',
    tab_settings: 'Ajustes',
    tab_home: 'Índice', tab_tarot: 'Tarot', tab_sound: 'Sonido', tab_natal: 'Natal', tab_oracle: 'Oráculo',
    error_route: 'No se pudo abrir esta sección',
    home_tagline: 'Símbolos · Cielo · Sonido',
    home_tarot: 'Tarot',
    home_tarot_desc: 'Tiradas guiadas sobre la baraja clásica de setenta y ocho naipes.',
    home_oracle: 'Oráculo astrológico',
    home_oracle_desc: 'Una consulta simbólica a partir de tres dados: momento, lugar y pregunta.',
    home_natal: 'Carta natal',
    home_natal_desc: 'El cielo de tu nacimiento, calculado en el propio aparato.',
    home_sound: 'Sonidos & frecuencias',
    home_sound_desc: 'Tonos puros y batidos para meditación y relajación.',
    open: 'Abrir',
    tabbar_aria: 'Navegación principal',
    language: 'Idioma',
    tarot_title: 'Tarot',
    tarot_lede: 'Elige una tirada y observa las cartas que aparecen.',
    tarot_pick: 'Elige la lectura',
    tarot_draw: 'Sacar cartas',
    sound_title: 'Sonido',
    sound_lede: 'Tonos puros y batidos, sintetizados en el aparato. Toca de nuevo para parar.',
    sound_freqs: 'Frecuencias',
    sound_freq: 'Frecuencia',
    sound_play: 'Sonar',
    sound_playing: 'Sonando',
    sound_play_more: 'Elige otra o toca de nuevo para parar.',
    sound_stopped: 'Sonido parado.',
    sound_no_audio: 'Audio no disponible en este aparato.',
    sound_no_freqs: 'Sin frecuencias para esta nota.',
    sound_chakras: 'Chakras',
    sound_chakras_img: 'Ilustración de los siete chakras, de la coronilla a la raíz',
    sound_playing_note: 'Sonando',
    sound_play_switch: 'Toca otro chakra para cambiar.',
    sound_stopped_note: 'parado',
    sound_no_freqs_note: 'Sin frecuencias para',
    oracle_title: 'Oráculo Astrológico',
    oracle_lede: 'Tres rodas: planeta, signo y número, cada uno con su frase.',
    oracle_consult: 'La consulta',
    oracle_situation: 'La situación',
    oracle_placeholder: '¿Sobre qué quieres consultar?',
    oracle_hint: 'Escribe la situación y gira los tres oráculos.',
    oracle_go: 'Consultar',
    oracle_error_empty: 'Escribe la situación antes de consultar los oráculos.',
    oracle_spinning: 'Los oráculos giran…',
    oracle_again: 'Consulta otra vez cuantas veces quieras.',
    natal_title: 'Carta natal',
    natal_lede: 'El cielo de un momento específico, calculado en el aparato.',
    natal_name: 'Nombre (opcional)',
    natal_date: 'Fecha de nacimiento',
    natal_time: 'Hora local',
    natal_city: 'Ciudad',
    natal_city_ph: 'Ej.: Campinas, São Paulo, Brasil',
    natal_method: 'Método',
    natal_calculate: 'Calcular',
    natal_city_error: 'Ciudad no encontrada.',
    natal_calc_error: 'No se pudo calcular la carta.',
    natal_points: 'Puntos',
    natal_aspects: 'Aspectos',
    natal_interp: 'Interpretación',
    natal_house: 'Casa',
    natal_orb: 'orbe',
    natal_decan: 'decanato',
    natal_retrograde: 'retrógrado',
    natal_light: 'Luz',
    natal_shadow: 'Sombra',
    natal_integration: 'Integración',
    natal_angel: 'Ángel',
    natal_hermetic: 'Título hermético',
    natal_sephirah: 'Sephirah',
    natal_daimon: 'Agathadaimon',
    natal_daimon_missing: 'Daimon no disponible.',
    method_traditional: 'Tradicional',
    method_hermetic: 'Hermeticismo',
    method_angels: 'Ángeles',
    q_cardinal: 'Cardinal', q_fixed: 'Fijo', q_mutable: 'Mutable',
    point_sun: 'Sol', point_moon: 'Luna', point_mercury: 'Mercurio', point_venus: 'Venus', point_mars: 'Marte',
    point_jupiter: 'Júpiter', point_saturn: 'Saturno', point_uranus: 'Urano', point_neptune: 'Neptuno',
    point_pluto: 'Plutón', point_asc: 'Ascendente',
    asp_conjunction: 'Conjunción', asp_sextile: 'Sextil', asp_square: 'Cuadratura', asp_trine: 'Trígono', asp_opposition: 'Oposición',
    method_sephiroth: 'Sephirah',
    method_agathadaimon: 'Agathadaimon',
    el_fire: 'Fuego', el_earth: 'Tierra', el_air: 'Aire', el_water: 'Agua',
  },
};

export const LOCALES = ['pt-BR', 'en', 'es'];
export const LOCALE_LABELS = { 'pt-BR': 'Português (Brasil)', en: 'English', es: 'Español' };

const STORAGE_KEY = 'ca-lang';

function detect() {
  // Engine tests run under node and must match the pt-BR Python reference;
  // only real browser environments get device language detection.
  if (typeof window === "undefined") return "pt-BR";
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* not in a browser */ }
  if (saved && DICT[saved]) return saved;
  const nav = (navigator.language || "pt-BR").toLowerCase();
  if (nav.startsWith("pt")) return "pt-BR";
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("en")) return "en";
  return "pt-BR";
}

export let lang = detect();

export function setLocale(next) {
  if (!DICT[next]) return;
  lang = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* not in a browser */ }
}

export function t(key) {
  return DICT[lang][key] ?? DICT['pt-BR'][key] ?? key;
}

// kerykeion sign abbreviations -> localized names.
const SIGNS = {
  Ari: { 'pt-BR': 'Áries', en: 'Aries', es: 'Aries' },
  Tau: { 'pt-BR': 'Touro', en: 'Taurus', es: 'Tauro' },
  Gem: { 'pt-BR': 'Gêmeos', en: 'Gemini', es: 'Géminis' },
  Can: { 'pt-BR': 'Câncer', en: 'Cancer', es: 'Cáncer' },
  Leo: { 'pt-BR': 'Leão', en: 'Leo', es: 'Leo' },
  Vir: { 'pt-BR': 'Virgem', en: 'Virgo', es: 'Virgo' },
  Lib: { 'pt-BR': 'Libra', en: 'Libra', es: 'Libra' },
  Sco: { 'pt-BR': 'Escorpião', en: 'Scorpio', es: 'Escorpio' },
  Sag: { 'pt-BR': 'Sagitário', en: 'Sagittarius', es: 'Sagitario' },
  Cap: { 'pt-BR': 'Capricórnio', en: 'Capricorn', es: 'Capricornio' },
  Aqu: { 'pt-BR': 'Aquário', en: 'Aquarius', es: 'Acuario' },
  Pis: { 'pt-BR': 'Peixes', en: 'Pisces', es: 'Piscis' },
};

export function signName(abbrev) {
  return SIGNS[abbrev]?.[lang] ?? SIGNS[abbrev]?.['pt-BR'] ?? abbrev;
}

const ELEMENTS = {
  Fire: 'el_fire', Earth: 'el_earth', Air: 'el_air', Water: 'el_water',
};

export function elementName(value) {
  return value && ELEMENTS[value] ? t(ELEMENTS[value]) : value;
}

const QUALITIES = {
  Cardinal: 'q_cardinal', Fixed: 'q_fixed', Mutable: 'q_mutable',
};

export function qualityName(value) {
  return value && QUALITIES[value] ? t(QUALITIES[value]) : value;
}

const ASPECT_KEYS = {
  conjunction: 'asp_conjunction', sextile: 'asp_sextile', square: 'asp_square',
  trine: 'asp_trine', opposition: 'asp_opposition',
};

export function aspectName(key) {
  return key && ASPECT_KEYS[key] ? t(ASPECT_KEYS[key]) : key;
}

export function pointName(key) {
  return t(`point_${key}`);
}


// Country names from the platform's own CLDR data — no tables needed.
let _regions = null;
function regions() {
  if (!_regions) {
    try { _regions = new Intl.DisplayNames([lang], { type: 'region' }); }
    catch { _regions = null; }
  }
  return _regions;
}

export function countryName(cc) {
  if (!cc || cc.length !== 2) return cc || '';
  try { return regions().of(cc.toUpperCase()) || cc; }
  catch { return cc; }
}
