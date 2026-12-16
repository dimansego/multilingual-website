// 04 <cv-timeline member key count> — dated list (education, experience).
// Keys: <member>.<key>.items.<n>.years / .org / .role
import { I18nElement, h } from "./base.js";

class CvTimeline extends I18nElement {
  render() {
    const count = Math.max(0, parseInt(this.attr("count", "1"), 10) || 0);
    const items = Array.from({ length: count }, (_, n) => {
      const k = `${this.prefix}.items.${n}`;
      return h("li", { class: "timeline__item" },
        h("div", { class: "timeline__years", "data-i18n": `${k}.years` }),
        h("div", { class: "timeline__org", "data-i18n": `${k}.org` }),
        h("div", { class: "timeline__role", "data-i18n": `${k}.role` }),
      );
    });
    this.replaceChildren(h("ol", { class: "timeline" }, items));
  }

  update() {}
}
customElements.define("cv-timeline", CvTimeline);
