#!/usr/bin/env node
// Development-only machine translation of js/i18n.js (spec section 6).
//
//   npm run translate                 # translate new/changed keys into en, km, lo, uk
//   npm run translate -- --all        # retranslate every key
//   npm run translate -- --lang=lo,km # only some locales
//   npm run translate -- --dry-run    # show what would be translated, call nothing
//   npm run translate -- --provider=mymemory   # force the fallback provider
//
// Provider: Google Translate via your Google Apps Script Web App (APPS_SCRIPT_URL in .env).
// Fallback: MyMemory (no key; ~5,000 chars/day anonymous, more with MYMEMORY_EMAIL).
// Never runs in CI (DEP-6). The deployed site makes no API calls (TR-4).
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  ROOT, SOURCE_LNG, TARGET_LNGS, readResources, writeResources,
  flatten, unflattenLike, placeholders,
} from "./lib/resources.js";

// ---------------------------------------------------------------------------
// Keys copied verbatim from "vi" instead of translated: personal names,
// product names, brand words. Add to this list as members add projects.
const KEEP_AS_IS = [
  /\.name$/,                                        // people's names
  /^common\.nav\.(brand|bannavong|kimheng|dat)$/,   // brand + names in nav
  /^common\.contact\.(github|linkedin)$/,           // brand names
  /^index\.hero\.eyebrow$/,                         // course code
  /^bannavong\.projects\.(laotypo|kadaan)\.title$/, // product names
];

const SNAPSHOT_FILE = path.join(ROOT, "scripts", "translation-source.json");
const OVERRIDES_FILE = path.join(ROOT, "scripts", "overrides.json");
const BATCH_SIZE = 40;

// ---------------------------------------------------------------------------
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
await loadDotEnv(path.join(ROOT, ".env"));

const targets = args.lang ? String(args.lang).split(",").map((s) => s.trim()) : TARGET_LNGS;
for (const t of targets) {
  if (!TARGET_LNGS.includes(t)) die(`Unknown target locale "${t}". Allowed: ${TARGET_LNGS.join(", ")}`);
}

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL?.trim();
const APPS_SCRIPT_TOKEN = process.env.APPS_SCRIPT_TOKEN?.trim();
const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL?.trim();
let provider = args.provider || (APPS_SCRIPT_URL ? "apps-script" : "mymemory");
if (provider === "apps-script" && !APPS_SCRIPT_URL) die("APPS_SCRIPT_URL is not set. Copy .env.example to .env and fill it in.");

// ---------------------------------------------------------------------------
const resources = await readResources();
const viShape = resources[SOURCE_LNG].translation;
const vi = flatten(viShape);
// Per locale: the vi text each key had when it was last translated into that locale.
// Per-locale so that `--lang=lo` does not mark changed keys as done for en/km/uk too.
const snapshot = await readJson(SNAPSHOT_FILE, {});
const overrides = await readJson(OVERRIDES_FILE, {});

const changedInSource = Object.keys(vi).filter((k) => targets.some((l) => snapshot[l]?.[k] !== vi[k]));
console.log(`Source "${SOURCE_LNG}": ${Object.keys(vi).length} keys, ${changedInSource.length} new/changed since last run.`);
console.log(`Provider: ${provider}${args["dry-run"] ? " (dry run)" : ""}\n`);

let totalChars = 0;
for (const lng of targets) {
  const existing = flatten(resources[lng]?.translation);
  const result = {};
  const todo = [];
  const failed = new Set();

  for (const key of Object.keys(vi)) {
    if (KEEP_AS_IS.some((re) => re.test(key))) { result[key] = vi[key]; continue; }
    const needs = args.all || !(key in existing) || snapshot[lng]?.[key] !== vi[key];
    if (needs) todo.push(key);
    else result[key] = existing[key];
  }

  const chars = todo.reduce((n, k) => n + vi[k].length, 0);
  totalChars += chars;
  console.log(`[${lng}] ${todo.length} key(s) to translate (${chars} chars)`);

  if (todo.length && !args["dry-run"]) {
    const translated = await translateAll(todo.map((k) => vi[k]), lng);
    todo.forEach((key, i) => {
      let out = translated[i];
      const want = placeholders(vi[key]).join(" ");
      if (placeholders(out).join(" ") !== want) {
        console.warn(`  ⚠ ${key}: placeholders changed by MT ("${out}"); keeping source text, please fix via overrides.json`);
        out = vi[key];
        failed.add(key); // retried on the next run
      }
      result[key] = out;
    });
  } else if (args["dry-run"]) {
    for (const key of todo) result[key] = existing[key] ?? vi[key];
  }

  // Reviewer corrections always win and are never overwritten (TR-7).
  for (const [key, value] of Object.entries(overrides[lng] ?? {})) {
    if (!(key in vi)) continue;
    result[key] = value;
    // The source changed since this locale was last translated: the reviewer's fix may no longer match it.
    if (todo.includes(key) && snapshot[lng]) console.warn(`  ⚠ ${key}: vi text changed; check the ${lng} override in overrides.json`);
  }

  resources[lng] = { translation: unflattenLike(viShape, result) };
  if (!args["dry-run"]) {
    snapshot[lng] = Object.fromEntries(Object.keys(vi).filter((k) => !failed.has(k)).map((k) => [k, vi[k]]));
  }
}

if (args["dry-run"]) {
  console.log(`\nDry run: ${totalChars} chars would be sent. Nothing written.`);
  process.exit(0);
}

await writeResources(resources);
await writeFile(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
console.log(`\n✔ Wrote js/i18n.js (${targets.join(", ")}). Run \`npm run check\` and review the diff before committing.`);

// ===========================================================================
// Providers

async function translateAll(texts, target) {
  if (provider === "apps-script") {
    try {
      const out = [];
      for (let i = 0; i < texts.length; i += BATCH_SIZE) {
        out.push(...(await appsScriptBatch(texts.slice(i, i + BATCH_SIZE), target)));
        process.stdout.write(`  ${Math.min(i + BATCH_SIZE, texts.length)}/${texts.length}\r`);
      }
      process.stdout.write("\n");
      return out;
    } catch (err) {
      console.warn(`  ⚠ Apps Script failed (${err.message}). Falling back to MyMemory.`);
      provider = "mymemory";
    }
  }
  const out = [];
  for (const [i, text] of texts.entries()) {
    out.push(await myMemory(text, target));
    process.stdout.write(`  ${i + 1}/${texts.length}\r`);
    await sleep(300);
  }
  process.stdout.write("\n");
  return out;
}

// Google Translate via Apps Script (scripts/apps-script/Code.gs).
// Placeholders are wrapped in <span translate="no"> and sent as HTML so Google leaves them alone (TR-5).
async function appsScriptBatch(texts, target) {
  const wrapped = texts.map((t) =>
    escapeHtml(t).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, '<span translate="no">{{$1}}</span>'),
  );
  const body = JSON.stringify({ source: SOURCE_LNG, target, texts: wrapped, html: true, token: APPS_SCRIPT_TOKEN });
  const data = await withRetry(async () => {
    // Apps Script answers POST with a 302 to googleusercontent.com; fetch follows it.
    const res = await fetch(APPS_SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    const text = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let json;
    try { json = JSON.parse(text); } catch { throw new Error("response is not JSON — is the Web App deployed with access 'Anyone'?"); }
    if (!json.ok) {
      throw new Error(json.error || "response has no \"ok\" field: the deployed Code.gs is not scripts/apps-script/Code.gs; paste it and deploy a new version");
    }
    return json;
  });
  if (!Array.isArray(data.translations) || data.translations.length !== texts.length) {
    throw new Error("unexpected response shape");
  }
  return data.translations.map((t) =>
    unescapeHtml(String(t).replace(/<span[^>]*translate="no"[^>]*>\s*(\{\{[^}]+\}\})\s*<\/span>/gi, "$1")).trim(),
  );
}

// MyMemory fallback. Placeholders are swapped for opaque tokens and restored.
async function myMemory(text, target) {
  const ph = [];
  const masked = text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m) => `__${ph.push(m) - 1}__`);
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", masked);
  url.searchParams.set("langpair", `${SOURCE_LNG}|${target}`);
  if (MYMEMORY_EMAIL) url.searchParams.set("de", MYMEMORY_EMAIL);
  const json = await withRetry(async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const j = await res.json();
    if (j.responseStatus !== 200 && j.responseStatus !== "200") throw new Error(`MyMemory: ${j.responseDetails}`);
    return j;
  });
  return unescapeHtml(json.responseData.translatedText).replace(/__\s*(\d+)\s*__/g, (_, i) => ph[+i] ?? "");
}

// ===========================================================================
// Utilities

async function withRetry(fn, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (err) {
      if (i >= tries) throw err;
      await sleep(1000 * i);
    }
  }
}
function escapeHtml(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function unescapeHtml(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function die(msg) { console.error(`✖ ${msg}`); process.exit(1); }
async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch (err) {
    if (err.code === "ENOENT") return fallback;
    die(`${path.relative(ROOT, file)} is not valid JSON: ${err.message}`);
  }
}
async function loadDotEnv(file) {
  let text;
  try { text = await readFile(file, "utf8"); } catch { return; }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m || line.trim().startsWith("#")) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, "$2");
    if (!(m[1] in process.env)) process.env[m[1]] = value;
  }
}
