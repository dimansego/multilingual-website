#!/usr/bin/env node
// Validates js/i18n.js (DEP-5). Runs locally (`npm run check`) and in CI.
// Fails (exit 1) when any locale has missing or extra keys compared with "vi",
// a non-string / empty value, or different {{placeholders}} than the source.
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  readResources, flatten, placeholders, ALL_LNGS, SOURCE_LNG, ROOT,
} from "./lib/resources.js";

const resources = await readResources();
const errors = [];
const warnings = [];

const src = flatten(resources[SOURCE_LNG]?.translation);
const srcKeys = Object.keys(src);
if (srcKeys.length === 0) errors.push(`"${SOURCE_LNG}" has no keys.`);

for (const lng of ALL_LNGS) {
  if (!resources[lng]) { errors.push(`Locale "${lng}" is missing from js/i18n.js.`); continue; }
  if (!resources[lng].translation) { errors.push(`Locale "${lng}" must be shaped { translation: {...} }.`); continue; }
  const flat = flatten(resources[lng].translation);

  for (const key of srcKeys) {
    if (!(key in flat)) { errors.push(`[${lng}] missing key: ${key}`); continue; }
    const value = flat[key];
    if (typeof value !== "string") errors.push(`[${lng}] ${key} is not a string`);
    else if (value.trim() === "") errors.push(`[${lng}] ${key} is empty`);
    else if (lng !== SOURCE_LNG) {
      const a = placeholders(src[key]).join(" ");
      const b = placeholders(value).join(" ");
      if (a !== b) errors.push(`[${lng}] ${key} placeholders differ: source "${a}" vs "${b}"`);
    }
  }
  for (const key of Object.keys(flat)) {
    if (!(key in src)) errors.push(`[${lng}] extra key not in ${SOURCE_LNG}: ${key}`);
  }
}

for (const lng of Object.keys(resources)) {
  if (!ALL_LNGS.includes(lng)) warnings.push(`Unexpected locale "${lng}" (not in ${ALL_LNGS.join(", ")}).`);
}

// Overrides must point at real keys, otherwise a reviewer fix silently does nothing.
try {
  const overrides = JSON.parse(await readFile(path.join(ROOT, "scripts", "overrides.json"), "utf8"));
  for (const [lng, map] of Object.entries(overrides)) {
    if (lng.startsWith("$")) continue;
    for (const key of Object.keys(map)) {
      if (!(key in src)) warnings.push(`overrides.json [${lng}] "${key}" is not a key in ${SOURCE_LNG}.`);
    }
  }
} catch (err) {
  if (err.code !== "ENOENT") errors.push(`scripts/overrides.json is not valid JSON: ${err.message}`);
}

for (const w of warnings) console.warn(`⚠  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✖  ${e}`);
  console.error(`\nKey check failed: ${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`✔  ${ALL_LNGS.length} locales × ${srcKeys.length} keys — all consistent with "${SOURCE_LNG}".`);
