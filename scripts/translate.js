#!/usr/bin/env node
// Development-only machine translation of js/i18n.js (spec section 6).
//
//   npm run translate                         # translate new/changed keys into en, km, lo, uk
//   npm run translate -- --all                # retranslate every key
//   npm run translate -- --lang=lo,km         # only some locales
//   npm run translate -- --dry-run            # show what would be translated, call nothing
//   npm run translate -- --provider=mymemory  # force the fallback provider
//
// For each target locale, every "vi" key ends up as one of:
//   1. KEEP_AS_IS     → copied from vi (names, brands)
//   2. unchanged      → existing translation kept (vi text same as last run)
//   3. todo           → sent to the translator
//   4. override       → reviewer fix from scripts/overrides.json, always wins
//
// Provider: Google Translate via your Apps Script Web App (APPS_SCRIPT_URL in .env).
// Fallback: MyMemory (no key; ~5,000 chars/day anonymous, more with MYMEMORY_EMAIL).
// Provider code is in scripts/lib/providers.js.
// Never runs in CI (DEP-6). The deployed site makes no API calls (TR-4).
import { readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import path from "node:path";
import {
  ROOT, SOURCE_LNG, TARGET_LNGS, readResources, writeResources,
  flatten, unflattenLike, placeholders,
} from "./lib/resources.js";
import { createTranslator } from "./lib/providers.js";

// ---------------------------------------------------------------------------
// Settings you may edit

// Keys copied verbatim from "vi" instead of translated: personal names,
// product names, brand words. Add to this list as members add projects.
const KEEP_AS_IS = [
  /\.name$/,                                        // people's names
  /^common\.nav\.(brand|bannavong|kimheng|dat)$/,   // brand + names in nav
  /^common\.contact\.(github|linkedin)$/,           // brand names
  /^index\.hero\.eyebrow$/,                         // course code
  /^bannavong\.projects\.\w+\.title$/,              // project names
  /^kimheng\.projects\.\w+\.title$/,                // project names
];

// vi text each key had when it was last translated, per locale (decides what is "changed").
const SNAPSHOT_FILE = path.join(ROOT, "scripts", "translation-source.json");
// Reviewer corrections: { "lo": { "some.key": "fixed text" } }.
const OVERRIDES_FILE = path.join(ROOT, "scripts", "overrides.json");

// ---------------------------------------------------------------------------
// Main

const options = readOptions();
const translate = createTranslator(options);

const resources = await readResources();
const viShape = resources[SOURCE_LNG].translation;
const vi = flatten(viShape);
const snapshot = await readJson(SNAPSHOT_FILE, {});
const overrides = await readJson(OVERRIDES_FILE, {});

const changed = Object.keys(vi).filter((key) => options.targets.some((lng) => snapshot[lng]?.[key] !== vi[key]));
console.log(`Source "${SOURCE_LNG}": ${Object.keys(vi).length} keys, ${changed.length} new/changed since last run.`);
console.log(`Provider: ${options.provider}${options.dryRun ? " (dry run)" : ""}\n`);

let totalChars = 0;
for (const lng of options.targets) {
  const existing = flatten(resources[lng]?.translation);
  const { result, todo } = planLocale(lng, existing);

  const chars = todo.reduce((n, key) => n + vi[key].length, 0);
  totalChars += chars;
  console.log(`[${lng}] ${todo.length} key(s) to translate (${chars} chars)`);

  let failed = new Set();
  if (options.dryRun) {
    for (const key of todo) result[key] = existing[key] ?? vi[key];
  } else if (todo.length) {
    const translated = await translateKeys(todo, lng);
    Object.assign(result, translated.result);
    failed = translated.failed;
  }

  applyOverrides(lng, result, todo);
  resources[lng] = { translation: unflattenLike(viShape, result) };
  if (!options.dryRun) snapshot[lng] = snapshotOf(failed);
}

if (options.dryRun) {
  console.log(`\nDry run: ${totalChars} chars would be sent. Nothing written.`);
} else {
  await writeResources(resources);
  await writeFile(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  console.log(`\n✔ Wrote js/i18n.js (${options.targets.join(", ")}). Run \`npm run check\` and review the diff before committing.`);
}

// ---------------------------------------------------------------------------
// Steps

/** Split vi keys into ready values (`result`) and keys that need translating (`todo`). */
function planLocale(lng, existing) {
  const result = {};
  const todo = [];
  for (const key of Object.keys(vi)) {
    const keepAsIs = KEEP_AS_IS.some((re) => re.test(key));
    const isNew = !(key in existing);
    const viChanged = snapshot[lng]?.[key] !== vi[key];

    if (keepAsIs) result[key] = vi[key];
    else if (options.all || isNew || viChanged) todo.push(key);
    else result[key] = existing[key];
  }
  return { result, todo };
}

/** Translate `keys`. If MT broke a {{placeholder}}, keep the vi text and mark the key failed. */
async function translateKeys(keys, lng) {
  const texts = await translate(keys.map((key) => vi[key]), lng);
  const result = {};
  const failed = new Set(); // left out of the snapshot, so they are retried next run

  keys.forEach((key, i) => {
    if (placeholders(texts[i]).join(" ") === placeholders(vi[key]).join(" ")) {
      result[key] = texts[i];
    } else {
      console.warn(`  ⚠ ${key}: placeholders changed by MT ("${texts[i]}"); keeping source text, please fix via overrides.json`);
      result[key] = vi[key];
      failed.add(key);
    }
  });
  return { result, failed };
}

/** Reviewer corrections always win and are never overwritten (TR-7). */
function applyOverrides(lng, result, todo) {
  for (const [key, value] of Object.entries(overrides[lng] ?? {})) {
    if (!(key in vi)) continue; // check-keys warns about these
    result[key] = value;
    // vi changed since this locale was last translated: the fix may no longer match it.
    if (todo.includes(key) && snapshot[lng]) {
      console.warn(`  ⚠ ${key}: vi text changed; check the ${lng} override in overrides.json`);
    }
  }
}

/** The vi text of every key that translated fine, to compare against next run. */
function snapshotOf(failed) {
  return Object.fromEntries(Object.keys(vi).filter((key) => !failed.has(key)).map((key) => [key, vi[key]]));
}

// ---------------------------------------------------------------------------
// Setup

/** Read command-line flags and .env into one options object. Exits on bad input. */
function readOptions() {
  let flags;
  try {
    ({ values: flags } = parseArgs({
      options: {
        all: { type: "boolean", default: false },
        "dry-run": { type: "boolean", default: false },
        lang: { type: "string" },
        provider: { type: "string" },
      },
    }));
  } catch (err) {
    die(err.message);
  }
  loadDotEnv(path.join(ROOT, ".env"));

  const targets = flags.lang ? flags.lang.split(",").map((s) => s.trim()) : TARGET_LNGS;
  for (const t of targets) {
    if (!TARGET_LNGS.includes(t)) die(`Unknown target locale "${t}". Allowed: ${TARGET_LNGS.join(", ")}`);
  }

  const appsScriptUrl = process.env.APPS_SCRIPT_URL?.trim();
  const provider = flags.provider || (appsScriptUrl ? "apps-script" : "mymemory");
  if (!["apps-script", "mymemory"].includes(provider)) die(`Unknown provider "${provider}". Allowed: apps-script, mymemory`);
  if (provider === "apps-script" && !appsScriptUrl) die("APPS_SCRIPT_URL is not set. Copy .env.example to .env and fill it in.");

  return {
    targets,
    provider,
    all: flags.all,
    dryRun: flags["dry-run"],
    appsScriptUrl,
    appsScriptToken: process.env.APPS_SCRIPT_TOKEN?.trim(),
    myMemoryEmail: process.env.MYMEMORY_EMAIL?.trim(),
  };
}

/** Load KEY=value lines from .env into process.env (existing variables win). */
function loadDotEnv(file) {
  let text;
  try { text = readFileSync(file, "utf8"); } catch { return; }
  for (const line of text.split(/\r?\n/)) {
    if (line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    die(`${path.relative(ROOT, file)} is not valid JSON: ${err.message}`);
  }
}

function die(msg) {
  console.error(`✖ ${msg}`);
  process.exit(1);
}
