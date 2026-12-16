// 03 <cv-section member key> — titled section that wraps any children.
// Key: <member>.<key>.title
import { I18nElement, h } from "./base.js";

class CvSection extends I18nElement {
  render() {
    // First render: move the author's children into the body (they are kept on re-render).
    const children = [...this.childNodes];
    const id = `${this.attr("member")}-${this.attr("key")}`.replace(/\W+/g, "-");
    this.replaceChildren(
      h("section", { class: "cv-section", "aria-labelledby": id },
        h("h2", { class: "cv-section__title", id, "data-i18n": `${this.prefix}.title` }),
        h("div", { class: "cv-section__body" }, children),
      ),
    );
  }

  // Only the title text depends on the language; translateElement() refreshes it.
  update() {}
}
customElements.define("cv-section", CvSection);
