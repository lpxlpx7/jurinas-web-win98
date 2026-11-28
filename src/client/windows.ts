import { element as $, closest } from "./dom.ts";
import { icon, escapeHTML } from "../site/html.ts";
import { dismiss } from "./menu.ts";
import type { WindowId } from "./apps.ts";
type DesktopWindow = { el: HTMLElement; frame: HTMLElement };
type Rect = Partial<Record<"width" | "height" | "left" | "top", number>>;
type WindowHooks = {
  onClose: (id: WindowId) => void;
  titleOf: (id: WindowId) => string;
  iconOf: (id: WindowId) => string;
  tr: (key: string) => string;
  renderWindow: (id: WindowId) => void;
  sound: (event: "open" | "close" | "minimize" | "maximize" | "restoreUp" | "restoreDown") => void;
};
export function createWindowManager({ titleOf, iconOf, tr, renderWindow, onClose, sound }: WindowHooks) {
  const desk = $("#desktop"),
    layer = $("#windows"),
    tasks = $("#tasks");
  const apps = new Map<WindowId, DesktopWindow>();
  let active: WindowId | null = null,
    depth = 1;
  function drawTasks() {
    tasks.replaceChildren();
    for (const [id, app] of apps) {
      const button = document.createElement("button");
      const label = titleOf(id);
      button.className = "task" + (active === id ? " active" : "");
      button.title = label;
      button.dataset.task = id;
      button.setAttribute("aria-pressed", String(active === id));
      button.innerHTML = icon(iconOf(id)) + `<span>${escapeHTML(label)}</span>`;
      button.onclick = () => (active === id && !app.el.hidden ? minimize(id) : openWindow(id));
      tasks.append(button);
    }
  }
  function setActive(id: WindowId | null, focus = false) {
    active = id;
    for (const [key, app] of apps) app.el.classList.toggle("inactive", key !== id);
    if (id) {
      const el = apps.get(id)!.el;
      if (el.hidden) sound("restoreUp");
      el.hidden = false;
      el.style.zIndex = String(++depth);
      if (focus) el.focus({ preventScroll: true });
    }
    drawTasks();
  }
  function nextActive() {
    const visible = [...apps]
      .filter(([, a]) => !a.el.hidden)
      .sort((a, b) => Number(b[1].el.style.zIndex) - Number(a[1].el.style.zIndex));
    setActive(visible[0]?.[0] || null, true);
  }
  function minimize(id: WindowId) {
    if (!apps.get(id)!.el.hidden) sound("minimize");
    apps.get(id)!.el.hidden = true;
    if (active === id) nextActive();
    else drawTasks();
  }
  function closeWindow(id: WindowId) {
    if (apps.has(id)) sound("close");
    apps.get(id)?.el.remove();
    apps.delete(id);
    onClose(id);
    if (active === id) nextActive();
    else drawTasks();
  }
  function showDesktop() {
    if ([...apps.values()].some((app) => !app.el.hidden)) sound("minimize");
    for (const app of apps.values()) app.el.hidden = true;
    setActive(null);
    $("#shortcuts button")?.focus({ preventScroll: true });
  }
  function usableRect(id: WindowId) {
    const w = desk.clientWidth,
      h = desk.clientHeight,
      main = id === "browser";
    if (main && w <= 520 && h >= 440)
      return { width: w - 8, height: Math.min(572, h - 78), left: 4, top: 75 };
    const dims = {
      browser: [728, 578],
      explorer: [430, 294],
      photo: [570, 410],
      about: [350, 255],
      clock: [340, 235],
      find: [380, 300],
      run: [365, 235],
    }[id];
    const width = Math.min(dims[0], w),
      height = Math.min(dims[1], h);
    const offset = main ? 0 : (apps.size % 4) * 19;
    return {
      width,
      height,
      left: Math.min(w - width, Math.max(0, (w - width) / 2 + (w > 850 ? 20 : 0) + offset)),
      top: Math.min(h - height, Math.max(0, (h - height) * 0.41 + offset)),
    };
  }
  function setRect(el: HTMLElement, rect: Rect) {
    for (const [k, v] of Object.entries(rect)) el.style.setProperty(k, Math.round(v) + "px");
  }
  function maximize(id: WindowId) {
    const app = apps.get(id)!;
    sound(app.el.classList.toggle("maximized") ? "maximize" : "restoreDown");
    updateChrome(id);
  }
  function updateChrome(id: WindowId) {
    const app = apps.get(id)!;
    const title = titleOf(id);
    app.el.setAttribute("aria-label", title);
    $(".title-bar-text", app.el).innerHTML =
      icon(iconOf(id)) + `<span class="title-caption">${escapeHTML(title)}</span>`;
    for (const b of app.el.querySelectorAll<HTMLButtonElement>(".title-bar-controls button")) {
      const key = b.dataset.control!,
        name = key === "Maximize" && app.el.classList.contains("maximized") ? "Restore" : key;
      // 98.css draws the control glyph from its English aria-label.
      b.setAttribute("aria-label", name);
      b.title = tr(name);
    }
  }
  function openWindow(id: WindowId) {
    let app = apps.get(id);
    if (!app) {
      const el = document.createElement("section");
      el.className = "window app-window";
      el.dataset.window = id;
      el.tabIndex = -1;
      el.setAttribute("role", "region");
      el.innerHTML = `<div class="title-bar"><div class="title-bar-text"></div><div class="title-bar-controls">${["Minimize", "Maximize", "Close"].map((k) => `<button aria-label="${k}" data-control="${k}"></button>`).join("")}</div></div><div class="frame"></div>`;
      layer.append(el);
      app = { el, frame: $(".frame", el) };
      apps.set(id, app);
      sound("open");
      setRect(el, usableRect(id));
      if (id === "browser" && desk.clientWidth < 620 && desk.clientHeight < 440)
        el.classList.add("maximized");
      el.addEventListener(
        "pointerdown",
        () => {
          if (active !== id) setActive(id);
        },
        true,
      );
      el.addEventListener("focusin", () => {
        if (active !== id) setActive(id);
      });
      $(".title-bar-controls", el).onclick = (e) => {
        const key = closest(e, "button")?.dataset.control;
        if (key === "Minimize") minimize(id);
        if (key === "Maximize") maximize(id);
        if (key === "Close") closeWindow(id);
      };
      const bar = $(".title-bar", el);
      bar.ondblclick = (e) => {
        if (!closest(e, "button")) maximize(id);
      };
      bar.onpointerdown = (e) => {
        if (e.button !== 0 || closest(e, "button") || el.classList.contains("maximized")) return;
        const dx = e.clientX - el.offsetLeft,
          dy = e.clientY - el.offsetTop;
        bar.setPointerCapture(e.pointerId);
        bar.onpointermove = (move) =>
          setRect(el, {
            left: Math.max(0, Math.min(desk.clientWidth - el.offsetWidth, move.clientX - dx)),
            top: Math.max(0, Math.min(desk.clientHeight - bar.offsetHeight, move.clientY - dy)),
          });
        bar.onlostpointercapture = () => {
          bar.onpointermove = null;
        };
      };
      renderWindow(id);
    }
    setActive(id, true);
    return app;
  }
  window.addEventListener("resize", () => {
    dismiss();
    for (const { el } of apps.values())
      if (!el.hidden && !el.classList.contains("maximized"))
        setRect(el, {
          left: Math.max(0, Math.min(el.offsetLeft, desk.clientWidth - el.offsetWidth)),
          top: Math.max(0, Math.min(el.offsetTop, desk.clientHeight - el.offsetHeight)),
        });
  });

  return {
    apps,
    minimize,
    get active() {
      return active;
    },
    drawTasks,
    setActive,
    closeWindow,
    showDesktop,
    maximize,
    openWindow,
    updateChrome,
  };
}
