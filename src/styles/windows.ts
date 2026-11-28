export const windowsStyles = /* css */ `
.app-window {
  position: absolute;
  display: flex;
  flex-direction: column;
  min-width: min(330px, 100%);
  min-height: min(230px, 100%);
  max-width: 100%;
  max-height: 100%;
  resize: both;
  overflow: hidden;
  outline: none;
}
.app-window.maximized {
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  resize: none;
}
.app-window .title-bar {
  height: 20px;
  min-height: 20px;
  padding: 2px 2px 2px 3px;
  user-select: none;
  touch-action: none;
  cursor: default;
}
.app-window.inactive .title-bar {
  background: linear-gradient(90deg, #808080, #b5b5b5);
  color: #ddd;
}
.title-bar-text {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  min-width: 0;
}
.title-caption {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.title-bar-controls {
  flex: none;
  gap: 2px;
}
.frame {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  margin: 1px;
}
.menu-strip,
.toolbar,
.address-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #808080;
  box-shadow: 0 1px white;
  flex-shrink: 0;
  gap: 1px;
}
.menu-strip {
  height: 23px;
  padding: 0 2px;
}
.menu-strip button,
.quicklaunch button {
  padding: 3px 7px;
}
.menu-strip button:hover,
.menu-strip button[aria-expanded="true"],
.quicklaunch button:hover,
.tool:not(:disabled):hover {
  box-shadow:
    inset 1px 1px white,
    inset -1px -1px #808080;
  color: #000;
  text-shadow: none;
}
.menu-strip button[aria-expanded="true"] {
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px white;
}
.flag-box {
  margin-left: auto;
  align-self: stretch;
  width: 35px;
  background: #111;
  display: grid;
  place-items: center;
}
.flag-box img {
  image-rendering: pixelated;
}
.toolbar {
  padding: 3px 2px;
  margin-top: 1px;
  gap: 2px;
}
.toolbar::before,
.address-row::before {
  content: "";
  width: 3px;
  height: 18px;
  flex: none;
  border-left: 1px solid white;
  border-right: 1px solid #808080;
  margin: 0 3px 0 1px;
}
.tool {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 2px;
  min-width: 49px;
  padding: 2px 4px;
  line-height: 13px;
}
.tool:disabled,
.tool:disabled:hover {
  box-shadow: none;
  color: #808080;
  text-shadow: 1px 1px white;
}
.tool:disabled .glyph {
  filter: grayscale(1);
  opacity: 0.35;
}
.tool .glyph {
  width: 20px;
  height: 20px;
  background: url(assets/browse-ui-icons.png) var(--pos) 0;
}
.toolbar-rule {
  height: 33px;
  width: 2px;
  border-left: 1px solid #888;
  border-right: 1px solid white;
  margin: 0 3px;
}
.address-row {
  gap: 5px;
  margin: 1px 0 3px;
  height: 25px;
  padding-right: 2px;
}
.address-row label {
  margin-right: 2px;
}
.address-well {
  background: #fff;
  display: flex;
  align-items: center;
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px #fff,
    inset 2px 2px #000;
  flex: 1;
  min-width: 0;
  padding: 2px 2px 2px 4px;
}
.address-well input {
  width: 100%;
  min-width: 0;
  height: 18px;
  padding: 0 3px;
  background: #fff;
  box-shadow: none;
  color: #000;
  font-family: Arial, sans-serif;
  font-size: 12px;
}
.address-well img {
  image-rendering: pixelated;
}
.address-well button {
  min-width: 17px;
  min-height: 17px;
  padding: 0;
  font: 10px Arial;
  color: black;
  text-shadow: none;
}
.viewport {
  background: white;
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px white,
    inset 2px 2px #222;
  padding: 2px;
  min-height: 0;
  flex: 1;
  display: flex;
}
.scroll-area {
  width: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-color: auto;
  min-width: 0;
}
.status-bar {
  height: 20px;
  min-height: 20px;
  margin: 3px 0 0;
  gap: 2px;
}
.status-bar-field {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 4px;
  white-space: nowrap;
  overflow: hidden;
}
.status-zone {
  flex: 0 1 132px;
  padding-right: 13px;
}
.app-window::after {
  content: "";
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 10px;
  height: 10px;
  pointer-events: none;
  background: repeating-linear-gradient(
    135deg,
    transparent 0 2px,
    #fff 2px 3px,
    #808080 3px 4px
  );
  clip-path: polygon(100% 0, 100% 100%, 0 100%);
}
.app-window.maximized::after {
  display: none;
}
.folder-address .address-well {
  height: 20px;
  gap: 5px;
}
.folder-view {
  touch-action: pan-x pinch-zoom;
}
`;
