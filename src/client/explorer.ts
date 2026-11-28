import { icon, escapeHTML } from "../site/html.ts";
import { closest, element } from "./dom.ts";
import { menu, type MenuItems } from "./menu.ts";
import { enableClassicScrolling } from "./scroll.ts";
import type { AppId, FolderId } from "./apps.ts";

export type FolderLocation = FolderId | "root" | "drive" | "custom";
const folders: Record<FolderLocation, { name: string; icon: string; parent: FolderLocation | null }> = {
  root: { name: "Desktop", icon: "desktop", parent: null },
  computer: { name: "My Computer", icon: "my-computer", parent: "root" },
  drive: { name: "Local Disk (C:)", icon: "hard-disk-drive", parent: "computer" },
  documents: { name: "My Documents", icon: "my-documents-folder", parent: "drive" },
  network: { name: "Network Neighborhood", icon: "network", parent: "root" },
  bin: { name: "Recycle Bin", icon: "recycle-bin", parent: "root" },
  custom: { name: "", icon: "folder", parent: "root" },
};
type FileItem = { label: string; ic?: string; callback: () => void };
type ExplorerHooks = {
  translate: (s: string) => string;
  show: () => void;
  close: () => void;
  sound: () => void;
  help: () => void;
  documents: () => FileItem[];
  recycled: () => FileItem[];
  bookmarks: () => FileItem[];
  app: (id: AppId) => FileItem;
  menuBar: (items: string[]) => string;
  status: (message: string) => string;
};

export function createExplorer(hooks: ExplorerHooks) {
  let trail: FolderLocation[] = [];
  let cursor = -1;
  let current: FolderLocation = "computer";
  const tr = hooks.translate;
  /** Name of the empty folder made with New ▸ Folder on the desktop. */
  let customName = "";
  const nameOf = (location: FolderLocation) =>
    location === "custom" ? customName : tr(folders[location].name);

  function visit(folder: FolderLocation) {
    if (cursor < 0 || current !== folder) {
      trail.splice(cursor + 1, trail.length, folder);
      cursor = trail.length - 1;
      current = folder;
      hooks.sound();
    }
    hooks.show();
  }
  function historyMove(by: -1 | 1) {
    const index = cursor + by;
    if (index < 0 || index >= trail.length) return;
    cursor = index;
    current = trail[index];
    hooks.sound();
    hooks.show();
  }
  function up() {
    const parent = folders[current].parent;
    if (parent) visit(parent);
  }
  function folderLink(id: FolderLocation): FileItem {
    return { label: nameOf(id), ic: folders[id].icon, callback: () => visit(id) };
  }
  function entries(): FileItem[] {
    switch (current) {
      case "root":
        return [
          folderLink("computer"),
          folderLink("documents"),
          folderLink("network"),
          folderLink("bin"),
          hooks.app("browser"),
          hooks.app("contact"),
        ];
      case "computer":
        return [folderLink("drive"), folderLink("documents"), folderLink("network")];
      case "drive":
        return [folderLink("documents")];
      case "documents":
        return hooks.documents();
      case "network":
        return hooks.bookmarks();
      case "bin":
        return hooks.recycled();
      case "custom":
        return [];
    }
  }
  function render(frame: HTMLElement): void {
    const files = entries();
    const buttons = [
      { name: "Back", sprite: 0, disabled: cursor <= 0 },
      { name: "Forward", sprite: 1, disabled: cursor >= trail.length - 1 },
      { name: "Up", sprite: 18, disabled: !folders[current].parent },
    ];
    frame.innerHTML =
      hooks.menuBar(["File", "Go", "Help"]) +
      `<div class="toolbar">${buttons.map(({ name, sprite, disabled }) => `<button class="tool" data-folder-command="${name}" ${disabled ? "disabled" : ""}><span class="glyph" style="--pos:${-sprite * 20}px"></span>${tr(name)}</button>`).join("")}</div>
       <div class="address-row folder-address"><span>${tr("Address")}</span><div class="address-well">${icon(folders[current].icon)}${escapeHTML(nameOf(current))}</div></div>
       <div class="viewport"><div class="scroll-area folder-view" tabindex="0">${files.map((file, i) => `<button class="folder-item" data-index="${i}">${icon(file.ic ?? "folder", 32)}<span>${escapeHTML(file.label)}</span></button>`).join("")}</div></div>` +
      hooks.status(files.length + " " + tr("object(s)"));
    enableClassicScrolling(element(".folder-view", frame));
    frame.onclick = (event) => {
      const button = closest(event, "button");
      if (!button) return;
      const command = button.dataset.folderCommand;
      if (command === "Back") historyMove(-1);
      else if (command === "Forward") historyMove(1);
      else if (command === "Up") up();
      else if (button.dataset.menu) {
        const items: MenuItems =
          button.dataset.menu === "File"
            ? [{ label: tr("Close"), callback: hooks.close }]
            : button.dataset.menu === "Help"
              ? [{ label: tr("Help"), callback: hooks.help }]
              : [
                  ...(cursor > 0 ? [{ label: tr("Back"), callback: () => historyMove(-1) }] : []),
                  ...(cursor < trail.length - 1
                    ? [{ label: tr("Forward"), callback: () => historyMove(1) }]
                    : []),
                  ...(folders[current].parent ? [{ label: tr("Up"), callback: up }] : []),
                  null,
                  folderLink("root"),
                  folderLink("computer"),
                  folderLink("documents"),
                  folderLink("network"),
                ];
        menu(button, items);
      } else if (
        button.dataset.index !== undefined &&
        (event.detail === 0 || event.detail === 2 || !matchMedia("(hover:hover) and (pointer:fine)").matches)
      ) {
        files[Number(button.dataset.index)]?.callback();
      }
    };
  }
  function handleKey(event: KeyboardEvent): void {
    if (event.target instanceof Element && event.target.closest("input,textarea,[contenteditable]")) return;
    if (event.altKey && event.key === "ArrowLeft") {
      event.preventDefault();
      historyMove(-1);
    } else if (event.altKey && event.key === "ArrowRight") {
      event.preventDefault();
      historyMove(1);
    } else if ((event.altKey && event.key === "ArrowUp") || event.key === "Backspace") {
      event.preventDefault();
      up();
    }
  }
  return {
    visit,
    visitCustom(name: string) {
      customName = name;
      // A different new folder replaces the history entry instead of reusing the old one.
      if (current === "custom") current = "root";
      visit("custom");
    },
    render,
    handleKey,
    get title() {
      return nameOf(current);
    },
    get icon() {
      return folders[current].icon;
    },
    reset() {
      trail = [];
      cursor = -1;
      current = "computer";
    },
  };
}
