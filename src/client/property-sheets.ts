import { element as $ } from "./dom.ts";
import { icon, escapeHTML as h } from "../site/html.ts";
import { propertySheet, type Tr } from "./shell-dialogs.ts";

/** A row of a General page: a label and its value, or "-" for an etched separator. */
export type SheetRow = [label: string, value: string] | "-";

let beep = () => {};
/** Sets the Default sound played by buttons whose dialog this desktop does not have. */
export function setSheetBeep(play: () => void) {
  beep = play;
}

const rowsHTML = (rows: SheetRow[]) =>
  rows
    .map((row) =>
      row === "-"
        ? "<hr>"
        : `<div class="prop-row"><span>${h(row[0])}</span><span>${h(row[1])}</span></div>`,
    )
    .join("");
const check = (id: string, label: string, on = false, extra = "") =>
  `<div class="field-row"><input type="checkbox" id="${id}"${on ? " checked" : ""} ${extra}><label for="${id}">${h(label)}</label></div>`;
const radio = (name: string, id: string, label: string, on = false, extra = "") =>
  `<div class="field-row"><input type="radio" name="${name}" id="${id}"${on ? " checked" : ""} ${extra}><label for="${id}">${h(label)}</label></div>`;
/** A button for a dialog this desktop does not have; it answers with the Default sound. */
const more = (label: string, extra = "") => `<button type="button" data-more ${extra}>${h(label)}</button>`;
const group = (legend: string, body: string, className = "") =>
  `<fieldset class="${className}"><legend>${h(legend)}</legend>${body}</fieldset>`;
const select = (id: string, options: string[], value = options[0], extra = "") =>
  `<select id="${id}" ${extra}>${options.map((o) => `<option${o === value ? " selected" : ""}>${h(o)}</option>`).join("")}</select>`;
const monitor = (className = "") =>
  `<div class="monitor ${className}"><div class="monitor-screen"></div></div>`;

function wireMore(dialog: HTMLElement) {
  dialog.querySelectorAll<HTMLButtonElement>("[data-more]").forEach((b) => (b.onclick = () => beep()));
}

/* ───────────────────────── Files, folders and shortcuts ───────────────────────── */

export type FileSheet = {
  title: string;
  ic: string;
  name: string;
  /** Read-only name, as for system icons whose name is not a file name. */
  fixedName?: boolean;
  rows: SheetRow[];
  /** Files and folders have the Attributes row; Windows sets Archive on every new file. */
  attributes?: { archive: boolean };
  shortcut?: { targetType: string; targetLocation: string; target: string; findTarget: () => void };
  /** Applies a new name; returns false when it was refused (and the sheet should stay open). */
  rename?: (value: string) => boolean;
};

export function fileProperties(tr: Tr, sheet: FileSheet) {
  const name = sheet.fixedName
    ? `<span class="prop-title">${h(sheet.name)}</span>`
    : `<input class="prop-name" data-name value="${h(sheet.name)}" spellcheck="false" aria-label="${h(tr("Name"))}">`;
  const attributes = sheet.attributes
    ? `<hr><div class="prop-row prop-attrs"><span>${h(tr("Attributes:"))}</span><div class="attr-grid">${check("attr-ro", tr("Read-only"))}${check("attr-hidden", tr("Hidden"))}${check("attr-archive", tr("Archive"), sheet.attributes.archive)}${check("attr-system", tr("System"), false, "disabled")}</div></div>`
    : "";
  const general = `<div class="prop-head">${icon(sheet.ic, 32)}${name}</div><hr>${rowsHTML(sheet.rows)}${attributes}`;
  const tabs = [{ name: tr("General"), html: general }];
  const s = sheet.shortcut;
  if (s)
    tabs.push({
      name: tr("Shortcut"),
      html: `<div class="prop-head">${icon(sheet.ic, 32)}<span class="prop-title">${h(sheet.name)}</span></div><hr>
        ${rowsHTML([
          [tr("Target type:"), s.targetType],
          [tr("Target location:"), s.targetLocation],
        ])}
        <div class="prop-row prop-field"><label for="sc-target">${h(tr("Target:"))}</label><input id="sc-target" value="${h(s.target)}" readonly></div><hr>
        <div class="prop-row prop-field"><label for="sc-start">${h(tr("Start in:"))}</label><input id="sc-start" value="C:\\WINDOWS"></div>
        <div class="prop-row prop-field"><label for="sc-key">${h(tr("Shortcut key:"))}</label><input id="sc-key" value="${h(tr("None"))}" readonly></div>
        <div class="prop-row prop-field"><label for="sc-run">${h(tr("Run:"))}</label>${select("sc-run", [tr("Normal window"), tr("Minimized"), tr("Maximized")])}</div>
        <div class="sheet-actions"><button type="button" data-find>${h(tr("Find Target..."))}</button>${more(tr("Change Icon..."))}</div>`,
    });
  let dialog: HTMLDialogElement;
  const commit = () => {
    const field = dialog.querySelector<HTMLInputElement>("[data-name]");
    if (!field || !sheet.rename || field.value.trim() === sheet.name) return true;
    if (!sheet.rename(field.value.trim())) return false;
    sheet.name = field.value.trim();
    return true;
  };
  dialog = propertySheet(tr, {
    title: sheet.title,
    className: "properties",
    tabs,
    onApply: commit,
    onOk: commit,
  });
  wireMore(dialog);
  const find = dialog.querySelector<HTMLButtonElement>("[data-find]");
  if (find && s)
    find.onclick = () => {
      dialog.close("cancel");
      s.findTarget();
    };
}

/* ───────────────────────── My Computer ───────────────────────── */

const devices: [string, string[]][] = [
  ["CDROM", ["GENERIC IDE CDROM"]],
  ["Disk drives", ["GENERIC IDE  DISK TYPE47", "GENERIC NEC  FLOPPY DISK"]],
  ["Display adapters", ["S3 Inc. Trio64V2/DX/GX PCI"]],
  ["Floppy disk controllers", ["Standard Floppy Disk Controller"]],
  [
    "Hard disk controllers",
    [
      "Intel 82371AB/EB PCI Bus Master IDE Controller",
      "Primary IDE controller (dual fifo)",
      "Secondary IDE controller (dual fifo)",
    ],
  ],
  ["Keyboard", ["Standard 101/102-Key or Microsoft Natural Keyboard"]],
  ["Monitors", ["Default Monitor"]],
  ["Mouse", ["Standard PS/2 Port Mouse"]],
  ["Network adapters", ["Dial-Up Adapter"]],
  ["Ports (COM & LPT)", ["Communications Port (COM1)", "Communications Port (COM2)", "Printer Port (LPT1)"]],
  ["Sound, video and game controllers", ["Creative AudioPCI (ES1371,ES1373) (WDM)", "Gameport Joystick"]],
  [
    "System devices",
    [
      "Advanced Power Management support",
      "Direct memory access controller",
      "Intel 82443BX Pentium(r) II Processor to PCI bridge",
      "PCI bus",
      "Plug and Play BIOS",
      "Programmable interrupt controller",
      "System CMOS/real time clock",
      "System timer",
    ],
  ],
  ["Universal Serial Bus controllers", ["Intel 82371AB/EB PCI to USB Universal Host Controller", "USB Root Hub"]],
];

export function systemProperties(tr: Tr, owner: string) {
  const general = `<div class="sys-general">${monitor("sys-monitor")}<div class="sys-info">
    <p>${h(tr("System:"))}</p><p class="sys-value">Microsoft Windows 98<br>Second Edition<br>4.10.2222 A</p>
    <p>${h(tr("Registered to:"))}</p><p class="sys-value">${h(owner)}<br><br>55274-OEM-0011903-00102</p>
    <p>${h(tr("Computer:"))}</p><p class="sys-value">GenuineIntel<br>Pentium(r) II Processor<br>64.0MB RAM</p>
  </div></div>`;
  const tree = devices
    .map(
      ([kind, list]) =>
        `<li><details><summary tabindex="0">${h(kind)}</summary><ul>${list.map((d) => `<li><a href="#" data-device>${h(d)}</a></li>`).join("")}</ul></details></li>`,
    )
    .join("");
  const manager = `${radio("dm-view", "dm-type", tr("View devices by type"), true)}${radio("dm-view", "dm-conn", tr("View devices by connection"))}
    <ul class="tree-view device-tree"><li>${icon("my-computer")} ${h(tr("Computer"))}<ul>${tree}</ul></li></ul>
    <div class="sheet-actions">${more(tr("Properties"), "data-needs-device disabled")}${more(tr("Refresh"))}${more(tr("Remove"), "data-needs-device disabled")}${more(tr("Print..."))}</div>`;
  const profiles = `<div class="sheet-note">${icon("my-computer", 32)}<p>${h(tr("You can create hardware profiles to select among different hardware configurations at startup."))}</p></div>
    <select size="6" class="sheet-list"><option selected>${h(tr("Original Configuration"))}</option></select>
    <div class="sheet-actions">${more(tr("Copy"))}${more(tr("Rename"))}${more(tr("Delete"), "disabled")}</div>`;
  const performance = `${group(
    tr("Performance status"),
    rowsHTML([
      [tr("Memory:"), "64.0 MB of RAM"],
      [tr("System Resources:"), "82% free"],
      [tr("File System:"), "32-bit"],
      [tr("Virtual Memory:"), "32-bit"],
      [tr("Disk Compression:"), tr("Not installed")],
      [tr("PC Cards (PCMCIA):"), tr("No PC Card sockets are installed.")],
    ]) + `<div class="sheet-status">${h(tr("Your system is configured for optimal performance."))}</div>`,
    "perf-status",
  )}${group(tr("Advanced settings"), `<div class="sheet-actions">${more(tr("File System..."))}${more(tr("Graphics..."))}${more(tr("Virtual Memory..."))}</div>`)}`;
  const dialog = propertySheet(tr, {
    title: tr("System Properties"),
    className: "system",
    apply: false,
    tabs: [
      { name: tr("General"), html: general },
      { name: tr("Device Manager"), html: manager },
      { name: tr("Hardware Profiles"), html: profiles },
      { name: tr("Performance"), html: performance },
    ],
  });
  wireMore(dialog);
  dialog.addEventListener("click", (e) => {
    const device = e.target instanceof Element ? e.target.closest("[data-device]") : null;
    if (!device) return;
    e.preventDefault();
    (device as HTMLElement).focus();
    dialog.querySelectorAll<HTMLButtonElement>("[data-needs-device]").forEach((b) => (b.disabled = false));
  });
}

/* ───────────────────────── Recycle Bin ───────────────────────── */

export type RecycleSettings = { shared: boolean; nuke: boolean; percent: number; confirm: boolean };

export function recycleProperties(tr: Tr, current: RecycleSettings, save: (settings: RecycleSettings) => void) {
  const slider = (id: string, value: number) =>
    `<div class="recycle-slider"><input type="range" id="${id}" min="0" max="100" step="1" value="${value}"><span data-percent="${id}">${value}%</span></div><p class="slider-caption">${h(tr("Maximum size of Recycle Bin (percent of each drive)"))}</p>`;
  const global = `${radio("rb-mode", "rb-each", tr("Configure drives independently"), !current.shared)}${radio("rb-mode", "rb-all", tr("Use one setting for all drives:"), current.shared)}
    <div class="sheet-indent">${check("rb-nuke", tr("Do not move files to the Recycle Bin. Remove files immediately when deleted"), current.nuke)}
    ${slider("rb-size", current.percent)}</div><hr>${check("rb-confirm", tr("Display delete confirmation dialog"), current.confirm)}`;
  const drive = `${rowsHTML([
    [tr("Size of drive:"), "2.00GB"],
    [tr("Space reserved:"), Math.round(20.48 * current.percent) + "MB"],
  ])}<hr>${check("rb-c-nuke", tr("Do not move files to the Recycle Bin. Remove files immediately when deleted"), current.nuke)}${slider("rb-c-size", current.percent)}`;
  const dialog = propertySheet(tr, {
    title: tr("Recycle Bin Properties"),
    className: "recycle",
    tabs: [
      { name: tr("Global"), html: global },
      { name: "(C:)", html: drive },
    ],
    onApply: () => save(read()),
    onOk: () => save(read()),
  });
  const get = <T extends HTMLElement>(id: string) => $<T>("#" + id, dialog);
  const read = (): RecycleSettings => {
    const shared = get<HTMLInputElement>("rb-all").checked;
    const own = shared ? "rb" : "rb-c";
    return {
      shared,
      nuke: get<HTMLInputElement>(own + "-nuke").checked,
      percent: Number(get<HTMLInputElement>(own + "-size").value),
      confirm: get<HTMLInputElement>("rb-confirm").checked,
    };
  };
  const sync = () => {
    const shared = get<HTMLInputElement>("rb-all").checked;
    for (const id of ["rb-nuke", "rb-size"]) get<HTMLInputElement>(id).disabled = !shared;
    for (const id of ["rb-c-nuke", "rb-c-size"]) get<HTMLInputElement>(id).disabled = shared;
    for (const prefix of ["rb", "rb-c"]) get<HTMLInputElement>(prefix + "-size").disabled ||= get<HTMLInputElement>(prefix + "-nuke").checked;
    dialog.querySelectorAll<HTMLElement>("[data-percent]").forEach((label) => {
      label.textContent = get<HTMLInputElement>(label.dataset.percent!).value + "%";
    });
  };
  dialog.addEventListener("input", sync);
  dialog.addEventListener("change", sync);
  sync();
}

/* ───────────────────────── Network Neighborhood ───────────────────────── */

export function networkProperties(tr: Tr) {
  const components = [
    ["network", "Client for Microsoft Networks"],
    ["network", "Dial-Up Adapter"],
    ["network", "TCP/IP"],
  ];
  const configuration = `<p class="sheet-label">${h(tr("The following network components are installed:"))}</p>
    <div class="sheet-list net-list" role="listbox" tabindex="0">${components.map(([ic, label], i) => `<div role="option" aria-selected="${i === 0}" data-component>${icon(ic)}${h(label)}</div>`).join("")}</div>
    <div class="sheet-actions">${more(tr("Add..."))}${more(tr("Remove"))}${more(tr("Properties"))}</div>
    <label for="net-logon">${h(tr("Primary Network Logon:"))}</label>${select("net-logon", ["Client for Microsoft Networks", "Windows Logon"])}
    <div class="sheet-actions">${more(tr("File and Print Sharing..."))}</div>
    ${group(tr("Description"), `<p class="net-description" data-description>${h(tr("The Client for Microsoft Networks enables you to connect to other Microsoft Windows computers and servers and to use the files and printers shared on them."))}</p>`)}`;
  const identification = `<p>${h(tr("Windows uses the following information to identify your computer on the network. Please type a name for this computer, the workgroup it will appear in, and a short description of the computer."))}</p>
    <div class="prop-row prop-field"><label for="net-name">${h(tr("Computer name:"))}</label><input id="net-name" value="JURINA"></div>
    <div class="prop-row prop-field"><label for="net-group">${h(tr("Workgroup:"))}</label><input id="net-group" value="WORKGROUP"></div>
    <div class="prop-row prop-field"><label for="net-desc">${h(tr("Computer Description:"))}</label><input id="net-desc" value="Jurina's PC"></div>`;
  const access = group(
    tr("Control access to shared resources using:"),
    `${radio("net-access", "net-share", tr("Share-level access control"), true)}<p class="sheet-indent">${h(tr("Enables you to supply a password for each shared resource."))}</p>
     ${radio("net-access", "net-user", tr("User-level access control"))}<p class="sheet-indent">${h(tr("Enables you to specify users and groups who have access to each shared resource."))}</p>`,
  );
  const dialog = propertySheet(tr, {
    title: tr("Network"),
    className: "network",
    apply: false,
    tabs: [
      { name: tr("Configuration"), html: configuration },
      { name: tr("Identification"), html: identification },
      { name: tr("Access Control"), html: access },
    ],
  });
  wireMore(dialog);
  const descriptions: Record<string, string> = {
    "Client for Microsoft Networks":
      "The Client for Microsoft Networks enables you to connect to other Microsoft Windows computers and servers and to use the files and printers shared on them.",
    "Dial-Up Adapter": "A Dial-Up Adapter lets you connect to a network through a modem.",
    "TCP/IP": "TCP/IP is the protocol you use to connect to the Internet and wide-area networks.",
  };
  dialog.querySelectorAll<HTMLElement>("[data-component]").forEach((row) => {
    row.onclick = () => {
      dialog.querySelectorAll("[data-component]").forEach((other) => other.setAttribute("aria-selected", String(other === row)));
      $("[data-description]", dialog).textContent = tr(descriptions[row.textContent ?? ""] ?? "");
    };
  });
}

/* ───────────────────────── Internet Explorer ───────────────────────── */

export function internetProperties(tr: Tr, home: string) {
  const general = `${group(
    tr("Home page"),
    `<div class="ie-group">${icon("internet-explorer", 32)}<div><p>${h(tr("You can change which page to use for your home page."))}</p>
      <div class="prop-field ie-address"><label for="ie-home">${h(tr("Address:"))}</label><input id="ie-home" value="${h(home)}" spellcheck="false"></div>
      <div class="sheet-actions"><button type="button" data-home="current">${h(tr("Use Current"))}</button><button type="button" data-home="default">${h(tr("Use Default"))}</button><button type="button" data-home="blank">${h(tr("Use Blank"))}</button></div></div></div>`,
  )}${group(
    tr("Temporary Internet files"),
    `<div class="ie-group">${icon("folder", 32)}<div><p>${h(tr("Pages you view on the Internet are stored in a special folder for quick viewing later."))}</p>
      <div class="sheet-actions">${more(tr("Delete Files..."))}${more(tr("Settings..."))}</div></div></div>`,
  )}${group(
    tr("History"),
    `<div class="ie-group">${icon("favorites", 32)}<div><p>${h(tr("The History folder contains links to pages you've visited, for quick access to recently viewed pages."))}</p>
      <div class="ie-days"><label for="ie-days">${h(tr("Days to keep pages in history:"))}</label><input id="ie-days" type="number" min="0" max="999" value="20">${more(tr("Clear History"))}</div></div></div>`,
  )}<div class="sheet-actions ie-bottom">${more(tr("Colors..."))}${more(tr("Fonts..."))}${more(tr("Languages..."))}${more(tr("Accessibility..."))}</div>`;
  const dialog = propertySheet(tr, {
    title: tr("Internet Properties"),
    className: "internet",
    tabs: [{ name: tr("General"), html: general }],
  });
  wireMore(dialog);
  const field = $<HTMLInputElement>("#ie-home", dialog);
  dialog.querySelectorAll<HTMLButtonElement>("[data-home]").forEach((b) => {
    b.onclick = () => {
      field.value = b.dataset.home === "blank" ? "about:blank" : home;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
  });
}

/* ───────────────────────── Taskbar ───────────────────────── */

export type TaskbarOptions = { top: boolean; hide: boolean; small: boolean; clock: boolean };

export function taskbarProperties(tr: Tr, state: TaskbarOptions, save: (state: TaskbarOptions) => void) {
  const rows = [
    ["top", "Always on top"],
    ["hide", "Auto hide"],
    ["small", "Show small icons in Start menu"],
    ["clock", "Show clock"],
  ] as const;
  const preview = `<div class="tb-preview" aria-hidden="true"><div class="tb-desk"><div class="tb-window"><div class="tb-caption"></div></div><div class="tb-menu"><div class="tb-band"></div><div class="tb-items">${"<i></i>".repeat(5)}</div></div></div><div class="tb-bar"><span class="tb-start"><b>${h(tr("Start"))}</b></span><span class="tb-task"></span><span class="tb-clock">12:45 PM</span></div></div>`;
  const options = `${preview}${rows.map(([key, label]) => check("opt-" + key, tr(label), state[key])).join("")}`;
  const programs = `${group(
    tr("Customize Start menu"),
    `<div class="ie-group">${icon("start-menu-programs", 32)}<div><p>${h(tr("You can customize your Start menu by adding or removing items from it."))}</p>
      <div class="sheet-actions">${more(tr("Add..."))}${more(tr("Remove..."))}${more(tr("Advanced..."))}</div><div class="sheet-actions">${more(tr("Re-sort"))}</div></div></div>`,
  )}${group(
    tr("Documents menu"),
    `<div class="ie-group">${icon("my-documents-folder", 32)}<div><p>${h(tr("Click the Clear button to remove the contents of the Documents menu."))}</p><div class="sheet-actions">${more(tr("Clear"))}</div></div></div>`,
  )}`;
  const read = (): TaskbarOptions => ({
    top: $<HTMLInputElement>("#opt-top", dialog).checked,
    hide: $<HTMLInputElement>("#opt-hide", dialog).checked,
    small: $<HTMLInputElement>("#opt-small", dialog).checked,
    clock: $<HTMLInputElement>("#opt-clock", dialog).checked,
  });
  const dialog = propertySheet(tr, {
    title: tr("Taskbar Properties"),
    className: "taskbar-sheet",
    tabs: [
      { name: tr("Taskbar Options"), html: options },
      { name: tr("Start Menu Programs"), html: programs },
    ],
    onApply: () => save(read()),
    onOk: () => save(read()),
  });
  wireMore(dialog);
  const paint = () => {
    const now = read();
    const box = $(".tb-preview", dialog);
    box.classList.toggle("no-clock", !now.clock);
    box.classList.toggle("small-icons", now.small);
    box.classList.toggle("auto-hide", now.hide);
    box.classList.toggle("not-top", !now.top);
  };
  dialog.addEventListener("change", paint);
  paint();
}

/* ───────────────────────── Display ───────────────────────── */

export type DisplaySettings = { wallpaper: "none" | "clouds"; mode: "center" | "tile" | "stretch"; web: boolean };
export type DisplayPage = "background" | "web" | "settings";

export function displayProperties(
  tr: Tr,
  current: DisplaySettings,
  page: DisplayPage,
  apply: (settings: DisplaySettings) => void,
) {
  const wallpapers = [
    ["none", tr("(None)")],
    ["clouds", "Clouds"],
  ] as const;
  const modes = [
    ["center", tr("Center")],
    ["tile", tr("Tile")],
    ["stretch", tr("Stretch")],
  ] as const;
  const background = `${monitor()}<p class="wall-help">${h(tr("Wallpaper"))}<br>${h(tr("Select an HTML Document or a picture:"))}</p>
    <div class="wall-pick"><div class="sheet-list wall-list" role="listbox" tabindex="0">${wallpapers.map(([key, label]) => `<div role="option" data-wallpaper="${key}">${key === "none" ? '<span class="list-blank"></span>' : '<img class="pixel" src="assets/icons/paint-file-32x32.png" alt="" width="16" height="16">'}${h(label)}</div>`).join("")}</div>
    <div class="wall-side">${more(tr("Browse..."))}${more(tr("Pattern..."), "data-pattern")}<div class="wall-mode"><label for="wall-mode">${h(tr("Display:"))}</label><select id="wall-mode">${modes.map(([key, label]) => `<option value="${key}">${h(label)}</option>`).join("")}</select></div></div></div>`;
  const savers = [
    tr("(None)"),
    "Channel Screen Saver",
    "Curves and Colors",
    "Flying Through Space",
    "Flying Windows",
    "Mystify Your Mind",
    "Scrolling Marquee",
  ];
  const saver = `${monitor("saver-monitor")}${group(
    tr("Screen Saver"),
    `<div class="saver-row">${select("saver", savers)}${more(tr("Settings..."), "data-saver-on")}${more(tr("Preview"), "data-saver-on")}</div>
     <div class="saver-row">${check("saver-pass", tr("Password protected"), false, "data-saver-on")}${more(tr("Change..."), "data-change disabled")}<span class="saver-wait"><label for="saver-wait">${h(tr("Wait:"))}</label><input id="saver-wait" type="number" min="1" max="60" value="14" data-saver-on><span>${h(tr("minutes"))}</span></span></div>`,
  )}${group(
    tr("Energy saving features of monitor"),
    `<div class="ie-group">${icon("desktop", 32)}<div><p>${h(tr("To adjust the power settings for your monitor, click Settings."))}</p><div class="sheet-actions">${more(tr("Settings..."))}</div></div></div>`,
  )}`;
  const appearance = `<div class="appearance-preview" aria-hidden="true">
      <div class="ap-window ap-inactive"><div class="ap-caption">${h(tr("Inactive Window"))}</div></div>
      <div class="ap-window ap-active"><div class="ap-caption">${h(tr("Active Window"))}</div><div class="ap-menu"><span>${h(tr("Normal"))}</span><span class="ap-disabled">${h(tr("Disabled"))}</span><span class="ap-selected">${h(tr("Selected"))}</span></div><div class="ap-text">${h(tr("Window Text"))}</div></div>
      <div class="ap-window ap-message"><div class="ap-caption">${h(tr("Message Box"))}</div><div class="ap-body">${h(tr("Message Text"))}<button tabindex="-1">OK</button></div></div>
    </div>
    <div class="ap-grid">
      <label for="ap-scheme">${h(tr("Scheme:"))}</label>${select("ap-scheme", ["Windows Standard", "Brick", "Desert", "Eggplant", "Lilac", "Maple", "Marine (high color)", "Rainy Day", "Rose", "Slate", "Spruce", "Storm (VGA)", "Teal (VGA)", "Wheat"])}${more(tr("Save As..."))}${more(tr("Delete"))}
    </div>
    <div class="ap-grid ap-item">
      <label for="ap-item">${h(tr("Item:"))}</label>${select("ap-item", ["Desktop", "Active Title Bar", "Inactive Title Bar", "Menu", "Message Box", "Window"])}<label>${h(tr("Size:"))}<input disabled></label><label>${h(tr("Color:"))}<span class="color-swatch"></span></label>
      <label>${h(tr("Font:"))}</label>${select("ap-font", ["MS Sans Serif"], "MS Sans Serif", "disabled")}<label>${h(tr("Size:"))}<input disabled></label><label>${h(tr("Color:"))}<span class="color-swatch disabled"></span></label>
    </div>`;
  const effects = `${group(
    tr("Desktop icons"),
    `<div class="fx-icons" role="listbox" tabindex="0">${[
      ["my-computer", "My Computer"],
      ["my-documents", "My Documents"],
      ["network", "Network Neighborhood"],
      ["recycle-bin", "Recycle Bin (full)"],
      ["recycle-bin", "Recycle Bin (empty)"],
    ]
      .map(([ic, label], i) => `<div role="option" aria-selected="${i === 0}" data-fx>${icon(ic, 32)}<span>${h(tr(label))}</span></div>`)
      .join("")}</div><div class="sheet-actions">${more(tr("Change Icon..."))}${more(tr("Default Icon"))}</div>`,
  )}${group(
    tr("Visual effects"),
    [
      ["fx-large", "Use large icons", false],
      ["fx-colors", "Show icons using all possible colors", true],
      ["fx-animate", "Animate windows, menus and lists", true],
      ["fx-smooth", "Smooth edges of screen fonts", false],
      ["fx-drag", "Show window contents while dragging", true],
    ]
      .map(([id, label, on]) => check(id as string, tr(label as string), on as boolean))
      .join(""),
  )}`;
  const web = `${monitor()}${check("web-view", tr("View my Active Desktop as a web page"))}
    <div class="sheet-list web-list">${check("web-channel", "Internet Explorer Channel Bar", true)}</div>
    <div class="sheet-actions">${more(tr("New..."))}${more(tr("Delete"))}${more(tr("Properties"))}</div>
    <div class="sheet-actions">${more(tr("Reset All..."))}${more(tr("Folder Options..."))}</div>`;
  const width = screen.width,
    height = screen.height;
  const settings = `${monitor()}<div class="prop-row"><span>${h(tr("Display:"))}</span><span>Default Monitor on S3 Inc. Trio64V2/DX/GX PCI</span></div>
    <div class="settings-row">${group(
      tr("Colors"),
      `${select("set-colors", ["16 Colors", "256 Colors", "High Color (16 bit)", "True Color (24 bit)"], "High Color (16 bit)")}<div class="color-bar"></div>`,
    )}${group(
      tr("Screen area"),
      `<div class="area-slider"><span>${h(tr("Less"))}</span><input type="range" min="0" max="2" value="2" disabled><span>${h(tr("More"))}</span></div><p class="area-size">${width} ${h(tr("by"))} ${height} ${h(tr("pixels"))}</p>`,
    )}</div>
    ${check("set-extend", tr("Extend my Windows desktop onto this monitor."), false, "disabled")}
    <div class="sheet-actions">${more(tr("Troubleshoot..."))}${more(tr("Advanced..."))}</div>`;
  const start = page === "web" ? 4 : page === "settings" ? 5 : 0;
  const dialog = propertySheet(tr, {
    title: tr("Display Properties"),
    className: "display",
    tabs: [
      { name: tr("Background"), html: background },
      { name: tr("Screen Saver"), html: saver },
      { name: tr("Appearance"), html: appearance },
      { name: tr("Effects"), html: effects },
      { name: "Web", html: web },
      { name: tr("Settings"), html: settings },
    ],
    selected: start,
    onApply: () => apply(read()),
    onOk: () => apply(read()),
  });
  wireMore(dialog);
  let wallpaper: DisplaySettings["wallpaper"] = current.wallpaper;
  const mode = $<HTMLSelectElement>("#wall-mode", dialog),
    webView = $<HTMLInputElement>("#web-view", dialog),
    saverPick = $<HTMLSelectElement>("#saver", dialog);
  mode.value = current.mode;
  webView.checked = current.web;
  const read = (): DisplaySettings => ({
    wallpaper,
    mode: mode.value === "tile" ? "tile" : mode.value === "center" ? "center" : "stretch",
    web: webView.checked,
  });
  const preview = () => {
    const settings = read();
    mode.disabled = settings.wallpaper === "none";
    // Pattern... only applies where the wallpaper leaves the desktop showing.
    $<HTMLButtonElement>("[data-pattern]", dialog).disabled = settings.wallpaper !== "none" && settings.mode !== "center";
    dialog.querySelectorAll("[data-wallpaper]").forEach((row) =>
      row.setAttribute("aria-selected", String((row as HTMLElement).dataset.wallpaper === wallpaper)),
    );
    for (const screen of dialog.querySelectorAll<HTMLElement>(".monitor-screen")) {
      screen.dataset.wallpaper = settings.wallpaper;
      screen.dataset.mode = settings.mode;
    }
    const on = saverPick.selectedIndex > 0;
    dialog.querySelectorAll<HTMLInputElement | HTMLButtonElement>("[data-saver-on]").forEach((el) => (el.disabled = !on));
    // Change... only applies to a password-protected screen saver.
    $<HTMLButtonElement>("[data-change]", dialog).disabled = !on || !$<HTMLInputElement>("#saver-pass", dialog).checked;
    $(".saver-wait", dialog).classList.toggle("off", !on);
    $(".saver-monitor", dialog).classList.toggle("saver-on", on);
  };
  dialog.querySelectorAll<HTMLElement>("[data-wallpaper]").forEach((row) => {
    row.onclick = () => {
      wallpaper = row.dataset.wallpaper === "none" ? "none" : "clouds";
      preview();
      dialog.dispatchEvent(new Event("change"));
    };
  });
  $(".wall-list", dialog).onkeydown = (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    wallpaper = e.key === "ArrowUp" ? "none" : "clouds";
    preview();
    dialog.dispatchEvent(new Event("change"));
  };
  dialog.querySelectorAll<HTMLElement>("[data-fx]").forEach((row) => {
    row.onclick = () => dialog.querySelectorAll("[data-fx]").forEach((other) => other.setAttribute("aria-selected", String(other === row)));
  });
  dialog.addEventListener("change", preview);
  preview();
}
