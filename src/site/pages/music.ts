import type { Translation } from "../../shared/translations.ts";
import { music as musicLinks } from "../../shared/site.ts";
import { icon, anchor } from "../html.ts";
export function music(t: Translation) {
  const m = musicLinks;
  const rows = [
    [
      '<img src="img/紺色に憧れて.png" alt="">',
      t.yuikaTitle,
      t.yuikaBody,
      anchor(m.yuikaSite, t.yuikaButton) + " " + anchor(m.navyBlueAlbum, t.albumLink),
    ],
    [
      '<img src="img/naotaro.jpg" alt="">',
      t.naotaroTitle,
      t.naotaroBody,
      anchor(m.naotaroPlaylist, t.naotaroButton),
    ],
    [
      icon("media-player", 32),
      t.recentTitle.replace("<br>", " "),
      t.recentBody,
      anchor(m.recentPlaylist, t.recentButton),
    ],
  ];
  return `<h2>${t.musicShowcaseLabel}</h2><div class="items">${rows.map(([img, name, body, actions]) => `<article class="entry music-entry">${img}<div><h3>${name}</h3><p>${body}</p><div class="link-row">${actions}</div></div></article>`).join("")}</div>`;
}
