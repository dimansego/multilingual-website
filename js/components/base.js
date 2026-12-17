// Shared helpers for every component: DOM translation + a base class that
// renders into light DOM (UI-2) and re-renders on i18next "languageChanged" (UI-3).

/** Site root URL, so links and assets work under the GitHub Pages sub-path /<repo>/ (NFR-1). */
export const SITE_ROOT = new URL("../../", import.meta.url);

/** Locales in switcher order; labels are each language's own name (FR-3). badge: short code for the index tiles (UA, not UK, to avoid "United Kingdom"). */
export const LANGS = [
  { code: "vi", badge: "VN", short: "VI", name: "Tiếng Việt" },
  { code: "en", badge: "EN", short: "EN", name: "English" },
  { code: "lo", badge: "LA", short: "ລາວ", name: "ພາສາລາວ" },
  { code: "km", badge: "KH", short: "ខ្មែរ", name: "ភាសាខ្មែរ" },
  { code: "uk", badge: "UA", short: "УКР", name: "Українська" },
];

/** Development mode: local server, file preview, or ?debug in the URL. */
export const isDev =
  ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname) ||
  new URLSearchParams(location.search).has("debug");

const i18n = () => window.i18next;
const warned = new Set();

/** Log a key that is missing in the active locale (FR-8). Fallback to vi is done by i18next. */
function checkMissing(key) {
  if (!isDev) return;
  const lng = i18n().resolvedLanguage || i18n().language;
  const id = `${lng}:${key}`;
  if (warned.has(id)) return;
  if (i18n().getResource(lng, "translation", key) === undefined) {
    warned.add(id);
    const inSource = i18n().getResource("vi", "translation", key) !== undefined;
    console.warn(`[i18n] missing key "${key}" in "${lng}"${inSource ? " → falling back to vi" : " (also missing in vi!)"}`);
  }
}

function optionsOf(el) {
  const raw = el.getAttribute("data-i18n-options");
  if (!raw) return undefined;
  try { return JSON.parse(raw); } catch {
    console.warn("[i18n] invalid data-i18n-options JSON on", el);
    return undefined;
  }
}

/**
 * Fill every [data-i18n] / [data-i18n-attr] inside `root` (and root itself).
 *   data-i18n="hero.title"                 → textContent
 *   data-i18n-attr="alt:hero.photoAlt"     → attribute(s); separate several with ";"
 *   data-i18n-options='{"year":2026}'      → interpolation values for {{year}}
 */
export function translateElement(root = document) {
  if (!i18n()?.isInitialized) return;
  const t = i18n().t.bind(i18n());
  const pick = (sel) => {
    const list = [...root.querySelectorAll(sel)];
    if (root.matches?.(sel)) list.unshift(root);
    return list;
  };

  for (const el of pick("[data-i18n]")) {
    const key = el.getAttribute("data-i18n");
    checkMissing(key);
    el.textContent = t(key, optionsOf(el));
  }
  for (const el of pick("[data-i18n-attr]")) {
    for (const pair of el.getAttribute("data-i18n-attr").split(";")) {
      const [attr, key] = pair.split(":").map((s) => s && s.trim());
      if (!attr || !key) continue;
      checkMissing(key);
      el.setAttribute(attr, t(key, optionsOf(el)));
    }
  }
}

/** Create an element: h("a", { class: "x", "data-i18n": "k" }, child, ...) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    el.setAttribute(k, v === true ? "" : String(v));
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/**
 * Base class. Subclasses implement render() (build DOM, may run again) and may
 * override update() for a cheaper refresh on language change.
 */
export class I18nElement extends HTMLElement {
  connectedCallback() {
    if (!this._sync) {
      this._sync = () => {
        if (!this._rendered) { this.render(); this._rendered = true; }
        else this.update();
        translateElement(this);
      };
    }
    i18n().on("languageChanged", this._sync);
    i18n().on("initialized", this._sync);
    if (i18n().isInitialized) this._sync();
  }

  disconnectedCallback() {
    i18n().off("languageChanged", this._sync);
    i18n().off("initialized", this._sync);
  }

  /** Default: full re-render on language change. */
  update() { this.render(); }

  render() {}

  /** Attribute helper. */
  attr(name, fallback = "") { return this.getAttribute(name) ?? fallback; }

  /** Translation key prefix for components that take member + key. */
  get prefix() {
    return [this.attr("member"), this.attr("key")].filter(Boolean).join(".");
  }
}
