// <lang-showcase> — the five language names in their own scripts; a second language switcher.
// Names come from LANGS; group label key: common.nav.language
import { I18nElement, h, LANGS } from "./base.js";

class LangShowcase extends I18nElement {
  render() {
    this.replaceChildren(
      h("div", { class: "lang-showcase", role: "group", "aria-labelledby": "lang-showcase-label" },
        h("p", { class: "lang-showcase__label", id: "lang-showcase-label", "data-i18n": "common.nav.language" }),
        h("div", { class: "lang-showcase__list" }, LANGS.map(({ code, badge, name }) => {
          const btn = h("button", { type: "button", "data-lang": code },
            h("span", { class: "lang-showcase__code", "aria-hidden": "true" }, badge),
            h("span", { class: "lang-showcase__name", lang: code }, name),
          );
          btn.addEventListener("click", () => window.i18next.changeLanguage(code));
          return btn;
        })),
      ),
    );
    this.update();

    // While this list is on screen the header switcher is redundant: hide it, bring it back on scroll.
    this._io ??= new IntersectionObserver(([e]) =>
      document.documentElement.classList.toggle("lang-showcase-visible", e.isIntersecting));
    this._io.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._io?.disconnect();
    document.documentElement.classList.remove("lang-showcase-visible");
  }

  // Language change: only move the "pressed" state, keep focus.
  update() {
    const active = window.i18next.resolvedLanguage;
    for (const btn of this.querySelectorAll("[data-lang]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === active));
    }
  }
}
customElements.define("lang-showcase", LangShowcase);
