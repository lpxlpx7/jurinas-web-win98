import { element as $, closest } from "./dom.ts";
import { icon } from "../site/html.ts";
import { ui, routeName } from "../shared/language.ts";
import { pages, isPage, routeFiles, routeIcons, type PageId } from "../shared/routes.ts";
import type { Language } from "../shared/translations.ts";
type DialogHooks = {
  invalid: () => void;
  lang: Language;
  close: () => void;
  navigate: (page: PageId) => void;
  submitAddress: (value: string) => void;
  openComputer: () => void;
};
export function systemView(id: "find" | "run", frame: HTMLElement, hooks: DialogHooks) {
  const { lang, close, navigate, submitAddress, openComputer } = hooks;
  const tr = (key: string) => ui(key, lang);
  const run = id === "run",
    prompt = tr(run ? "Open:" : "Named:");
  frame.innerHTML = `<form class="simple system-form"><div class="sys-dialog">${icon(run ? "run" : "find-file", 32)}<p>${tr(run ? "Type the name of a page or a web address." : "Files or Folders…")}</p></div><label>${prompt} <input type="text" autocomplete="off"></label><div class="matches" aria-live="polite"></div>${run ? `<div class="dialog-buttons"><button type="submit">OK</button><button data-cancel type="button">${tr("Cancel")}</button></div>` : ""}</form>`;
  const field = $<HTMLInputElement>("input", frame),
    matches = $(".matches", frame),
    form = $("form", frame);
  const entries = pages;
  const names = (k: PageId) =>
    [k, routeFiles[k], routeName(k, lang), routeName(k, "en")].map((x) => x.toLowerCase());
  if (run) {
    $("[data-cancel]", frame).onclick = () => close();
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = field.value.trim(),
        query = value.toLowerCase();
      if (!value) return;
      const dest = entries.find((k) => names(k).includes(query));
      if (dest || query === "iexplore") {
        close();
        navigate(dest ?? "home");
      } else if (query === "explorer") {
        close();
        openComputer();
      } else if (/^https?:\/\//i.test(value)) {
        close();
        submitAddress(value);
      } else {
        hooks.invalid();
        matches.textContent = tr("Page not found.");
      }
    };
  } else {
    const filter = () => {
      const query = field.value.trim().toLowerCase(),
        found = entries.filter((k) => names(k).some((s) => s.includes(query)));
      matches.innerHTML =
        found
          .map(
            (k) =>
              `<button type="button" class="find-link" data-result="${k}">${icon(routeIcons[k])}${routeName(k, lang)}</button>`,
          )
          .join("") || tr("No matching files.");
    };
    matches.onclick = (e) => {
      const key = closest(e, "[data-result]")?.dataset.result;
      if (isPage(key)) navigate(key);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      filter();
    };
    field.oninput = filter;
    filter();
  }
}
