import { element as $, closest } from "./dom.ts";
import { icon, escapeHTML } from "../site/html.ts";
import { menu, type MenuItem, type MenuItems } from "./menu.ts";
import { registry, desktopOrder, type AppId, type FolderId } from "./apps.ts";
import { messageBox, shortcutWizard, type MessageKind } from "./shell-dialogs.ts";
import {
  fileProperties,
  systemProperties,
  recycleProperties,
  networkProperties,
  internetProperties,
  displayProperties,
  type DisplaySettings,
  type DisplayPage,
  type RecycleSettings,
  type SheetRow,
} from "./property-sheets.ts";

type SystemId = (typeof desktopOrder)[number];
type FileKind = "folder" | "bitmap" | "text" | "wave" | "shortcut";
type Target = { app: AppId } | { item: string } | { command: string };
type Item = {
  id: string;
  system?: SystemId;
  kind?: FileKind;
  /** A created file's name, or the new name of a renamed system icon. */
  name?: string;
  target?: Target;
  created: Date;
};
type Hooks = {
  tr: (key: string) => string;
  locale: () => string;
  launch: (id: AppId) => void;
  explore: (id: FolderId) => void;
  openFolder: (name: string) => void;
  find: () => void;
  mail: () => void;
  /** Returns how to open a command line, or null when Windows could not find it. */
  resolve: (command: string) => (() => void) | null;
  suggestName: (command: string) => string;
  binChanged: () => void;
  binEmptied: () => void;
  error: () => void;
  question: () => void;
  deselectWindows: () => void;
};

const files: Record<FileKind, { ic: string; type: string; fresh: string; ext: string; size: number }> = {
  folder: { ic: "folder", type: "File Folder", fresh: "New Folder", ext: "", size: 0 },
  bitmap: { ic: "paint-file", type: "Bitmap Image", fresh: "New Bitmap Image", ext: ".bmp", size: 0 },
  text: { ic: "notepad-file", type: "Text Document", fresh: "New Text Document", ext: ".txt", size: 0 },
  wave: { ic: "wave-file", type: "Wave Sound", fresh: "New Wave Sound", ext: ".wav", size: 58 },
  shortcut: { ic: "html", type: "Shortcut", fresh: "New Shortcut", ext: ".lnk", size: 377 },
};
const systemTypes: Record<SystemId, string> = {
  computer: "System Folder",
  documents: "System Folder",
  network: "System Folder",
  bin: "System Folder",
  browser: "System Folder",
  contact: "Application",
};
/** Windows 98 Second Edition shipped on 5 May 1999; the system icons carry that date. */
const shipped = new Date(1999, 4, 5, 22, 22);
const invalidChars = /[\\/:*?"<>|]/;

export function createDesktopIcons(hooks: Hooks) {
  const { tr } = hooks;
  const desk = $("#desktop"),
    host = $("#shortcuts");
  let items: Item[] = desktopOrder.map((system) => ({ id: system, system, created: shipped }));
  let recycled: Item[] = [];
  let selected: string | null = null;
  let clipboard: { id: string; cut: boolean } | null = null;
  let counter = 0;
  const settings = { wallpaper: "clouds", mode: "stretch", web: false, auto: true } as DisplaySettings & {
    auto: boolean;
  };
  try {
    const saved = JSON.parse(localStorage.getItem("jurina-98-desktop") ?? "{}");
    if (saved?.wallpaper === "none" || saved?.wallpaper === "clouds") settings.wallpaper = saved.wallpaper;
    if (["center", "tile", "stretch"].includes(saved?.mode)) settings.mode = saved.mode;
    if (typeof saved?.web === "boolean") settings.web = saved.web;
    if (typeof saved?.auto === "boolean") settings.auto = saved.auto;
  } catch {}

  const bin: RecycleSettings = { shared: true, nuke: false, percent: 10, confirm: true };
  try {
    const saved = JSON.parse(localStorage.getItem("jurina-98-recycle") ?? "{}");
    for (const key of ["shared", "nuke", "confirm"] as const) if (typeof saved?.[key] === "boolean") bin[key] = saved[key];
    if (Number.isFinite(saved?.percent)) bin.percent = Math.max(0, Math.min(100, saved.percent));
  } catch {}

  const find = (id: string | null | undefined) => items.find((item) => item.id === id);
  const nameOf = (item: Item) => item.name ?? tr(registry[item.system!][0]);
  const iconOf = (item: Item): string => {
    if (item.system) return registry[item.system][1];
    if (item.kind !== "shortcut") return files[item.kind!].ic;
    const target = item.target!;
    if ("app" in target) return registry[target.app][1];
    if ("item" in target) {
      const linked = find(target.item);
      return linked ? iconOf(linked) : "html";
    }
    return "html";
  };
  const typeOf = (item: Item) => tr(item.system ? systemTypes[item.system] : files[item.kind!].type);
  const sizeOf = (item: Item) => (item.kind ? files[item.kind].size : 0);
  const button = (id: string) => host.querySelector<HTMLButtonElement>(`[data-item="${CSS.escape(id)}"]`);

  function applyDisplay() {
    desk.dataset.wallpaper = settings.wallpaper;
    desk.dataset.mode = settings.mode;
    document.body.classList.toggle("web-desktop", settings.web);
    try {
      localStorage.setItem("jurina-98-desktop", JSON.stringify(settings));
    } catch {}
  }
  function draw() {
    host.innerHTML = items
      .map((item) => {
        const name = nameOf(item);
        const arrow = item.kind === "shortcut" ? icon("shortcut", 32).replace('class="pixel"', 'class="pixel link-arrow"') : "";
        const cut = clipboard?.cut && clipboard.id === item.id ? " cut" : "";
        return `<button type="button" class="desk-icon${item.id === selected ? " selected" : ""}${cut}" data-item="${escapeHTML(item.id)}" title="${escapeHTML(name)}"><span class="desk-glyph" style="--icon:url(assets/icons/${iconOf(item)}-32x32.png)">${icon(iconOf(item), 32)}${arrow}</span><span class="icon-caption">${escapeHTML(name)}</span></button>`;
      })
      .join("");
  }
  function select(id: string | null, focus = false) {
    selected = id;
    for (const el of host.querySelectorAll<HTMLElement>(".desk-icon"))
      el.classList.toggle("selected", el.dataset.item === id);
    if (focus && id) button(id)?.focus({ preventScroll: true });
  }
  function refresh() {
    // Windows 98 blanks the desktop icons for a moment while it re-reads the desktop folder.
    host.style.visibility = "hidden";
    draw();
    setTimeout(() => (host.style.visibility = ""), 120);
  }

  function message(title: string, text: string, kind: MessageKind, buttons: [string, string][] = [["ok", "OK"]]) {
    // chord.wav is Asterisk, Exclamation and Critical Stop in Windows 98; Question gets its own sound.
    if (kind === "question") hooks.question();
    else hooks.error();
    return messageBox(title, text, kind, buttons);
  }
  const yesNo: [string, string][] = [
    ["yes", tr("&Yes").replace("&", "")],
    ["no", tr("&No").replace("&", "")],
  ];

  function open(item: Item) {
    if (item.system) {
      hooks.launch(item.system);
      return;
    }
    if (item.kind === "folder") {
      hooks.openFolder(nameOf(item));
      return;
    }
    if (item.kind === "shortcut") {
      const target = item.target!;
      if ("app" in target) hooks.launch(target.app);
      else if ("item" in target) {
        const linked = find(target.item);
        if (linked) open(linked);
        else
          void message(
            tr("Missing Shortcut"),
            tr("The item '%s' that this shortcut refers to has been changed or moved.").replace("%s", nameOf(item)),
            "warning",
          );
      } else {
        const run = hooks.resolve(target.command);
        if (run) run();
        else
          void message(
            tr("Missing Shortcut"),
            tr("Windows cannot find '%s'.").replace("%s", target.command),
            "error",
          );
      }
      return;
    }
    void message(
      nameOf(item),
      tr("Windows cannot open this file because the program that opens it is not installed on this desktop."),
      "error",
    );
  }

  function uniqueName(base: string) {
    const taken = new Set(items.map((item) => nameOf(item).toLowerCase()));
    if (!taken.has(base.toLowerCase())) return base;
    for (let n = 2; ; n++) if (!taken.has(`${base} (${n})`.toLowerCase())) return `${base} (${n})`;
  }
  function add(item: Omit<Item, "id" | "created">, renameNow = false) {
    const made: Item = { ...item, id: "item-" + ++counter, created: new Date() };
    items.push(made);
    draw();
    select(made.id, true);
    if (renameNow) rename(made.id);
    return made;
  }
  function createNew(kind: Exclude<FileKind, "shortcut">) {
    add({ kind, name: uniqueName(tr(files[kind].fresh)) }, true);
  }
  function shortcutTo(item: Item) {
    const target: Target = item.system ? { app: item.system } : item.target ?? { item: item.id };
    add({ kind: "shortcut", name: uniqueName(tr("Shortcut to %s").replace("%s", nameOf(item))), target });
  }
  function createShortcut(item: Item) {
    if (!item.system) {
      shortcutTo(item);
      return;
    }
    void message(
      tr("Shortcut"),
      tr("Windows cannot create a shortcut here.\n\nDo you want the shortcut to be placed on the desktop instead?"),
      "question",
      yesNo,
    ).then((answer) => {
      if (answer === "yes") shortcutTo(item);
    });
  }
  function newShortcut() {
    shortcutWizard(
      tr,
      (command) => !!hooks.resolve(command),
      hooks.suggestName,
      (command) =>
        message(
          tr("Create Shortcut"),
          tr("The file %s specified in the Command line box is not valid. Make sure the path and file name are correct.").replace(
            "%s",
            command,
          ),
          "error",
        ),
      (command, name) => add({ kind: "shortcut", name: uniqueName(name), target: { command } }),
    );
  }

  function remove(item: Item) {
    const name = nameOf(item);
    // With "Do not move files to the Recycle Bin" set, Windows 98 asks to delete the file for good.
    const nuke = bin.nuke && !item.system;
    const question = item.system
      ? tr("Are you sure you want to remove '%s' from the desktop?")
      : nuke
        ? tr("Are you sure you want to delete '%s'?")
        : tr("Are you sure you want to send '%s' to the Recycle Bin?");
    const asked: Promise<string> = bin.confirm
      ? message(tr(item.system ? "Confirm Delete" : "Confirm File Delete"), question.replace("%s", name), "question", yesNo)
      : Promise.resolve("yes");
    void asked.then((answer) => {
      if (answer !== "yes") return;
      items = items.filter((other) => other !== item);
      if (!item.system && !nuke) {
        recycled.push(item);
        hooks.binChanged();
      }
      if (clipboard?.id === item.id) clipboard = null;
      if (selected === item.id) selected = null;
      draw();
    });
  }
  function emptyBin() {
    const text =
      recycled.length === 1
        ? tr("Are you sure you want to delete '%s'?").replace("%s", nameOf(recycled[0]))
        : tr("Are you sure you want to delete these %s items?").replace("%s", String(recycled.length));
    void message(
      tr(recycled.length === 1 ? "Confirm File Delete" : "Confirm Multiple File Delete"),
      text,
      "question",
      yesNo,
    ).then((answer) => {
      if (answer !== "yes") return;
      recycled = [];
      hooks.binEmptied();
      hooks.binChanged();
    });
  }

  function renameProblem(item: Item, value: string) {
    return !value
      ? tr("You must type a filename.")
      : invalidChars.test(value)
        ? tr('A filename cannot contain any of the following characters:\n\\ / : * ? " < > |')
        : items.some((other) => other !== item && nameOf(other).toLowerCase() === value.toLowerCase())
          ? tr("Cannot rename %s: A file with the name you specified already exists. Specify a different filename.").replace(
              "%s",
              nameOf(item),
            )
          : "";
  }
  function rename(id: string) {
    const item = find(id),
      el = button(id);
    if (!item || !el) return;
    host.querySelector(".icon-rename")?.remove();
    const caption = $(".icon-caption", el);
    const field = document.createElement("textarea");
    field.className = "icon-rename";
    field.value = nameOf(item);
    field.spellcheck = false;
    field.setAttribute("aria-label", tr("Rename"));
    const box = el.getBoundingClientRect(),
      area = host.getBoundingClientRect(),
      text = caption.getBoundingClientRect();
    field.style.left = box.left - area.left + "px";
    field.style.top = text.top - area.top - 1 + "px";
    field.style.width = box.width + "px";
    caption.style.visibility = "hidden";
    host.append(field);
    const fit = () => {
      field.style.height = "0";
      field.style.height = field.scrollHeight + 2 + "px";
    };
    fit();
    field.focus();
    field.select();
    let done = false;
    const finish = (save: boolean) => {
      if (done) return;
      done = true;
      const value = field.value.trim();
      field.remove();
      caption.style.visibility = "";
      if (!save || value === nameOf(item)) {
        el.focus({ preventScroll: true });
        return;
      }
      const problem = renameProblem(item, value);
      if (problem) {
        void message(tr("Error Renaming File"), problem, "error").then(() => rename(id));
        return;
      }
      item.name = value;
      draw();
      select(id, true);
    };
    field.oninput = fit;
    field.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        finish(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        finish(false);
      }
    };
    field.onblur = () => finish(true);
  }

  function dosName(item: Item) {
    const ext = files[item.kind!].ext;
    const stem = nameOf(item).toUpperCase().replace(/[^A-Z0-9]/g, "");
    return (stem.length > 8 ? stem.slice(0, 6) + "~1" : stem || "FILE~1") + ext.toUpperCase();
  }
  function properties(item: Item) {
    const when = (date: Date) =>
      date.toLocaleString(hooks.locale(), { dateStyle: "long", timeStyle: "short" });
    const day = (date: Date) => date.toLocaleDateString(hooks.locale(), { dateStyle: "long" });
    const bytes = (n: number) => `${n.toLocaleString("en-US")} ${tr("bytes")} (${n.toLocaleString("en-US")} ${tr("bytes")})`;
    switch (item.system) {
      case "computer":
        systemProperties(tr, "Jurina");
        return;
      case "bin":
        recycleProperties(tr, bin, (next) => {
          Object.assign(bin, next);
          try {
            localStorage.setItem("jurina-98-recycle", JSON.stringify(bin));
          } catch {}
        });
        return;
      case "network":
        networkProperties(tr);
        return;
      case "browser":
        internetProperties(tr, "https://jurina.org/98/");
        return;
    }
    const title = tr("%s Properties").replace("%s", nameOf(item));
    if (item.system) {
      // My Documents and Outlook Express: a General page like a folder's or a program's.
      const rows: SheetRow[] =
        item.system === "documents"
          ? [[tr("Type:"), typeOf(item)], [tr("Target:"), "C:\\My Documents"], "-", [tr("Created:"), when(item.created)]]
          : [
              [tr("Type:"), typeOf(item)],
              [tr("Location:"), "C:\\Program Files\\Outlook Express"],
              "-",
              [tr("Created:"), when(item.created)],
            ];
      fileProperties(tr, { title, ic: iconOf(item), name: nameOf(item), fixedName: true, rows });
      return;
    }
    const folder = item.kind === "folder",
      shortcut = item.kind === "shortcut";
    const rows: SheetRow[] = [
      [tr("Type:"), shortcut ? tr("Shortcut") : typeOf(item)],
      [tr("Location:"), "C:\\WINDOWS\\Desktop"],
      [tr("Size:"), bytes(shortcut ? 289 : sizeOf(item))],
    ];
    if (folder) rows.push([tr("Contains:"), tr("0 Files, 0 Folders")]);
    rows.push("-", [tr("MS-DOS name:"), dosName(item)], [tr("Created:"), when(item.created)]);
    if (!folder) rows.push([tr("Modified:"), when(item.created)], [tr("Accessed:"), day(new Date())]);
    let page: Parameters<typeof fileProperties>[1]["shortcut"];
    if (shortcut) {
      const target = item.target!;
      const linked = "item" in target ? find(target.item) : undefined;
      // The programs behind the desktop's application icons, where Windows 98 installs them.
      const programs: Partial<Record<AppId, [string, string]>> = {
        browser: ["Internet Explorer", '"C:\\Program Files\\Internet Explorer\\IEXPLORE.EXE"'],
        contact: ["Outlook Express", '"C:\\Program Files\\Outlook Express\\MSIMN.EXE"'],
      };
      const program = "app" in target ? programs[target.app] : undefined;
      page = {
        targetType: program
          ? tr("Application")
          : "app" in target
            ? tr("System Folder")
            : "command" in target
              ? tr("Internet Shortcut")
              : linked
                ? typeOf(linked)
                : tr("File"),
        targetLocation: program ? program[0] : "app" in target ? "WINDOWS" : "command" in target ? "Internet" : "Desktop",
        target: program
          ? program[1]
          : "command" in target
            ? target.command
            : "app" in target
              ? tr(registry[target.app][0])
              : "C:\\WINDOWS\\Desktop\\" + (linked ? nameOf(linked) : nameOf(item)),
        findTarget: () => open(item),
      };
    }
    fileProperties(tr, {
      title,
      ic: iconOf(item),
      name: nameOf(item),
      rows,
      attributes: { archive: !folder },
      shortcut: page,
      rename: (value) => {
        const problem = renameProblem(item, value);
        if (problem) {
          void message(tr("Error Renaming File"), problem, "error");
          return false;
        }
        item.name = value;
        draw();
        return true;
      },
    });
  }
  function display(page: DisplayPage) {
    displayProperties(tr, settings, page, (next) => {
      Object.assign(settings, next);
      applyDisplay();
    });
  }

  const command = (label: string, callback: () => void, extra: Partial<MenuItem> = {}): MenuItem =>
    ({ label: tr(label), callback, ...extra }) as MenuItem;
  const notReady = () =>
    void message(tr("3½ Floppy (A:)"), tr("A:\\ is not accessible.\n\nThe device is not ready."), "error", [
      ["retry", tr("&Retry").replace("&", "")],
      ["cancel", tr("Cancel")],
    ]).then((answer) => {
      if (answer === "retry") notReady();
    });
  const noPrinter = () =>
    void message(
      tr("Print"),
      tr("No printers are installed. To install a printer, click Start, point to Settings, click Printers, and then double-click Add Printer."),
      "info",
    );
  const sendTo = (item: Item): MenuItem => ({
    label: tr("Se&nd To"),
    children: [
      command("3½ Floppy (A)", notReady),
      command("Desktop as Shortcut", () => shortcutTo(item)),
      command("Mail Recipient", hooks.mail),
    ],
  });
  const clip = (item: Item, cut: boolean) => () => {
    clipboard = { id: item.id, cut };
    draw();
  };
  const network = (verb: "map" | "disconnect") => () =>
    void message(
      tr(verb === "map" ? "Map Network Drive" : "Disconnect Network Drive"),
      tr(verb === "map" ? "The network is not present or not started." : "There are no network drives to disconnect."),
      verb === "map" ? "error" : "info",
    );
  function itemMenu(item: Item): MenuItems {
    const openItem = command(item.system === "browser" ? "Open &Home Page" : "&Open", () => open(item), { bold: true });
    const tail: MenuItems = [
      command("Create &Shortcut", () => createShortcut(item)),
      command("&Delete", () => remove(item)),
      command("Rena&me", () => rename(item.id)),
      null,
      command("P&roperties", () => properties(item)),
    ];
    switch (item.system) {
      case "computer":
        return [
          openItem,
          command("&Explore", () => hooks.explore("computer")),
          command("&Find...", hooks.find),
          null,
          command("Map &Network Drive...", network("map")),
          command("Dis&connect Network Drive...", network("disconnect")),
          null,
          command("Create &Shortcut", () => createShortcut(item)),
          command("Rena&me", () => rename(item.id)),
          null,
          command("P&roperties", () => properties(item)),
        ];
      case "network":
        return [
          openItem,
          command("&Explore", () => hooks.explore("network")),
          command("Find &Computer...", hooks.find),
          null,
          command("Map &Network Drive...", network("map")),
          command("Dis&connect Network Drive...", network("disconnect")),
          null,
          command("Create &Shortcut", () => createShortcut(item)),
          command("Rena&me", () => rename(item.id)),
          null,
          command("P&roperties", () => properties(item)),
        ];
      case "bin":
        return [
          openItem,
          command("&Explore", () => hooks.explore("bin")),
          command("Empty Recycle &Bin", emptyBin, { disabled: recycled.length === 0 }),
          null,
          command("Create &Shortcut", () => createShortcut(item)),
          null,
          command("P&roperties", () => properties(item)),
        ];
      case "documents":
        return [
          openItem,
          command("&Explore", () => hooks.explore("documents")),
          command("&Find...", hooks.find),
          null,
          sendTo(item),
          null,
          command("Cu&t", clip(item, true)),
          command("&Copy", clip(item, false)),
          null,
          ...tail,
        ];
      case "browser":
      case "contact":
        return [openItem, null, ...tail];
    }
    if (item.kind === "folder")
      return [
        openItem,
        command("&Explore", () => open(item)),
        command("&Find...", hooks.find),
        null,
        sendTo(item),
        null,
        command("Cu&t", clip(item, true)),
        command("&Copy", clip(item, false)),
        null,
        ...tail,
      ];
    return [
      openItem,
      ...(item.kind === "text" || item.kind === "bitmap" ? [command("&Print", noPrinter)] : []),
      null,
      sendTo(item),
      null,
      command("Cu&t", clip(item, true)),
      command("&Copy", clip(item, false)),
      null,
      ...tail,
    ];
  }

  let sortKey: "name" | "type" | "size" | "date" | null = null;
  function arrange(key: "name" | "type" | "size" | "date") {
    sortKey = key;
    // Windows 98 keeps the system icons first in their fixed order and sorts only the files after them.
    const system = items.filter((item) => item.system);
    const rest = items.filter((item) => !item.system);
    const byName = (a: Item, b: Item) => nameOf(a).localeCompare(nameOf(b), hooks.locale(), { numeric: true });
    const compare = {
      name: byName,
      type: (a: Item, b: Item) => typeOf(a).localeCompare(typeOf(b), hooks.locale()) || byName(a, b),
      size: (a: Item, b: Item) => sizeOf(a) - sizeOf(b) || byName(a, b),
      date: (a: Item, b: Item) => b.created.getTime() - a.created.getTime() || byName(a, b),
    }[key];
    items = [...system, ...rest.sort(compare)];
    draw();
  }
  function paste(shortcut: boolean) {
    const source = find(clipboard?.id);
    if (!source || !clipboard) return;
    if (shortcut) {
      shortcutTo(source);
      return;
    }
    if (clipboard.cut) {
      // Cutting and pasting back onto the same desktop leaves the item where it was.
      clipboard = null;
      draw();
      return;
    }
    add({ ...source, name: uniqueName(tr("Copy of %s").replace("%s", nameOf(source))) });
  }
  function desktopMenu(): MenuItems {
    const source = find(clipboard?.id);
    return [
      {
        label: tr("Active &Desktop"),
        children: [
          command(
            "&View As Web Page",
            () => {
              settings.web = !settings.web;
              applyDisplay();
            },
            { checked: settings.web },
          ),
          null,
          command("&Customize my Desktop...", () => display("web")),
          command("&Update Now", refresh),
        ],
      },
      {
        label: tr("Arrange &Icons"),
        children: [
          command("by &Name", () => arrange("name")),
          command("by &Type", () => arrange("type")),
          command("by Si&ze", () => arrange("size")),
          command("by &Date", () => arrange("date")),
          null,
          command(
            "&Auto Arrange",
            () => {
              settings.auto = !settings.auto;
              applyDisplay();
            },
            { checked: settings.auto },
          ),
        ],
      },
      command("Line &up Icons", () => (sortKey ? arrange(sortKey) : refresh()), { disabled: settings.auto }),
      null,
      command("R&efresh", refresh),
      null,
      command("&Paste", () => paste(false), { disabled: !source || !!source.system }),
      command("Paste &Shortcut", () => paste(true), { disabled: !source }),
      null,
      {
        label: tr("Ne&w"),
        children: [
          command("&Folder", () => createNew("folder")),
          command("&Shortcut", newShortcut),
          null,
          command("Bitmap Image", () => createNew("bitmap")),
          command("Text Document", () => createNew("text")),
          command("Wave Sound", () => createNew("wave")),
        ],
      },
      null,
      command("P&roperties", () => display("background")),
    ];
  }

  function showMenu(target: Element, x: number, y: number) {
    const el = target.closest<HTMLButtonElement>(".desk-icon");
    const item = find(el?.dataset.item);
    if (item && el) {
      select(item.id);
      menu(el, itemMenu(item), { point: { x, y } });
    } else {
      select(null);
      hooks.deselectWindows();
      menu(desk, desktopMenu(), { point: { x, y } });
    }
  }
  const onDesktop = (target: EventTarget | null): target is Element =>
    target instanceof Element && desk.contains(target) && !target.closest(".app-window");

  host.addEventListener("click", (e) => {
    const el = closest(e, ".desk-icon");
    const item = find(el?.dataset.item);
    if (!item) return;
    select(item.id);
    const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (!canHover || e.detail === 0 || e.detail === 2) open(item);
  });
  desk.addEventListener("pointerdown", (e) => {
    if (e.target === desk || e.target === host) {
      select(null);
      hooks.deselectWindows();
    }
  });
  desk.addEventListener("contextmenu", (e) => {
    if (!onDesktop(e.target) || e.target.closest("textarea")) return;
    e.preventDefault();
    showMenu(e.target, e.clientX, e.clientY);
  });
  desk.addEventListener("keydown", (e) => {
    if (!onDesktop(e.target) || e.target.closest("textarea")) return;
    const item = find(e.target.closest<HTMLElement>(".desk-icon")?.dataset.item);
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault();
      const box = (item ? button(item.id)! : e.target).getBoundingClientRect();
      showMenu(e.target, box.left + box.width / 2, box.top + box.height / 2);
    } else if (e.key === "F5") {
      e.preventDefault();
      refresh();
    } else if (item && e.key === "F2" && item.system !== "bin") {
      e.preventDefault();
      rename(item.id);
    } else if (item && e.key === "Delete" && !["computer", "network", "bin"].includes(item.system ?? "")) {
      e.preventDefault();
      remove(item);
    }
  });

  applyDisplay();
  return {
    draw,
    recycled: () =>
      recycled.map((item) => ({ label: nameOf(item), ic: iconOf(item), callback: () => properties(item) })),
  };
}
