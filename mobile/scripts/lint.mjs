// Lint gates for the offline mobile app. Run: npm run lint (or node scripts/lint.mjs)
// Guards the classes of bug that already shipped once:
//   1. literal \uXXXX escapes in data/JS (rendered as text on device — the
//      "\uFE0E" oracle bug)
//   2. view modules missing the `render` export the router calls
//   3. i18n keys referenced by views missing from the pt-BR dictionary
//   4. content ids referenced statically missing from the manifest
//   5. tabbar anchors without a matching route
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);

async function walk(dir, ext, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "vendor" || entry.name === "www") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, ext, files);
    else if (entry.name.endsWith(ext)) files.push(full);
  }
  return files;
}
// 2. view modules export render
const viewFiles = [
  ...await walk(path.join(ROOT, "js", "views"), ".js"),
  ...["tarot.js", "sound.js", "natal.js", "oracle.js"].map((f) => path.join(ROOT, "js", f)),
];

// 1. literal \u escapes — only where they would be RENDERED as text: data
//    files and the user-facing view modules (engine regexes may use \uXXXX).
const escapeRe = /\\u[0-9a-fA-F]{4}/;
const userFacing = [
  ...(await walk(path.join(ROOT, "data"), ".json")),
  ...viewFiles,
];
for (const f of userFacing) {
  const text = await readFile(f, "utf8");
  const rel = path.relative(ROOT, f);
  const m = escapeRe.exec(text);
  if (m) {
    const line = text.slice(0, m.index).split("\n").length;
    fail(`${rel}:${line}: literal ${m[0]} escape (was rendered as text on device)`);
  }
}

// 2b. render export check
for (const f of viewFiles) {
  const mod = await import(f);
  if (typeof mod.render !== "function") {
    fail(`${path.relative(ROOT, f)}: missing export render(root) — router breaks on this route`);
  }
}

// 3+4. i18n keys and static content ids
const i18nSrc = await readFile(path.join(ROOT, "js", "i18n.js"), "utf8");
const dictMatch = i18nSrc.match(/'pt-BR': \{([\s\S]*?)\n  \},/);
if (!dictMatch) fail("i18n.js: cannot locate pt-BR dictionary block");
const ptKeys = new Set([...(dictMatch?.[1] ?? "").matchAll(/^\s{4}(\w+):/gm)].map((m) => m[1]));

const manifest = JSON.parse(await readFile(path.join(ROOT, "data", "content", "manifest.json"), "utf8"));
const manifestIds = new Set(Object.keys(manifest));

const viewSrcs = await Promise.all(viewFiles.map((f) => readFile(f, "utf8")));
const appSrc = await readFile(path.join(ROOT, "js", "app.js"), "utf8");
for (const f of viewFiles) {
  const src = viewSrcs[viewFiles.indexOf(f)];
  const rel = path.relative(ROOT, f);
  for (const key of [...src.matchAll(/\bt\('(\w+)'\)/g)].map((m) => m[1])) {
    if (!ptKeys.has(key)) fail(`${rel}: t('${key}') not in pt-BR dictionary`);
  }
  for (const id of [...src.matchAll(/\bc\('([\w.]+)'\)/g)].map((m) => m[1])) {
    if (!manifestIds.has(id)) fail(`${rel}: c('${id}') not in content manifest`);
  }
}

// 5. tabbar routes
const indexSrc = await readFile(path.join(ROOT, "index.html"), "utf8");
for (const route of [...indexSrc.matchAll(/data-route="([^"]+)"/g)].map((m) => m[1])) {
  if (!appSrc.includes(`'${route}':`)) fail(`index.html: tabbar route '${route}' has no entry in app.js routes`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`lint ok: ${viewFiles.length} views, ${ptKeys.size} i18n keys, ${manifestIds.size} content ids`);
