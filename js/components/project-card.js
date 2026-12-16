// 06 <project-card member key href> — project title, one-line description, link.
// Keys: <member>.<key>.title, <member>.<key>.desc, common.viewOnGithub. href is never translated.
import { I18nElement, h } from "./base.js";

class ProjectCard extends I18nElement {
  render() {
    const href = this.attr("href");
    this.replaceChildren(
      h("article", { class: "card" },
        h("h3", { class: "project-card__title", "data-i18n": `${this.prefix}.title` }),
        h("p", { class: "project-card__desc", "data-i18n": `${this.prefix}.desc` }),
        href ? h("a", { class: "project-card__link", href, target: "_blank", rel: "noopener", "data-i18n": "common.viewOnGithub" }) : null,
      ),
    );
  }

  update() {}
}
customElements.define("project-card", ProjectCard);
