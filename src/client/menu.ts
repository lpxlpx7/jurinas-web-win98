import { element as $ } from "./dom.ts";
import { icon, escapeHTML } from "../site/html.ts";
export type MenuItem = {
  disabled?: boolean;
  checked?: boolean;
  /** Draws a radio bullet instead of a check mark when the item is checked. */
  radio?: boolean;
  /** The default command, drawn in bold like Windows 98's double-click action. */
  bold?: boolean;
  shortcut?: string;
} & (
  | { label: string; ic?: string; callback: () => void; children?: never }
  | { label: string; ic?: string; children: MenuItems; callback?: never }
);
export type MenuItems = Array<MenuItem | null>;
type MenuOptions = { start?: boolean; above?: boolean; right?: boolean; point?: { x: number; y: number } };
const popup = $("#popup");
let popupOwner: HTMLElement | null = null;
let hoverTimer = 0;
let menuSound: (event: "popup" | "command") => void = () => {};
/** Plays the Windows 98 "Menu popup" and "Menu command" sound events. */
export function setMenuSound(play: typeof menuSound) {
  menuSound = play;
}
/** Turns "Arrange &Icons" into "Arrange <u>I</u>cons"; "&&" stands for a literal ampersand. */
function mnemonicHTML(label: string): { html: string; key: string } {
  let html = "",
    key = "";
  for (let i = 0; i < label.length; i++) {
    const ch = label[i];
    if (ch === "&" && i + 1 < label.length) {
      const next = label[++i];
      if (next === "&") html += "&amp;";
      else {
        if (!key) key = next.toLowerCase();
        html += "<u>" + escapeHTML(next) + "</u>";
      }
    } else html += escapeHTML(ch);
  }
  return { html, key };
}

export function dismiss(restoreFocus = false) {
  clearTimeout(hoverTimer);
  if (popup.hidden) return;
  popup.hidden = true;
  popupOwner?.setAttribute("aria-expanded", "false");
  if (restoreFocus && popupOwner?.isConnected) popupOwner.focus({ preventScroll: true });
  popupOwner = null;
  popup.replaceChildren();
}
export function menu(owner: HTMLElement, items: MenuItems, options: MenuOptions = {}) {
  if (!options.point && !popup.hidden && popupOwner === owner) {
    dismiss(true);
    return;
  }
  dismiss();
  popupOwner = owner;
  owner.setAttribute("aria-expanded", "true");
  popup.classList.toggle("start-menu", !!options.start);
  popup.classList.toggle("context-popup", !!options.point);
  if (options.start) {
    const band = document.createElement("div");
    band.className = "start-band";
    popup.append(band);
  }
  const list = document.createElement("div");
  list.setAttribute("role", "menu");
  popup.append(list);
  function clearSub() {
    popup.querySelector(".cascade")?.remove();
    list.querySelector('[aria-expanded="true"]')?.setAttribute("aria-expanded", "false");
  }
  function addItems(parent: HTMLElement, entries: MenuItems, large: boolean) {
    for (const item of entries) {
      if (!item) {
        parent.append(document.createElement("hr"));
        continue;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-item";
      btn.setAttribute("role", "menuitem");
      const label = mnemonicHTML(item.label);
      btn.innerHTML =
        (item.ic ? icon(item.ic, large ? 32 : 16) : "") + '<span class="menu-label">' + label.html + "</span>";
      if (label.key) btn.dataset.mnemonic = label.key;
      // Shortcut menus keep disabled commands reachable: Windows 98 highlights them in grey as you pass over them.
      const inert = !!item.disabled;
      if (options.point && inert) btn.setAttribute("aria-disabled", "true");
      else btn.disabled = inert;
      if (item.bold) btn.classList.add("menu-default");
      if (options.point)
        btn.insertAdjacentHTML(
          "afterbegin",
          '<span class="command-mark' +
            (item.checked ? (item.radio ? " radio" : " check") : "") +
            '" aria-hidden="true"></span>',
        );
      if (item.checked !== undefined) {
        btn.setAttribute("role", "menuitemcheckbox");
        btn.setAttribute("aria-checked", String(item.checked));
      }
      if (item.shortcut)
        btn.insertAdjacentHTML(
          "beforeend",
          '<span class="menu-key">' + escapeHTML(item.shortcut) + "</span>",
        );
      if (item.children) {
        btn.setAttribute("aria-haspopup", "menu");
        btn.setAttribute("aria-expanded", "false");
        btn.insertAdjacentHTML("beforeend", '<span class="menu-arrow" aria-hidden="true"></span>');
        const expand = (focus = false) => {
          if (btn.getAttribute("aria-expanded") !== "true") menuSound("popup");
          clearSub();
          btn.setAttribute("aria-expanded", "true");
          const sub = document.createElement("div");
          sub.className = "window cascade";
          sub.setAttribute("role", "menu");
          sub.tabIndex = -1;
          popup.append(sub);
          addItems(sub, item.children!, false);
          const r = btn.getBoundingClientRect(),
            w = sub.offsetWidth,
            h = sub.offsetHeight;
          sub.style.left =
            Math.max(
              1,
              Math.min(
                innerWidth - w - 2,
                r.right + w <= innerWidth ? r.right - 2 : Math.max(1, r.left - w + 2),
              ),
            ) + "px";
          // Windows 98 lines a submenu's first item up with its parent item, so the frame sits 3px higher.
          const frame = options.point ? 3 : 0;
          sub.style.top = Math.max(1, Math.min(r.top - frame, innerHeight - h - 3)) + "px";
          if (focus) $("button", sub)?.focus();
        };
        btn.onpointerenter = (e) => {
          if (e.pointerType !== "mouse") return;
          clearTimeout(hoverTimer);
          if (!options.point) {
            expand();
            return;
          }
          btn.focus({ preventScroll: true });
          // Windows 98 waits about 400ms (MenuShowDelay) before a hovered submenu opens.
          if (!inert && btn.getAttribute("aria-expanded") !== "true") hoverTimer = window.setTimeout(expand, 400);
        };
        btn.onpointerleave = (e) => {
          clearTimeout(hoverTimer);
          if (options.point) unhighlight(btn, e);
        };
        btn.onclick = () => {
          if (!inert) expand(true);
        };
        btn.onkeydown = (e) => {
          if (e.key === "ArrowRight" && !inert) {
            e.preventDefault();
            expand(true);
          }
        };
      } else {
        if (large) btn.onpointerenter = clearSub;
        else if (options.point)
          btn.onpointerenter = (e) => {
            if (e.pointerType !== "mouse") return;
            clearTimeout(hoverTimer);
            if (parent === list) clearSub();
            btn.focus({ preventScroll: true });
          };
          btn.onpointerleave = (e) => unhighlight(btn, e);
        btn.onclick = () => {
          if (inert) return;
          dismiss(true);
          menuSound("command");
          item.callback();
        };
      }
      parent.append(btn);
    }
  }
  /** The pointer left an item for empty menu space or the desktop: Windows 98 drops the highlight. */
  function unhighlight(btn: HTMLButtonElement, e: PointerEvent) {
    if (e.pointerType !== "mouse" || document.activeElement !== btn) return;
    const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest(".menu-item") : null;
    if (!next) btn.closest<HTMLElement>('[role="menu"]')?.focus({ preventScroll: true });
  }
  addItems(list, items, !!options.start);
  menuSound("popup");
  popup.hidden = false;
  const r = owner.getBoundingClientRect(),
    bounds = popup.getBoundingClientRect();
  popup.style.left =
    Math.max(
      2,
      Math.min(
        options.point ? options.point.x : options.right ? r.right - bounds.width : r.left,
        innerWidth - bounds.width - 2,
      ),
    ) + "px";
  popup.style.top =
    Math.max(
      2,
      Math.min(
        options.point
          ? options.point.y + bounds.height <= innerHeight
            ? options.point.y
            : options.point.y - bounds.height
          : options.above
            ? r.top - bounds.height
            : r.bottom,
        innerHeight - bounds.height - 2,
      ),
    ) + "px";
  if (options.point) {
    // A shortcut menu opens with nothing highlighted; the menu itself holds focus for the arrow keys.
    list.tabIndex = -1;
    list.focus({ preventScroll: true });
  } else list.querySelector<HTMLElement>("button:not(:disabled)")?.focus({ preventScroll: true });
}
document.addEventListener(
  "pointerdown",
  (e) => {
    if (
      !popup.hidden &&
      !popup.contains(e.target instanceof Node ? e.target : null) &&
      // A shortcut menu closes on any click outside it, even on the desktop or taskbar that owns it.
      (popup.classList.contains("context-popup") ||
        !popupOwner?.contains(e.target instanceof Node ? e.target : null))
    )
      dismiss();
  },
  true,
);
popup.addEventListener("keydown", (e) => {
  const group = document.activeElement?.closest('[role="menu"]') ?? popup;
  const items = [...group.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")],
    index = items.findIndex((item) => item === document.activeElement);
  if (group.classList.contains("cascade") && ["ArrowLeft", "Escape"].includes(e.key)) {
    e.preventDefault();
    const parent = $('[aria-expanded="true"]', popup);
    group.remove();
    parent?.setAttribute("aria-expanded", "false");
    parent?.focus();
    return;
  }
  if (e.key === "Escape") {
    e.preventDefault();
    dismiss(true);
    return;
  }
  const positions: Record<string, number> = {
    ArrowDown: (index + 1) % items.length,
    ArrowUp: index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length,
    Home: 0,
    End: items.length - 1,
  };
  const letter = e.key.length === 1 && !e.ctrlKey && !e.metaKey ? e.key.toLowerCase() : "";
  if (letter) {
    const matches = items.filter(
      (item) => item.dataset.mnemonic === letter && item.getAttribute("aria-disabled") !== "true",
    );
    if (matches.length) {
      e.preventDefault();
      // One match runs its command; several matches cycle focus, as in Windows 98.
      if (matches.length === 1) matches[0].click();
      else matches[(matches.indexOf(items[index]) + 1) % matches.length].focus();
      return;
    }
  }
  const to = positions[e.key];
  if (to !== undefined) {
    e.preventDefault();
    items[to].focus();
  }
});
