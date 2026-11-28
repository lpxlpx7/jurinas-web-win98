import { element } from "./dom.ts";
import { menu, type MenuItem, type MenuItems } from "./menu.ts";
import { arrange, moveOrSize } from "./window-commands.ts";
import { taskbarProperties } from "./property-sheets.ts";
import type { createWindowManager } from "./windows.ts";
import type { WindowId } from "./apps.ts";

type Hooks = {
  tr: (key: string) => string;
  manager: ReturnType<typeof createWindowManager>;
  openAddress: (text: string) => void;
  links: () => MenuItems;
  desktop: () => MenuItems;
  folders: () => MenuItems;
};
export function initTaskbarContext({ tr, manager, openAddress, links, desktop, folders }: Hooks) {
  const bar = element(".taskbar"),
    desk = element("#desktop");
  const options = element<HTMLDialogElement>("#taskbar-options");
  const state = {
    quick: true,
    address: false,
    links: false,
    desktop: false,
    top: true,
    hide: false,
    small: false,
    clock: true,
  };
  try {
    const saved = JSON.parse(localStorage.getItem("jurina-98-taskbar") ?? "{}");
    for (const key of Object.keys(state) as (keyof typeof state)[])
      if (typeof saved?.[key] === "boolean") state[key] = saved[key];
  } catch {}
  function apply() {
    element("#quicklaunch").hidden = !state.quick;
    element(".second-grip").hidden = !state.quick;
    element("#clock").hidden = !state.clock;
    element("#task-address").hidden = !state.address;
    element("#task-links").hidden = !state.links;
    element("#task-desktop").hidden = !state.desktop;
    document.body.classList.toggle("bar-auto", state.hide);
    document.body.classList.toggle("bar-behind", !state.top);
    document.body.classList.toggle("small-start", state.small);
    try {
      localStorage.setItem("jurina-98-taskbar", JSON.stringify(state));
    } catch {}
  }
  const checked = (label: string, key: "quick" | "address" | "links" | "desktop"): MenuItem => ({
    label: tr(label),
    checked: state[key],
    callback: () => {
      state[key] = !state[key];
      apply();
    },
  });
  element("#task-address").onsubmit = (e) => {
    e.preventDefault();
    openAddress(element<HTMLInputElement>("#task-url").value);
  };
  element("#task-links").onclick = (e) => menu(e.currentTarget as HTMLElement, links(), { above: true });
  element("#task-desktop").onclick = (e) => menu(e.currentTarget as HTMLElement, desktop(), { above: true });
  let customToolbar: HTMLElement | null = null;
  function chooseToolbar() {
    options.innerHTML = `<form method="dialog"><div class="title-bar"><div class="title-bar-text">${tr("New Toolbar…")}</div><div class="title-bar-controls"><button value="cancel" aria-label="Close"></button></div></div><div class="window-body"><label for="toolbar-folder">${tr("Folder")}</label><select id="toolbar-folder"></select></div><div class="dialog-buttons"><button value="ok">OK</button><button value="cancel">${tr("Cancel")}</button></div></form>`;
    const choices = folders().filter((item) => !!item && !!item.callback);
    const select = element<HTMLSelectElement>("#toolbar-folder", options);
    choices.forEach((item, i) => select.add(new Option(item!.label, String(i))));
    options.onclose = () => {
      if (options.returnValue !== "ok") return;
      const item = choices[select.selectedIndex];
      if (!item) return;
      customToolbar?.remove();
      customToolbar = document.createElement("button");
      customToolbar.className = "extra-bar";
      customToolbar.textContent = item.label;
      customToolbar.onclick = () => item.callback?.();
      bar.insertBefore(customToolbar, element("#tasks"));
    };
    options.returnValue = "cancel";
    options.showModal();
  }
  function properties() {
    taskbarProperties(tr, state, (next) => {
      Object.assign(state, next);
      apply();
    });
  }
  // Returned for Start ▸ Settings ▸ Taskbar & Start Menu.
  const api = { properties: () => properties() };
  const buttonAction = (
    label: string,
    callback: () => void,
    disabled = false,
    shortcut?: string,
  ): MenuItem => ({ label: tr(label), callback, disabled, shortcut });
  let pointer = { x: 0, y: 0 };
  document.addEventListener(
    "pointermove",
    (e) => {
      pointer = { x: e.clientX, y: e.clientY };
    },
    { passive: true },
  );
  function windowItems(id: WindowId): MenuItems {
    const app = manager.apps.get(id)!;
    const el = app.el,
      hidden = el.hidden,
      max = el.classList.contains("maximized");
    const manipulate = (mode: "move" | "size") => {
      manager.setActive(id, true);
      moveOrSize(el, desk, mode, pointer);
    };
    return [
      buttonAction(
        "Restore",
        () => {
          if (!hidden && max) manager.maximize(id);
          manager.openWindow(id);
        },
        !hidden && !max,
      ),
      buttonAction("Move", () => manipulate("move"), hidden || max),
      buttonAction("Size", () => manipulate("size"), hidden || max),
      buttonAction("Minimize", () => manager.minimize(id), hidden),
      buttonAction(
        "Maximize",
        () => {
          manager.openWindow(id);
          if (!max) manager.maximize(id);
        },
        max && !hidden,
      ),
      null,
      buttonAction("Close", () => manager.closeWindow(id), false, "Alt+F4"),
    ];
  }
  type Snapshot = {
    id: WindowId;
    el: HTMLElement;
    css: string;
    max: boolean;
    hidden: boolean;
    arranged: boolean;
  };
  let previous: { list: Snapshot[]; active: WindowId | null; label: string } | null = null;
  function record(label: string) {
    previous = {
      active: manager.active,
      label,
      list: [...manager.apps].map(([id, { el }]) => ({
        id,
        el,
        css: el.style.cssText,
        max: el.classList.contains("maximized"),
        hidden: el.hidden,
        arranged: el.classList.contains("arranged"),
      })),
    };
  }
  function undo() {
    if (!previous) return;
    const before = previous;
    previous = null;
    for (const s of before.list) {
      if (manager.apps.get(s.id)?.el !== s.el) continue;
      s.el.style.cssText = s.css;
      s.el.hidden = s.hidden;
      s.el.classList.toggle("maximized", s.max);
      s.el.classList.toggle("arranged", s.arranged);
      manager.updateChrome(s.id);
    }
    if (before.active && manager.apps.has(before.active)) manager.setActive(before.active, true);
    else manager.drawTasks();
  }
  function barItems(): MenuItems {
    const visible = [...manager.apps].filter(([, w]) => !w.el.hidden);
    const toolbarItems: MenuItems = [
      checked("Address", "address"),
      checked("Links", "links"),
      checked("Desktop", "desktop"),
      checked("Quick Launch", "quick"),
    ];
    if (customToolbar)
      toolbarItems.push({
        label: customToolbar.textContent ?? "",
        checked: true,
        callback: () => {
          customToolbar?.remove();
          customToolbar = null;
        },
      });
    toolbarItems.push(null, buttonAction("New Toolbar…", chooseToolbar));
    const items: MenuItems = [{ label: tr("Toolbars"), children: toolbarItems }, null];
    for (const [label, style] of [
      ["Cascade Windows", "cascade"],
      ["Tile Windows Horizontally", "horizontal"],
      ["Tile Windows Vertically", "vertical"],
    ] as const)
      items.push(
        buttonAction(
          label,
          () => {
            record(style === "cascade" ? "Undo Cascade" : "Undo Tile");
            arrange(
              style,
              visible.map(([, w]) => w),
              desk,
            );
            visible.forEach(([id]) => manager.updateChrome(id));
          },
          visible.length === 0,
        ),
      );
    items.push(
      buttonAction(
        "Minimize All Windows",
        () => {
          record("Undo Minimize All");
          manager.showDesktop();
        },
        !visible.length,
      ),
    );
    if (previous) items.push(buttonAction(previous.label, undo));
    items.push(null, buttonAction("Properties", properties));
    return items;
  }
  function show(target: Element, x: number, y: number) {
    const task = target.closest<HTMLButtonElement>("[data-task]");
    const id = [...manager.apps.keys()].find((key) => key === task?.dataset.task);
    menu(task ?? bar, id ? windowItems(id) : barItems(), { point: { x, y } });
  }
  bar.addEventListener("contextmenu", (e) => {
    if (!(e.target instanceof Element) || e.target.closest("input")) return;
    e.preventDefault();
    show(e.target, e.clientX, e.clientY);
  });
  bar.addEventListener("keydown", (e) => {
    if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
    if (!(e.target instanceof HTMLElement)) return;
    e.preventDefault();
    const b = e.target.getBoundingClientRect();
    show(e.target, b.left, b.top);
  });
  apply();
  return api;
}
