import type { Translation } from "../../shared/translations.ts";
import { links } from "../../shared/site.ts";
export function contact(t: Translation) {
  return `<h2>${t.contactTitle}</h2><p>${t.contactIntro}</p><dl class="mail-list">${[
    [t.contactGeneralLabel, links.mailGeneral],
    [t.contactDevelopmentLabel, links.mailDevelopment],
  ]
    .map(([label, mail]) => `<dt>${label}</dt><dd><a href="mailto:${mail}">${mail}</a></dd>`)
    .join("")}</dl>`;
}
