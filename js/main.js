// i18next setup, language detection, <html lang>, and whole-page translation.
// Loaded as <script type="module"> after the i18next CDN scripts.
import { resources } from "./i18n.js";
import { translateElement, isDev, LANGS } from "./components/base.js";
import "./components/site-header.js";
import "./components/profile-hero.js";
import "./components/cv-section.js";
import "./components/cv-timeline.js";
import "./components/skill-tags.js";
import "./components/project-card.js";
import "./components/contact-links.js";
import "./components/site-footer.js";
import "./components/lang-showcase.js";

const i18next = window.i18next;
const SUPPORTED = LANGS.map((l) => l.code);

function applyLanguage(lng) {
  document.documentElement.lang = lng;   // FR-7 (also drives :lang() fonts)
  translateElement(document);            // FR-4: every [data-i18n] on the page, no reload
}

try {
  if (!i18next || !window.i18nextBrowserLanguageDetector) {
    throw new Error("i18next did not load (check the CDN <script> tags / network).");
  }

  i18next.on("languageChanged", () => applyLanguage(i18next.resolvedLanguage || "vi"));

  await i18next.use(window.i18nextBrowserLanguageDetector).init({
    resources,
    fallbackLng: "vi",                    // LOC-2, FR-8
    supportedLngs: SUPPORTED,
    nonExplicitSupportedLngs: true,       // "en-US" → en, "uk-UA" → uk
    load: "languageOnly",
    detection: {
      order: ["localStorage", "navigator"], // FR-5 then FR-6
      lookupLocalStorage: "lang",
      caches: ["localStorage"],             // FR-5: remember the choice
    },
    interpolation: { escapeValue: false }, // values go into textContent / attributes, never innerHTML
    returnNull: false,
    debug: false,
  });

  applyLanguage(i18next.resolvedLanguage || "vi");
  if (isDev) console.info(`[i18n] ready — language "${i18next.resolvedLanguage}", locales: ${Object.keys(resources).join(", ")}`);
} catch (err) {
  console.error("[i18n]", err);
} finally {
  document.documentElement.classList.remove("i18n-loading");
}
