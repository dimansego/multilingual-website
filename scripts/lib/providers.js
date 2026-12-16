// Machine-translation providers for scripts/translate.js.
//
//   createTranslator({ provider, appsScriptUrl, appsScriptToken, myMemoryEmail })
//     → async (texts, targetLng) => translatedTexts   (same order and length)
//
// "apps-script": Google Translate through your Web App (scripts/apps-script/Code.gs).
// "mymemory":    free fallback, one request per text. Used automatically if Apps Script fails.
import { SOURCE_LNG } from "./resources.js";

const APPS_SCRIPT_BATCH = 40;   // texts per Apps Script request
const MYMEMORY_DELAY_MS = 300;  // pause between MyMemory requests (rate limit)
const PLACEHOLDER = /\{\{\s*([\w.-]+)\s*\}\}/g; // {{name}}

export function createTranslator({ provider, appsScriptUrl, appsScriptToken, myMemoryEmail }) {
  let useAppsScript = provider === "apps-script";

  return async function translate(texts, target) {
    if (useAppsScript) {
      try {
        return await inBatches(texts, APPS_SCRIPT_BATCH, (batch) =>
          appsScript(batch, target, appsScriptUrl, appsScriptToken));
      } catch (err) {
        console.warn(`  ⚠ Apps Script failed (${err.message}). Falling back to MyMemory.`);
        useAppsScript = false; // also for the remaining locales
      }
    }
    return inBatches(texts, 1, async ([text]) => {
      const out = await myMemory(text, target, myMemoryEmail);
      await sleep(MYMEMORY_DELAY_MS);
      return [out];
    });
  };
}

/** Run `fn` on slices of `items`, printing progress like "40/98". */
async function inBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await fn(items.slice(i, i + size))));
    process.stdout.write(`  ${out.length}/${items.length}\r`);
  }
  process.stdout.write("\n");
  return out;
}

// ---------------------------------------------------------------------------
// Google Translate via Apps Script.
// Texts are sent as HTML with each {{placeholder}} inside <span translate="no">,
// so Google leaves placeholders alone (TR-5).

async function appsScript(texts, target, url, token) {
  const html = texts.map((t) => escapeHtml(t).replace(PLACEHOLDER, '<span translate="no">{{$1}}</span>'));
  const body = JSON.stringify({ source: SOURCE_LNG, target, texts: html, html: true, token });

  const json = await withRetry(async () => {
    // Apps Script answers POST with a 302 to googleusercontent.com; fetch follows it.
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = parseJson(await res.text(), "response is not JSON — is the Web App deployed with access 'Anyone'?");
    if (!data.ok) throw new Error(data.error || 'response has no "ok" field: the deployed Code.gs is not scripts/apps-script/Code.gs; paste it and deploy a new version');
    return data;
  });

  if (!Array.isArray(json.translations) || json.translations.length !== texts.length) {
    throw new Error("unexpected response shape");
  }
  return json.translations.map((t) =>
    unescapeHtml(String(t).replace(/<span[^>]*translate="no"[^>]*>\s*(\{\{[^}]+\}\})\s*<\/span>/gi, "$1")).trim());
}

// ---------------------------------------------------------------------------
// MyMemory. Each {{placeholder}} is swapped for __0__, __1__ … and put back afterwards.

async function myMemory(text, target, email) {
  const saved = [];
  const masked = text.replace(PLACEHOLDER, (m) => `__${saved.push(m) - 1}__`);

  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", masked);
  url.searchParams.set("langpair", `${SOURCE_LNG}|${target}`);
  if (email) url.searchParams.set("de", email);

  const json = await withRetry(async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = await res.json();
    if (String(data.responseStatus) !== "200") throw new Error(`MyMemory: ${data.responseDetails}`);
    return data;
  });

  return unescapeHtml(json.responseData.translatedText)
    .replace(/__\s*(\d+)\s*__/g, (_, i) => saved[+i] ?? "");
}

// ---------------------------------------------------------------------------
// Helpers

/** Call `fn` up to `tries` times, waiting 1 s, 2 s … between attempts. */
async function withRetry(fn, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= tries) throw err;
      await sleep(1000 * attempt);
    }
  }
}

function parseJson(text, message) {
  try { return JSON.parse(text); } catch { throw new Error(message); }
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unescapeHtml(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
