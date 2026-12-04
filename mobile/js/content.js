// Localized CONTENT (interpretive texts) on top of the chrome i18n (i18n.js).
// manifest.json is the canonical pt-BR surface; en.json / es.json translate it
// 1:1. c(id) falls back to the pt-BR original, so the engine output is
// byte-identical to the Python reference under the pt locale.
import manifest from "../data/content/manifest.json" with { type: "json" };
import en from "../data/content/en.json" with { type: "json" };
import es from "../data/content/es.json" with { type: "json" };
import { lang } from "./i18n.js";

const PACKS = { en, es };

export function c(id) {
  const pack = PACKS[lang];
  return (pack && pack[id]) ?? manifest[id] ?? id;
}

// Template fill for composed strings with {placeholders}.
export function cf(id, vars) {
  return c(id).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
}
