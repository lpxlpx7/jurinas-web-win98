import { createPower } from "./power.ts";
import { initTaskbarContext } from "./taskbar-context.ts";
import { createSounds } from "./sound.ts";
import { createExplorer } from "./explorer.ts";
import { enableClassicScrolling } from "./scroll.ts";
import { element as $, closest } from "./dom.ts";
import { ui, routeName } from "../shared/language.ts";
import { translations, isLanguage, type Language } from "../shared/translations.ts";
import { routeIcons, routeFiles, isPage, pages, type PageId } from "../shared/routes.ts";
import { links, copyrightStartYear, photos } from "../shared/site.ts";
import { icon, escapeHTML, anchor } from "../site/html.ts";
import { webFrame, pageContent } from "../site/webpage.ts";
import { menu, dismiss, setMenuSound, type MenuItem, type MenuItems } from "./menu.ts";
import { createWindowManager } from "./windows.ts";
import { createNavigation } from "./navigation.ts";
import { registry, desktopOrder, isApp, isFolder, type AppId, type WindowId } from "./apps.ts";
import { systemView } from "./system-dialogs.ts";
import { createDesktopIcons } from "./desktop-icons.ts";
import { setSheetBeep } from "./property-sheets.ts";
const desk = $("#desktop"),
  start = $("#start"),
  language = $("#language");
const sounds = createSounds($<HTMLButtonElement>("#sound"));
setMenuSound(sounds.play);
setSheetBeep(() => sounds.play("notify"));
const initialPage = document.body.dataset.page;
const nav = createNavigation(isPage(initialPage) ? initialPage : "home", () => {
  sounds.play("navigate");
  showBrowserPage();
});
function readLanguage(): Language {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("jurina-98-lang");
  } catch {}
  const value = new URLSearchParams(location.search).get("lang") || saved;
  return isLanguage(value) ? value : "en";
}
let lang = readLanguage(),
  photoIndex = 0;
const tr = (key: string) => ui(key, lang);
const t = () => translations[lang];
const canHover = matchMedia("(hover:hover) and (pointer:fine)");
const titleOf = (id: WindowId): string =>
  id === "browser"
    ? (nav.page === "home" ? t().brand : routeName(nav.page, lang)) + " - Microsoft Internet Explorer"
    : id === "explorer"
      ? explorer.title
      : id === "photo"
        ? photos[photoIndex].split("/").at(-1) + " - " + tr("Photo viewer")
        : tr(registry[id][0]);
const iconOf = (id: WindowId): string => (id === "explorer" ? explorer.icon : registry[id][1]);
const action = (label: string, callback: () => void, ic?: string) => ({ label, callback, ic });

const manager = createWindowManager({
  titleOf,
  iconOf,
  tr,
  renderWindow,
  sound: (event) => sounds.play(event),
  onClose: (id) => {
    if (id === "explorer") explorer.reset();
  },
});
const { apps, drawTasks, openWindow, closeWindow, showDesktop, updateChrome, maximize, setActive } = manager;
const { navigate, submitAddress, addressText, goHistory, scrollFragment } = nav;
const routeAction = (key: PageId) => action(routeName(key, lang), () => navigate(key), routeIcons[key]);
const appAction = (key: AppId) => action(tr(registry[key][0]), () => launch(key), registry[key][1]);
const translationAction = (key: Language) =>
  action((lang === key ? "✓  " : "") + { en: "English", ja: "日本語" }[key], () => setLanguage(key));
function drawDesktop() {
  document.documentElement.lang = lang;
  sounds.paint(lang);
  desk.setAttribute("aria-label", tr("Desktop"));
  $("#shortcuts").setAttribute("aria-label", tr("Desktop icons"));
  $(".taskbar").setAttribute("aria-label", tr("Taskbar"));
  desktopIcons.draw();
  $("strong", start).textContent = tr("Start");
  language.textContent = lang.toUpperCase();
  language.title = tr("Language");
  language.setAttribute("aria-label", tr("Language"));
  $("#clock").title = tr("Date and time");
  $("#quicklaunch").innerHTML = [
    ["showdesk", "desktop", tr("Show Desktop")],
    ["browser", "internet-explorer", "Internet Explorer"],
    ["contact", "outlook-express", "Outlook Express"],
  ]
    .map(
      ([id, ic, label]) =>
        `<button data-quick="${id}" title="${label}" aria-label="${label}">${icon(ic)}</button>`,
    )
    .join("");
}
$("#quicklaunch").addEventListener("click", (e) => {
  const b = closest(e, "[data-quick]");
  const key = b?.dataset.quick;
  if (key === "showdesk" || isApp(key)) launch(key);
});
const explorer = createExplorer({
  translate: tr,
  sound: () => sounds.play("navigate"),
  show: () => {
    const exists = apps.has("explorer");
    openWindow("explorer");
    if (exists) renderWindow("explorer");
    drawTasks();
  },
  close: () => closeWindow("explorer"),
  help: () => launch("about"),
  documents: () => pages.map(routeAction),
  recycled: () => desktopIcons.recycled(),
  bookmarks: () => books(),
  app: appAction,
  menuBar: barMenu,
  status: (message) => status(message),
});
/** Resolves a Run box or shortcut command line the way the Run dialog does. */
function resolveCommand(command: string): (() => void) | null {
  const value = command.trim(),
    query = value.toLowerCase();
  if (!value) return null;
  const page = pages.find((k) =>
    [k, routeFiles[k], routeName(k, lang), routeName(k, "en")].some((name) => name.toLowerCase() === query),
  );
  if (page) return () => navigate(page);
  if (query === "iexplore" || query === "iexplore.exe") return () => launch("browser");
  if (query === "explorer" || query === "explorer.exe") return () => launch("computer");
  if (/^https?:\/\/\S+$/i.test(value) || /^(?:[\w-]+\.)+[a-z]{2,}(?:\/\S*)?$/i.test(value))
    return () => submitAddress(value);
  return null;
}
const desktopIcons = createDesktopIcons({
  tr,
  locale: () => (lang === "ja" ? "ja-JP" : "en-US"),
  launch,
  explore: (id) => explorer.visit(id),
  openFolder: (name) => explorer.visitCustom(name),
  find: () => launch("find"),
  mail: () => navigate("contact"),
  resolve: resolveCommand,
  suggestName: (command) => {
    const value = command.trim(),
      page = pages.find((k) => [k, routeFiles[k], routeName(k, "en")].some((n) => n.toLowerCase() === value.toLowerCase()));
    if (page) return routeName(page, lang);
    return value.replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || value;
  },
  binEmptied: () => sounds.play("recycle"),
  binChanged: () => {
    if (apps.has("explorer")) renderWindow("explorer");
  },
  error: () => sounds.play("error"),
  question: () => sounds.play("question"),
  deselectWindows: () => setActive(null),
});
function showBrowserPage() {
  const exists = apps.has("browser");
  openWindow("browser");
  if (exists) renderWindow("browser");
  drawTasks();
}
const group = (label: string, ic: string, children: MenuItems): MenuItem => ({
  label: tr(label),
  ic,
  children,
});
start.onclick = () =>
  menu(
    start,
    [
      group("Programs", "start-menu-programs", [
        appAction("browser"),
        action("Windows Explorer", () => launch("computer"), "my-computer"),
        appAction("contact"),
        routeAction("music"),
      ]),
      group("Favorites", "favorites-folder", books()),
      group("Documents", "my-documents", pages.map(routeAction)),
      group("Settings", "start-settings", [
        action(tr("&Taskbar && Start Menu..."), () => taskbar.properties(), "task"),
        appAction("clock"),
        translationAction("en"),
        translationAction("ja"),
      ]),
      group("Find", "find-file", [action(tr("Files or Folders…"), () => openWindow("find"), "find-file")]),
      action(tr("Help"), () => launch("about"), "help"),
      appAction("run"),
      null,
      action(tr("Shut Down…"), () => power.prompt(), "shutdown"),
    ],
    { start: true, above: true },
  );
language.onclick = () =>
  menu(language, [translationAction("en"), translationAction("ja")], { above: true, right: true });
$("#clock").onclick = () => openWindow("clock");

function launch(id: AppId | "showdesk") {
  dismiss();
  if (id === "shutdown") {
    power.prompt();
    return;
  }
  if (id === "showdesk") {
    showDesktop();
    return;
  }
  if (id === "browser") {
    openWindow("browser");
    return;
  }
  if (id === "contact") {
    navigate("contact");
    return;
  }
  if (isFolder(id)) {
    explorer.visit(id);
    return;
  }
  if (id === "run" || id === "about") sounds.play("notify");
  openWindow(id);
}
const status = (message: string, zone = false) =>
  `<div class="status-bar"><div class="status-bar-field">${message}</div>${zone ? `<div class="status-bar-field status-zone">${icon("zone-internet")}${tr("Internet")}</div>` : ""}</div>`;
function barMenu(labels: string[]) {
  return `<div class="menu-strip">${labels.map((key) => `<button data-menu="${key}" aria-expanded="false">${tr(key)}</button>`).join("")}<div class="flag-box"><img src="assets/start.png" width="16" height="14" alt=""></div></div>`;
}
const books = () => [
  action("GitHub", () => outside(links.github), "favorites"),
  action("X / Twitter", () => outside(links.x), "favorites"),
  action(t().friendName, () => outside(links.friend), "favorites"),
  action(t().source, () => outside(links.source), "html"),
];
function outside(href: string) {
  window.open(href, "_blank", "noopener,noreferrer");
}
function browserMenus(key: string): MenuItems {
  switch (key) {
    case "File":
      return [
        routeAction("home"),
        routeAction("contact"),
        null,
        action(tr("Close"), () => closeWindow("browser")),
      ];
    case "Edit":
      return [
        action(tr("Select All"), () => {
          const r = document.createRange();
          r.selectNodeContents($(".web"));
          const selection = getSelection();
          if (selection) {
            selection.removeAllRanges();
            selection.addRange(r);
          }
        }),
      ];
    case "View":
      return [
        action(tr("Refresh"), () => renderWindow("browser")),
        action(tr(apps.get("browser")!.el.classList.contains("maximized") ? "Restore" : "Maximize"), () =>
          maximize("browser"),
        ),
        null,
        translationAction("en"),
        translationAction("ja"),
      ];
    case "Go":
      return pages.map(routeAction);
    case "Favorites":
      return books();
    case "Help":
      return [appAction("about")];
    default:
      return [];
  }
}
function browserTool(key: string, pos: number, disabled: boolean): string {
  const arrow = key === "Back" || key === "Forward";
  const button =
    '<button class="tool" data-tool="' +
    key +
    '" ' +
    (disabled ? "disabled" : "") +
    ' title="' +
    tr(key) +
    (arrow ? (key === "Back" ? " (Alt+←)" : " (Alt+→)") : "") +
    '"><span class="glyph" style="--pos:' +
    -20 * pos +
    'px"></span>' +
    tr(key) +
    "</button>";
  if (!arrow) return button;
  return (
    '<div class="history-pair">' +
    button +
    '<button class="history-arrow" data-history="' +
    key +
    '" aria-haspopup="menu" aria-label="' +
    tr(key) +
    " — " +
    tr("History") +
    '" ' +
    (disabled ? "disabled" : "") +
    "></button></div>"
  );
}
const readingPositions = new Map<PageId, number>();
function browserView(frame: HTMLElement) {
  const previous = frame.querySelector<HTMLElement>(".web-content");
  const oldPage = previous?.dataset.page;
  if (previous && isPage(oldPage)) readingPositions.set(oldPage, previous.scrollTop);
  if (!previous || frame.dataset.language !== lang) {
    frame.dataset.language = lang;
    const tools: ([string, number, boolean] | [])[] = [
      ["Back", 0, !nav.canBack],
      ["Forward", 1, !nav.canForward],
      [],
      ["Stop", 2, true],
      ["Refresh", 3, false],
      ["Home", 4, false],
      [],
      ["Favorites", 6, false],
      ["Mail", 13, false],
    ];
    frame.innerHTML =
      barMenu(["File", "Edit", "View", "Go", "Favorites", "Help"]) +
      `<div class="toolbar">${tools.map(([key, pos, disabled]) => (key ? browserTool(key, pos ?? 0, !!disabled) : '<span class="toolbar-rule"></span>')).join("")}</div>
  <form class="address-row"><label for="location98">${tr("Address")}</label><div class="address-well">${icon("html")}<input id="location98" aria-label="${tr("Page address")}" autocomplete="off" spellcheck="false"><button type="button" data-address aria-label="${tr("Go")}" aria-expanded="false">▼</button></div></form>
  <div class="viewport">${webFrame(lang)}</div>${status(icon("html") + tr("Done"), true)}`;
    enableClassicScrolling($(".web-content", frame));
    $(".address-row", frame).onsubmit = (e) => {
      e.preventDefault();
      submitAddress($<HTMLInputElement>("#location98", frame).value);
    };
    frame.onclick = (e) => {
      const link = closest(e, "a[data-route]");
      if (link) {
        if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          if (isPage(link.dataset.route)) navigate(link.dataset.route);
        }
        return;
      }
      const b = closest(e, "button");
      if (!b) return;
      if (b.dataset.history) {
        const entries = nav.visits(b.dataset.history === "Back" ? -1 : 1);
        if (entries.length)
          menu(
            b,
            entries
              .slice(0, 10)
              .map((entry) => action(routeName(entry.page, lang), () => goHistory(entry.delta))),
          );
        return;
      }
      if (b.dataset.menu) {
        menu(b, browserMenus(b.dataset.menu));
        return;
      }
      if (b.hasAttribute("data-address")) {
        menu(b, pages.map(routeAction), { right: true });
        return;
      }
      if (b.hasAttribute("data-photo")) {
        photoIndex = Number(b.dataset.photo);
        openWindow("photo");
        renderWindow("photo");
        drawTasks();
        return;
      }
      const key = b.dataset.tool;
      if (key === "Back") goHistory(-1);
      if (key === "Forward") goHistory(1);
      if (key === "Home") navigate("home");
      if (key === "Refresh") renderWindow("browser");
      if (key === "Mail") navigate("contact");
      if (key === "Favorites") menu(b, books());
    };
  }
  const view = $(".web-content", frame);
  view.dispatchEvent(new Event("pagechange"));
  view.innerHTML = pageContent(nav.page, lang);
  view.dataset.page = nav.page;
  view.scrollTop = readingPositions.get(nav.page) ?? 0;
  for (const link of frame.querySelectorAll<HTMLElement>("a[data-route]")) {
    const current = link.dataset.route === nav.page;
    link.classList.toggle("current", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $<HTMLButtonElement>('[data-tool="Back"]', frame).disabled = !nav.canBack;
  $<HTMLButtonElement>('[data-tool="Forward"]', frame).disabled = !nav.canForward;
  $<HTMLButtonElement>('[data-history="Back"]', frame).disabled = !nav.canBack;
  $<HTMLButtonElement>('[data-history="Forward"]', frame).disabled = !nav.canForward;
  $<HTMLInputElement>("#location98", frame).value = addressText();
  document.title = nav.page === "home" ? t().homeTitle : routeName(nav.page, lang) + " | " + t().brand;
}
function changePhoto(step: number) {
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  renderWindow("photo");
  drawTasks();
}
function photoView(frame: HTMLElement) {
  const file = photos[photoIndex],
    name = file.split("/").at(-1) ?? file;
  frame.innerHTML = `<div class="photo-view"><div class="photo-stage"><img src="img/${file}" alt="${tr("Photo")} ${photoIndex + 1}"></div><div class="photo-controls"><button data-step="-1">${tr("Previous")}</button><span>${photoIndex + 1} / ${photos.length}</span><button data-step="1">${tr("Next")}</button></div></div>${status(escapeHTML(name))}`;
  frame.onclick = (e) => {
    const b = closest(e, "[data-step]");
    if (b) changePhoto(Number(b.dataset.step));
  };
}
function updateClock() {
  const now = new Date(),
    locale = lang === "ja" ? "ja-JP" : "en-US";
  const display = (opts: Intl.DateTimeFormatOptions) => now.toLocaleTimeString(locale, opts);
  $("#clock time").textContent = display({ hour: "numeric", minute: "2-digit" });
  const clock = apps.get("clock");
  if (clock) {
    $("[data-date]", clock.el).textContent = now.toLocaleDateString(locale, { dateStyle: "full" });
    $("[data-local]", clock.el).textContent = display({});
    $("[data-utc]", clock.el).textContent = display({ timeZone: "UTC" });
  }
}
function renderWindow(id: WindowId) {
  const app = apps.get(id);
  if (!app) return;
  updateChrome(id);
  if (id === "browser") {
    browserView(app.frame);
    return;
  }
  if (id === "explorer") {
    explorer.render(app.frame);
    return;
  }
  if (id === "photo") {
    photoView(app.frame);
    return;
  }
  if (id === "find" || id === "run") {
    systemView(id, app.frame, {
      lang,
      close: () => closeWindow(id),
      invalid: () => sounds.play("error"),
      navigate,
      submitAddress,
      openComputer: () => launch("computer"),
    });
    return;
  }
  if (id === "clock") {
    app.frame.innerHTML = `<div class="simple"><h2 data-date></h2><dl><dt>${t().localTime}</dt><dd data-local></dd><dt>${t().utcTime}</dt><dd data-utc></dd><dt>${tr("Time zone")}</dt><dd>${escapeHTML(Intl.DateTimeFormat().resolvedOptions().timeZone)}</dd></dl></div>`;
    updateClock();
    return;
  }
  app.frame.innerHTML = `<div class="simple"><h2>${t().brand} · ${tr("Windows 98 edition")}</h2><p>${tr(canHover.matches ? "Double-click a desktop icon to open it." : "Tap a desktop icon to open it.")} ${tr("Enter opens a selected icon. Escape closes a menu.")}</p><p>${anchor("https://github.com/jdan/98.css", "98.css 0.1.21")} · ${anchor("https://github.com/1j01/98/tree/master/images", "98.js")} · ${anchor(links.source, t().source)}</p><p>© ${copyrightStartYear}–${new Date().getFullYear()} Jurina</p></div>`;
}
function setLanguage(value: Language) {
  lang = value;
  try {
    localStorage.setItem("jurina-98-lang", lang);
  } catch {}
  if (location.search.includes("lang=")) {
    const u = new URL(location.href);
    u.searchParams.set("lang", lang);
    try {
      history.replaceState(history.state, "", u);
    } catch {}
  }
  drawDesktop();
  for (const id of apps.keys()) renderWindow(id);
  drawTasks();
  updateClock();
}
document.addEventListener("keydown", (e) => {
  if (
    power.busy ||
    !$("#popup").hidden ||
    !$("#volume-panel").hidden ||
    $("#taskbar-options").hasAttribute("open") ||
    document.querySelector(".shell-dialog[open]")
  )
    return;
  if (
    manager.active === "browser" &&
    e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    (e.key === "ArrowLeft" || e.key === "ArrowRight")
  ) {
    e.preventDefault();
    goHistory(e.key === "ArrowLeft" ? -1 : 1);
    return;
  }
  if (manager.active === "explorer") {
    explorer.handleKey(e);
    return;
  }
  if (manager.active !== "photo") return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    changePhoto(e.key === "ArrowLeft" ? -1 : 1);
  }
  if (e.key === "Escape") closeWindow("photo");
});
const power = createPower(
  tr,
  () => lang,
  () => {
    sounds.hide();
    dismiss();
    sounds.shutdown();
    for (const key of [...apps.keys()]) closeWindow(key);
  },
);
const taskbar = initTaskbarContext({
  tr,
  manager,
  openAddress: submitAddress,
  links: books,
  desktop: () => desktopOrder.map(appAction),
  folders: () => [appAction("computer"), appAction("documents"), appAction("network"), appAction("bin")],
});
drawDesktop();
openWindow("browser");
scrollFragment();
updateClock();
setInterval(updateClock, 1000);

void power.boot().then(sounds.startup);
