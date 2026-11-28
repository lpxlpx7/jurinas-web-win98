import type { Translation } from "../../shared/translations.ts";
import { links } from "../../shared/site.ts";
import { icon, anchor } from "../html.ts";
export function home(t: Translation) {
  const rows: [string, keyof Translation, keyof Translation][] = [
    ["media-player", "musicTitle", "musicBody"],
    ["network", "flightTitle", "flightBody"],
    ["programs", "gamesTitle", "gamesBody"],
  ];
  return `<div class="intro"><figure class="portrait"><img src="img/avatar.png" width="90" height="90" alt="${t.avatarAlt}"><figcaption>${anchor(links.artist, t.artworkBy)}</figcaption></figure>
    <div><h2>${t.heroTitle}</h2><div class="socials">${anchor(links.github, "GitHub")} ${anchor(links.x, "X / Twitter")}</div></div></div>
    <div class="section-cap">${t.interestsTitle}</div>${rows.map(([ic, title, body]) => `<div class="interest-item">${icon(ic)}<div><b>${t[title]}</b><p>${t[body]}</p></div></div>`).join("")}`;
}
