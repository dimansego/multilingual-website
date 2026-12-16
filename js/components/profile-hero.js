// 02 <profile-hero member photo variant> — photo (or initials), name, role.
// Keys: <member>.hero.name, .role, .photoAlt. variant = default | band | card.
import { I18nElement, h } from "./base.js";

export function initials(name) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const first = [...words[0]][0];
  const last = words.length > 1 ? [...words[words.length - 1]][0] : "";
  return (first + last).toUpperCase();
}

class ProfileHero extends I18nElement {
  render() {
    const p = `${this.attr("member")}.hero`;
    const photo = this.attr("photo");
    const avatar = h("div", { class: "avatar", "aria-hidden": photo ? null : "true" });

    const showInitials = () => {
      avatar.replaceChildren();
      avatar.setAttribute("aria-hidden", "true");
      avatar.dataset.initials = initials(window.i18next.t(`${p}.name`));
    };

    if (photo) {
      // Hero photo: eager, explicit size (IMG-2), translated alt (IMG-3), initials if missing (IMG-4).
      const img = h("img", { src: photo, width: 400, height: 400, decoding: "async", "data-i18n-attr": `alt:${p}.photoAlt` });
      img.addEventListener("error", showInitials, { once: true });
      avatar.append(img);
    } else {
      showInitials();
    }

    this.replaceChildren(
      h("div", { class: "profile-hero" },
        avatar,
        h("div", { class: "profile-hero__text" },
          h("h1", { class: "profile-hero__name", "data-i18n": `${p}.name` }),
          h("p", { class: "profile-hero__role", "data-i18n": `${p}.role` }),
        ),
      ),
    );
  }

  // Names are the same in every locale; translateElement() refreshes role and alt text.
  update() {}
}
customElements.define("profile-hero", ProfileHero);
