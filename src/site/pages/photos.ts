import type { Translation, Language } from "../../shared/translations.ts";
import { photos as album, heiseiCount } from "../../shared/site.ts";
import { ui } from "../../shared/language.ts";
import { escapeHTML } from "../html.ts";
export function photos(t: Translation, lang: Language) {
  function group(start: number, end: number = album.length) {
    return `<div class="photo-grid">${album
      .slice(start, end)
      .map(
        (file, i) =>
          `<button class="thumb" data-photo="${i + start}" aria-label="${ui("Photo", lang)} ${i + start + 1}"><img loading="lazy" src="img/${file}" alt=""><span>${escapeHTML(file.split("/").at(-1) ?? file)}</span></button>`,
      )
      .join("")}</div>`;
  }
  return `<h2>${ui("Photo Album", lang)}</h2><div class="section-cap">${t.heiseiLabel} 25–27</div>${group(0, heiseiCount)}${album.length > heiseiCount ? `<div class="section-cap">${t.reiwaTitle}</div>${group(heiseiCount)}` : ""}`;
}
