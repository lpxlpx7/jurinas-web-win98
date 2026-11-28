import type { Translation } from "../../shared/translations.ts";
import { projects as catalogue } from "../../shared/site.ts";
import { icon, anchor } from "../html.ts";
export function projects(t: Translation) {
  const records: [
    keyof typeof catalogue,
    keyof Translation | null,
    keyof Translation,
    string,
    string,
    (keyof Translation)?,
  ][] = [
    ["vatsysPlugins", "vatsysName", "vatsysBody", "vatsys", "vatsys", "explorePlugins"],
    ["vqaa", null, "vqaaBody", "network", "vqaa"],
    ["departureDirector", "znyName", "znyBody", "my-computer", "zny"],
    ["routeFinder", "dispatcherName", "dispatcherBody", "folder-open", "dispatcher"],
    ["bot", "botName", "botBody", "mail", "bot-feature"],
  ];
  return `<h2>${t.productTitle}</h2><p>${t.projectsIntro}</p><div class="items">${records
    .map(([id, name, body, ic, fragment, cta]) => {
      const p = catalogue[id];
      const image =
        ic === "vatsys"
          ? '<img src="img/vatsys-icon.png" width="32" height="32" alt="">'
          : icon(ic === "folder-open" ? "folder" : ic, 32);
      return `<article id="${fragment}" class="entry">${image}<div><h3>${name ? t[name] : "VATSIM Quarterly ATC Activity"}</h3><p>${t[body]}</p><div class="link-row">${anchor(p.site, t[cta ?? "projectOpen"])} ${"source" in p ? anchor(p.source, t.projectCode) : ""}</div></div></article>`;
    })
    .join("")}</div>`;
}
