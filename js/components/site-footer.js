// 08 <site-footer> — copyright and machine-translation notice. Keys: common.footer.*
import { I18nElement, h } from "./base.js";

class SiteFooter extends I18nElement {
  render() {
    const vars = JSON.stringify({ year: new Date().getFullYear(), brand: "Team i18n" });
    this.replaceChildren(
      h("footer", { class: "container site-footer__inner" },
        h("span", { "data-i18n": "common.footer.copyright", "data-i18n-options": vars }),
        h("span", { class: "site-footer__mt", "data-i18n": "common.footer.mt" }),
      ),
    );
  }

  update() {}
}
customElements.define("site-footer", SiteFooter);
