import { shellControlsStyles } from "./shell-controls.ts";
import { desktopStyles } from "./desktop.ts";
import { windowsStyles } from "./windows.ts";
import { pagesStyles } from "./pages.ts";
import { taskbarStyles } from "./taskbar.ts";
import { responsiveStyles } from "./responsive.ts";
import { contextMenuStyles } from "./context-menus.ts";
export const stylesheet = [
  desktopStyles,
  windowsStyles,
  pagesStyles,
  taskbarStyles,
  responsiveStyles,
  shellControlsStyles,
  contextMenuStyles,
].join("\n");
