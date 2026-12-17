// 06 <project-card member key href tags> — project title, one-line description, tech tags, link.
// Keys: <member>.<key>.title, <member>.<key>.desc, common.viewOnGithub. href and tags are never translated.
// tags: optional comma-separated tech names (e.g. "React,Node.js"); no tags row without it.
import { I18nElement, h } from "./base.js";

class ProjectCard extends I18nElement {
  render() {
    const href = this.attr("href");
    const tags = this.attr("tags").split(",").map((s) => s.trim()).filter(Boolean);
    this.replaceChildren(
      h("article", { class: "card" },
        h("h3", { class: "project-card__title", "data-i18n": `${this.prefix}.title` }),
        h("p", { class: "project-card__desc", "data-i18n": `${this.prefix}.desc` }),
        tags.length ? h("ul", { class: "tags project-card__tags" }, tags.map((t) => h("li", { class: "tag" }, t))) : null,
        href ? h("a", { class: "project-card__link", href, target: "_blank", rel: "noopener", "data-i18n": "common.viewOnGithub" }) : null,
      ),
    );
  }

  update() {}
}
customElements.define("project-card", ProjectCard);
