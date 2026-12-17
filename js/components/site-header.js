// 01 <site-header> — brand, page nav, language switcher. Keys: common.nav.*
import { I18nElement, h, SITE_ROOT, LANGS } from "./base.js";

const PAGES = [
  { key: "common.nav.team", href: "index.html" },
  { key: "common.nav.bannavong", href: "members/bannavong.html" },
  { key: "common.nav.kimheng", href: "members/kimheng.html" },
  { key: "common.nav.dat", href: "members/dat.html" },
];

const normalise = (p) => p.replace(/\/index\.html$/, "/");

class SiteHeader extends I18nElement {
  render() {
    const here = normalise(location.pathname);
    const nav = h("nav", { class: "site-header__nav", "data-i18n-attr": "aria-label:common.nav.main" },
      PAGES.map(({ key, href }) => {
        const url = new URL(href, SITE_ROOT);
        const current = normalise(url.pathname) === here;
        return h("a", { href: url.href, "data-i18n": key, "aria-current": current ? "page" : null });
      }),
    );

    const switcher = h("div", { class: "lang-switcher", role: "group", "data-i18n-attr": "aria-label:common.nav.language" },
      LANGS.map(({ code, short, name }) => {
        const btn = h("button", { type: "button", lang: code, "data-lang": code, title: name, "aria-label": name }, short);
        btn.addEventListener("click", () => window.i18next.changeLanguage(code));
        return btn;
      }),
    );

    this.replaceChildren(
      h("div", { class: "container site-header__inner" },
        h("a", { class: "site-header__brand", href: new URL("index.html", SITE_ROOT).href },
          // Logo mark is decorative: the text next to it names the link.
          h("img", { class: "site-header__logo", src: new URL("logo-mark.svg", SITE_ROOT).href, alt: "", width: 48, height: 48 }),
          // h("span", { "data-i18n": "common.nav.brand" }),
        ),
        nav,
        switcher,
      ),
    );
    this.update();
  }

  // Language change: keep the DOM (and keyboard focus), only move the "pressed" state.
  update() {
    const active = window.i18next.resolvedLanguage;
    for (const btn of this.querySelectorAll("[data-lang]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === active));
    }
  }
}
customElements.define("site-header", SiteHeader);
