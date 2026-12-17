// 05 <skill-tags items icons> — skill chips. Items are not translated.
// items: comma-separated Simple Icons slugs (e.g. "cplusplus,react") or plain labels.
// icons="true": monochrome icon from assets/icons/<slug>.svg, tinted with --muted (UI-9).
import { I18nElement, h, SITE_ROOT } from "./base.js";

const LABELS = {
  c: "C", cplusplus: "C / C++", react: "React", nodedotjs: "Node.js", postgresql: "PostgreSQL",
  docker: "Docker", tailwindcss: "Tailwind CSS", i18next: "i18next", javascript: "JavaScript",
  typescript: "TypeScript", python: "Python", git: "Git", html5: "HTML", css: "CSS",
  mysql: "MySQL", mongodb: "MongoDB", figma: "Figma", linux: "Linux", go: "Go", rust: "Rust",
  kotlin: "Kotlin", flutter: "Flutter", vuedotjs: "Vue.js", nextdotjs: "Next.js",
  redis: "Redis", openjdk: "Java",
  express: "Express", springboot: "Spring Boot", github: "GitHub", postman: "Postman",
};
const ICON_DIR = new URL("assets/icons/", SITE_ROOT);

class SkillTags extends I18nElement {
  render() {
    const withIcons = this.attr("icons") === "true";
    const items = this.attr("items").split(",").map((s) => s.trim()).filter(Boolean);
    this.replaceChildren(
      h("ul", { class: "tags" },
        items.map((item) => {
          const slug = item.toLowerCase();
          const label = LABELS[slug] ?? item;
          const icon = withIcons && LABELS[slug]
            ? h("span", { class: "tag__icon", "aria-hidden": "true", style: `--icon: url("${new URL(`${slug}.svg`, ICON_DIR).href}")` })
            : null;
          return h("li", { class: "tag" }, icon, label);
        }),
      ),
    );
  }

  update() {}
}
customElements.define("skill-tags", SkillTags);
