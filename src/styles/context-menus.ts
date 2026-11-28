/** A one-colour pixel glyph for CSS masks, drawn from 1px rectangles so it stays crisp at any zoom. */
const glyph = (width: number, height: number, path: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" shape-rendering="crispEdges"><path d="${path}"/></svg>`,
  )}")`;
const check = glyph(7, 7, "M6 0h1v1H6zM5 1h2v1H5zM0 2h1v1H0zM4 2h3v1H4zM0 3h2v1H0zM3 3h3v1H3zM0 4h5v1H0zM1 5h3v1H1zM2 6h1v1H2z");
const bullet = glyph(6, 6, "M1 0h4v1H1zM0 1h6v4H0zM1 5h4v1H1z");
const arrow = glyph(4, 7, "M0 0h1v7H0zM1 1h1v5H1zM2 2h1v3H2zM3 3h1v1H3z");
/** The 50% checkerboard Windows 98 uses to dither selected and cut icons. */
const dither = "conic-gradient(#000 25%, transparent 0 50%, #000 0 75%, transparent 0) 0 0 / 2px 2px";

export const contextMenuStyles = /* css */ `
:root {
  --menu-arrow: ${arrow};
}

/* Windows 98 shortcut menus: no icon column, a 17px check column, 17px rows, navy selection. */
.popup.context-popup,
.context-popup .cascade {
  min-width: 0;
  padding: 3px;
  overflow: visible;
  animation: menu-roll-down 0.12s linear;
}
.context-popup .cascade {
  animation-name: menu-roll-right;
}
@keyframes menu-roll-down {
  from {
    clip-path: inset(0 0 100% 0);
  }
}
@keyframes menu-roll-right {
  from {
    clip-path: inset(0 100% 0 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .popup.context-popup,
  .context-popup .cascade {
    animation: none;
  }
}
.context-popup [role="menu"]:focus {
  outline: none;
}
.popup.context-popup .menu-item {
  position: relative;
  height: 17px;
  min-height: 0;
  gap: 0;
  padding: 0 17px 0 0;
  line-height: 17px;
  color: #000;
  background: transparent;
}
.popup.context-popup .menu-item:hover,
.popup.context-popup .menu-item:active {
  color: #000;
  background: transparent;
}
.popup.context-popup .menu-item:focus,
.popup.context-popup .menu-item[aria-expanded="true"] {
  color: #fff;
  background: #000080;
  outline: none;
}
.popup.context-popup .menu-item[aria-disabled="true"] {
  color: #808080;
  text-shadow: 1px 1px #fff;
}
.popup.context-popup .menu-item[aria-disabled="true"]:focus {
  color: #808080;
  background: #000080;
  text-shadow: none;
}
.menu-item.menu-default {
  font-weight: bold;
}
.menu-item u {
  text-decoration: underline;
  text-underline-offset: 1px;
}
.command-mark {
  flex: none;
  align-self: stretch;
  width: 17px;
}
.command-mark.check,
.command-mark.radio {
  background: currentColor;
  mask: ${check} 6px 5px / 7px 7px no-repeat;
}
.command-mark.radio {
  mask: ${bullet} 6px 6px / 6px 6px no-repeat;
}
.popup.context-popup .menu-key {
  padding-left: 20px;
}
.popup.context-popup .menu-arrow {
  position: absolute;
  top: 5px;
  right: 6px;
  margin: 0;
}
.popup.context-popup hr {
  margin: 3px 1px 4px;
}

/* Desktop icons */
#shortcuts {
  position: relative;
}
.desk-glyph {
  position: relative;
  display: block;
  width: 32px;
  height: 32px;
  flex: none;
}
.desk-glyph img {
  display: block;
}
.desk-glyph .link-arrow {
  position: absolute;
  left: 0;
  top: 0;
}
.desk-icon.selected .desk-glyph::after {
  content: "";
  position: absolute;
  inset: 0;
  background: #000080;
  mask: var(--icon) 0 0 / 32px 32px no-repeat, ${dither};
  mask-composite: intersect;
}
.desk-icon.cut .desk-glyph img {
  mask: ${dither};
}
.web-desktop .icon-caption {
  background: transparent;
}
.web-desktop .desk-icon.selected .icon-caption,
.web-desktop .desk-icon:focus .icon-caption {
  background: #000080;
}
.icon-rename {
  position: absolute;
  z-index: 2;
  min-height: 0;
  margin: 0;
  padding: 0 1px;
  border: 1px solid #000;
  box-shadow: none;
  background: #fff;
  color: #000;
  font: inherit;
  line-height: 14px;
  text-align: center;
  resize: none;
  overflow: hidden;
  outline: none;
  overflow-wrap: anywhere;
}
#desktop[data-wallpaper="none"] {
  background: #008080;
}
#desktop[data-wallpaper="clouds"][data-mode="center"] {
  background: #008080 url(assets/clouds.jpg) center / auto no-repeat;
}
#desktop[data-wallpaper="clouds"][data-mode="tile"] {
  background: #008080 url(assets/clouds.jpg) 0 0 / auto repeat;
}

/* Windows 98 dialogs opened from the shortcut menus */
.shell-dialog .title-bar {
  user-select: none;
}
.shell-dialog hr {
  height: 2px;
  margin: 6px 0;
  border: 0;
  border-top: 1px solid #808080;
  border-bottom: 1px solid #fff;
}
.message-box {
  min-width: 230px;
  max-width: min(440px, calc(100vw - 6px));
}
.message-body {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 11px 16px 4px 11px;
}
.message-body img {
  flex: none;
}
.message-body p {
  margin: 9px 0 0;
  line-height: 13px;
}
.message-buttons {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 12px 12px 11px;
}
.shell-dialog .dialog-buttons {
  padding: 8px 6px 6px;
}
.monitor {
  position: relative;
  width: 182px;
  height: 150px;
  margin: 4px auto 14px;
  padding: 12px 15px 26px;
  background: var(--silver);
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #fff,
    inset -2px -2px #808080,
    inset 2px 2px #dfdfdf;
}
.monitor::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -10px;
  width: 96px;
  height: 10px;
  transform: translateX(-50%);
  background: var(--silver);
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 0 #fff,
    inset -2px -2px #808080;
}
.monitor-screen {
  width: 100%;
  height: 100%;
  background: #008080;
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px #fff;
}
.monitor-screen[data-wallpaper="clouds"] {
  background: #008080 url(assets/clouds.jpg) center / 100% 100% no-repeat;
}
.monitor-screen[data-wallpaper="clouds"][data-mode="center"] {
  background-size: 55% auto;
}
.monitor-screen[data-wallpaper="clouds"][data-mode="tile"] {
  background: #008080 url(assets/clouds.jpg) 0 0 / 30% auto repeat;
}
.wizard {
  width: min(420px, calc(100vw - 6px));
}
.wizard-body {
  min-height: 190px;
  padding: 16px 18px 10px;
}
.wizard-page p {
  margin: 0 0 18px;
  line-height: 13px;
}
.wizard-page label {
  display: block;
  margin-bottom: 4px;
}
.wizard-page input {
  width: 100%;
  margin-bottom: 18px;
}
.wizard .dialog-buttons button[data-next] {
  margin-right: 6px;
}
/* Windows 98 property sheets */
.sheet {
  width: min(366px, calc(100vw - 6px));
}
.sheet .sheet-body {
  margin: 6px 6px 0;
}
.sheet [role="tabpanel"] {
  min-height: 330px;
}
.sheet [role="tabpanel"] > .window-body {
  margin: 10px;
}
.sheet .dialog-buttons {
  padding: 8px 6px 6px;
}
.sheet .dialog-buttons button {
  min-width: 75px;
}
.sheet p {
  margin: 0 0 6px;
  line-height: 13px;
}
.sheet fieldset {
  margin: 0 0 8px;
  padding: 8px 10px 10px;
}
.sheet .field-row {
  margin: 0;
  min-height: 20px;
}
.sheet .field-row + .field-row {
  margin-top: 2px;
}
.sheet input[type="number"] {
  width: 44px;
}
.help-mode,
.help-mode * {
  cursor: help !important;
}
.help-tip {
  position: absolute;
  z-index: 5;
  max-width: 230px;
  padding: 6px 8px;
  color: #000;
  background: #ffffe1;
  border: 1px solid #000;
  box-shadow: 2px 2px 0 #00000080;
  line-height: 13px;
}
.prop-head {
  display: flex;
  align-items: center;
  gap: 0;
  min-height: 36px;
  padding: 0 0 2px;
}
.prop-head img {
  flex: none;
  width: 32px;
  margin-right: 46px;
}
.prop-name {
  flex: 1;
  min-width: 0;
}
.prop-row {
  display: grid;
  grid-template-columns: 82px 1fr;
  gap: 4px;
  padding: 3px 0;
  line-height: 13px;
  overflow-wrap: anywhere;
}
.prop-field {
  align-items: center;
  padding: 2px 0;
}
.prop-field input,
.prop-field select {
  width: 100%;
  min-width: 0;
}
.prop-attrs {
  align-items: start;
}
.attr-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 8px;
}
.attr-grid .field-row + .field-row {
  margin-top: 0;
}
.sheet-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  margin: 8px 0;
}
.sheet-actions:last-child {
  margin-bottom: 0;
}
.sheet-indent {
  margin: 4px 0 6px 20px;
}
.sheet-label {
  margin-bottom: 4px;
}
.sheet-list {
  display: block;
  width: 100%;
  min-height: 70px;
  padding: 2px;
  overflow: auto;
  background: #fff;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080,
    inset -2px -2px #dfdfdf,
    inset 2px 2px #0a0a0a;
}
.sheet-list [role="option"] {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 1px 2px;
  white-space: nowrap;
  cursor: default;
}
.sheet-list [role="option"][aria-selected="true"] {
  color: #fff;
  background: #000080;
}
.sheet-list [role="option"] img,
.list-blank {
  flex: none;
  width: 16px;
  height: 16px;
}
.sheet-note {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 10px;
}
.sheet-note img {
  flex: none;
}
.sheet-status {
  margin-top: 6px;
  padding: 6px;
  min-height: 46px;
  background: #fff;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080,
    inset -2px -2px #dfdfdf,
    inset 2px 2px #0a0a0a;
}
.ie-group {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.ie-group > img {
  flex: none;
}
.ie-group > div {
  flex: 1;
  min-width: 0;
}
.ie-group .sheet-actions {
  margin: 4px 0 0;
}
.ie-address,
.ie-days {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ie-address input {
  flex: 1;
}
.ie-days button {
  margin-left: auto;
}

/* System Properties */
.sheet.system {
  width: min(406px, calc(100vw - 6px));
}
.sheet.system [role="tabpanel"] {
  min-height: 352px;
}
.sys-general {
  display: flex;
  gap: 24px;
  padding-top: 12px;
}
.sys-general .monitor {
  flex: none;
  width: 150px;
  height: 128px;
  margin: 0 0 0 4px;
}
.sys-info p {
  margin: 0;
  line-height: 13px;
}
.sys-info .sys-value {
  margin: 0 0 14px 16px;
}
.device-tree {
  height: 218px;
  margin: 6px 0 0;
  overflow: auto;
}
.device-tree summary {
  cursor: default;
}
.device-tree a:focus {
  outline: 1px dotted #fff;
}
.perf-status .prop-row {
  grid-template-columns: 130px 1fr;
}

/* Recycle Bin */
.recycle-slider {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}
.recycle-slider input {
  flex: 1;
}
.recycle-slider span {
  width: 36px;
  text-align: right;
}
.recycle-slider {
  min-height: 26px;
}
.slider-caption {
  margin-top: 6px;
  text-align: center;
}

/* Network */
.net-list {
  min-height: 90px;
}
.net-list:focus {
  outline: none;
}
.net-description {
  min-height: 40px;
}
.sheet.network label[for="net-logon"] {
  display: block;
  margin: 4px 0;
}
.sheet.network #net-logon {
  width: 100%;
}
.sheet.network .prop-field {
  grid-template-columns: 130px 1fr;
}

/* Internet Properties */
.sheet.internet {
  width: min(400px, calc(100vw - 6px));
}
.ie-bottom button {
  min-width: 0;
  flex: 1;
  padding: 0 4px;
}

/* Taskbar Properties preview */
.tb-preview {
  height: 106px;
  margin: 0 0 10px;
  padding: 2px;
  background: #fff;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080,
    inset -2px -2px #dfdfdf,
    inset 2px 2px #0a0a0a;
}
.tb-desk {
  position: relative;
  height: 78px;
  overflow: hidden;
  background: #008080;
}
.tb-window {
  position: absolute;
  right: 18px;
  top: 10px;
  width: 132px;
  height: 58px;
  background: silver;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #dfdfdf;
}
.tb-caption {
  height: 9px;
  margin: 2px;
  background: linear-gradient(90deg, #000080, #1084d0);
}
.tb-menu {
  position: absolute;
  left: 2px;
  bottom: 0;
  display: flex;
  width: 104px;
  height: 70px;
  padding: 2px;
  background: silver;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #dfdfdf;
}
.tb-band {
  width: 10px;
  background: linear-gradient(#000080, #1084d0);
}
.tb-items {
  flex: 1;
  display: grid;
  align-content: space-around;
  padding: 2px 6px;
}
.tb-items i {
  display: block;
  height: 5px;
  background: linear-gradient(90deg, #808080 0 10px, transparent 10px 14px, #000 14px 66%, transparent 66%);
}
.small-icons .tb-menu {
  height: 44px;
}
.tb-bar {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 2px;
  background: silver;
  box-shadow: inset 0 1px #dfdfdf;
}
.auto-hide .tb-bar {
  height: 4px;
  overflow: hidden;
}
.not-top .tb-window {
  bottom: -4px;
  top: auto;
  height: 66px;
}
.tb-start,
.tb-task,
.tb-clock {
  height: 18px;
  line-height: 18px;
}
.tb-start {
  padding: 0 5px;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #fff,
    inset -2px -2px #808080;
}
.tb-task {
  flex: 1;
  max-width: 90px;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #fff,
    inset -2px -2px #808080;
}
.tb-clock {
  margin-left: auto;
  padding: 0 6px;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080;
}
.no-clock .tb-clock {
  visibility: hidden;
}

/* Display Properties */
.sheet.display {
  width: min(404px, calc(100vw - 6px));
}
.sheet.display [role="tabpanel"] {
  min-height: 372px;
}
.sheet.display .monitor {
  margin-bottom: 18px;
}
.wall-help {
  margin: 0 0 4px;
}
.wall-pick {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.wall-list {
  flex: 1;
  height: 92px;
}
.wall-list:focus {
  outline: 1px dotted #000;
  outline-offset: -3px;
}
.wall-side {
  display: grid;
  gap: 6px;
  width: 96px;
}
.wall-mode {
  display: grid;
  gap: 4px;
  margin-top: 4px;
}
.saver-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.saver-row + .saver-row {
  margin-top: 8px;
}
.saver-row select {
  flex: 1;
  min-width: 0;
}
.saver-row button {
  min-width: 0;
  padding: 0 8px;
}
.saver-wait {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}
.saver-wait.off label,
.saver-wait.off > span {
  color: #808080;
  text-shadow: 1px 1px #fff;
}
.saver-monitor.saver-on .monitor-screen {
  background: #000 !important;
}
.appearance-preview {
  position: relative;
  height: 150px;
  margin-bottom: 10px;
  background: #008080;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080,
    inset -2px -2px #dfdfdf,
    inset 2px 2px #0a0a0a;
  overflow: hidden;
}
.ap-window {
  position: absolute;
  padding: 3px;
  background: silver;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #dfdfdf,
    inset -2px -2px #808080,
    inset 2px 2px #fff;
}
.ap-caption {
  height: 18px;
  padding: 0 3px;
  color: #c0c0c0;
  font-weight: bold;
  line-height: 18px;
  background: linear-gradient(90deg, #808080, #b5b5b5);
}
.ap-inactive {
  left: 10px;
  top: 10px;
  width: 260px;
  height: 60px;
}
.ap-active {
  left: 22px;
  top: 30px;
  width: 300px;
  height: 92px;
}
.ap-active .ap-caption {
  color: #fff;
  background: linear-gradient(90deg, #000080, #1084d0);
}
.ap-menu {
  display: flex;
  gap: 10px;
  padding: 2px 4px;
}
.ap-disabled {
  color: #808080;
  text-shadow: 1px 1px #fff;
}
.ap-selected {
  padding: 0 3px;
  color: #fff;
  background: #000080;
}
.ap-text {
  height: 44px;
  padding: 3px;
  background: #fff;
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px #fff;
}
.ap-message {
  left: 50px;
  top: 92px;
  width: 170px;
}
.ap-message .ap-caption {
  color: #fff;
  background: linear-gradient(90deg, #000080, #1084d0);
}
.ap-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px;
}
.ap-body button {
  min-width: 50px;
  min-height: 20px;
  pointer-events: none;
}
.ap-grid {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 6px;
  align-items: center;
  margin-bottom: 8px;
}
.ap-grid button {
  min-width: 0;
  padding: 0 8px;
}
.ap-item {
  grid-template-columns: auto 1fr auto auto;
}
.ap-item label {
  display: flex;
  align-items: center;
  gap: 4px;
}
.ap-item input {
  width: 32px;
}
.color-swatch {
  display: inline-block;
  width: 28px;
  height: 18px;
  background: #008080;
  box-shadow:
    inset -1px -1px #0a0a0a,
    inset 1px 1px #fff,
    inset -2px -2px #808080,
    inset 2px 2px #dfdfdf,
    inset 0 0 0 4px silver;
}
.color-swatch.disabled {
  background: silver;
}
.fx-icons {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: #fff;
  box-shadow:
    inset -1px -1px #fff,
    inset 1px 1px #808080,
    inset -2px -2px #dfdfdf,
    inset 2px 2px #0a0a0a;
}
.fx-icons:focus {
  outline: none;
}
.fx-icons [role="option"] {
  display: grid;
  justify-items: center;
  gap: 3px;
  width: 62px;
  text-align: center;
  line-height: 12px;
}
.fx-icons [role="option"][aria-selected="true"] span {
  color: #fff;
  background: #000080;
}
.web-list {
  min-height: 60px;
  margin: 8px 0 0;
}
.settings-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
}
.settings-row select {
  width: 100%;
}
.color-bar {
  height: 12px;
  margin-top: 8px;
  background: linear-gradient(90deg, red, yellow, lime, cyan, blue, magenta, red);
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px #fff;
}
.area-slider {
  display: flex;
  align-items: center;
  gap: 4px;
}
.area-slider input {
  flex: 1;
}
.area-size {
  text-align: center;
}
`;
