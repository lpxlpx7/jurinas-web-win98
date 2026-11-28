import { translations, type Translation, type Language } from "../shared/translations.ts";
import { pages, routeIcons, type PageId } from "../shared/routes.ts";
import { routeName, ui } from "../shared/language.ts";
import { links, copyrightStartYear } from "../shared/site.ts";
import { icon, routeLink, anchor } from "./html.ts";
import { home } from "./pages/home.ts";
import { projects } from "./pages/projects.ts";
import { photos } from "./pages/photos.ts";
import { music } from "./pages/music.ts";
import { contact } from "./pages/contact.ts";

const renderers: Record<PageId, (text: Translation, lang: Language) => string> = {
  home,
  projects,
  photos,
  music,
  contact,
};

export function webFrame(lang: Language): string {
  const t = translations[lang];
  const navigation = pages.map((id) => routeLink(id, icon(routeIcons[id]) + routeName(id, lang))).join("");
  return `<div class="web"><header class="masthead">${icon("internet-explorer", 32)}<h1>${t.brand}</h1></header>
    <div class="web-layout"><nav class="page-nav" aria-label="${t.primaryNavLabel}"><div class="nav-label">${ui("Contents", lang)}</div>${navigation}</nav>
    <section class="web-content scroll-area" tabindex="0"></section></div></div>`;
}
export function pageContent(page: PageId, lang: Language): string {
  const t = translations[lang];
  return `${renderers[page](t, lang)}
    <footer class="web-footer">© ${copyrightStartYear}–${new Date().getFullYear()} Jurina · ${anchor(links.source, t.source)}<br>${t.pride}</footer>`;
}
