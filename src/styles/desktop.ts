export const desktopStyles = /* css */ `
:root {
  --silver: #c0c0c0;
  --blue: #000080;
  --pixel:
    "Pixelated MS Sans Serif", "MS Sans Serif", Tahoma, Arial, sans-serif;
  --task: 30px;
}
* {
  box-sizing: border-box;
}
html,
body {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
  background: #008080;
}
body {
  color: #000;
  font: 11px var(--pixel);
  -webkit-font-smoothing: none;
}
#desktop {
  height: calc(100% - var(--task));
  position: relative;
  overflow: hidden;
  background: #629cc5 url(assets/clouds.jpg) center center / 100% 100% no-repeat;
}
button {
  cursor: default;
}
button:focus:not(:focus-visible) {
  outline: none;
}
[hidden] {
  display: none !important;
}
img.pixel,
.desk-icon img,
.quicklaunch img,
.start img,
.title-bar img,
.menu-item img,
.task img,
.launch-item img,
.bookmarks img,
.web-mark,
.page-nav img,
.interest-item img,
.toolbar .glyph {
  image-rendering: pixelated;
}
#shortcuts {
  height: 100%;
  display: flex;
  flex-flow: column wrap;
  align-content: flex-start;
  align-items: center;
  gap: 7px 3px;
  width: max-content;
  padding: 9px 3px;
}
button.flat,
.desk-icon,
.tray button,
.quicklaunch button,
.menu-strip button,
.tool,
.menu-item,
.folder-item {
  background: transparent;
  border: 0;
  box-shadow: none;
  color: #000;
  text-shadow: none;
  min-width: 0;
  min-height: 0;
  padding: 0;
  font: inherit;
}
.desk-icon,
.desk-icon:not(:disabled):active,
.desk-icon:not(:disabled):hover {
  width: 82px;
  min-height: 64px;
  padding: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  box-shadow: none;
  color: white;
  text-shadow: 1px 1px 1px #353d53;
  line-height: 14px;
}
.desk-icon:focus-visible {
  outline: none;
}
.desk-icon:focus .icon-caption,
.desk-icon.selected .icon-caption {
  background: #000080;
  outline: 1px dotted white;
  text-shadow: none;
}
.icon-caption {
  padding: 1px 2px;
  max-width: 80px;
}
`;
