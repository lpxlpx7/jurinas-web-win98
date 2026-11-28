export const taskbarStyles = /* css */ `
.taskbar {
  position: fixed;
  z-index: 20000;
  bottom: 0;
  width: 100%;
  height: var(--task);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 2px 2px;
  background: var(--silver);
  box-shadow:
    inset 0 1px #dfdfdf,
    inset 0 2px #fff;
}
.start,
.task {
  height: 23px;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  padding: 0 5px;
  color: #000;
  text-shadow: none;
}
.start {
  font-size: 12px;
}
.start[aria-expanded="true"],
.task.active {
  background-color: #d7d7d7;
  box-shadow:
    inset 1px 1px #0a0a0a,
    inset -1px -1px #fff,
    inset 2px 2px #808080;
  font-weight: bold;
}
.grip {
  width: 4px;
  height: 18px;
  border: 1px solid;
  border-color: white #888 #888 white;
  flex: none;
}
.quicklaunch {
  display: flex;
}
.quicklaunch button {
  width: 24px;
  height: 23px;
  padding: 3px;
}
.tasks {
  flex: 1;
  display: flex;
  gap: 3px;
  min-width: 0;
}
.task {
  flex: 0 1 160px;
  overflow: hidden;
  white-space: nowrap;
}
.task span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.task img {
  flex: none;
}
.tray {
  height: 23px;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow:
    inset 1px 1px #808080,
    inset -1px -1px white;
  padding: 0 6px;
}
.tray button {
  font: 11px var(--pixel);
  padding: 2px;
  white-space: nowrap;
}
.tray #language {
  background: #000080;
  color: #fff;
  line-height: 13px;
}
.popup {
  position: fixed;
  z-index: 30000;
  min-width: 150px;
  max-width: calc(100vw - 4px);
  max-height: calc(100dvh - 34px);
  overflow: auto;
  padding: 3px;
}
.popup.start-menu {
  display: grid;
  grid-template-columns: 21px 1fr;
}
.start-band {
  background: #000080 url(assets/start-menu-side.png) left bottom / 21px auto
    no-repeat;
}
.menu-item {
  width: 100%;
  min-height: 23px;
  display: flex;
  align-items: center;
  text-align: left;
  gap: 8px;
  padding: 3px 16px 3px 6px;
  white-space: nowrap;
}
.menu-item:focus-visible,
.menu-item:hover,
.menu-item:not(:disabled):active {
  outline: none;
  background: #000080;
  color: white;
  box-shadow: none;
  text-shadow: none;
}
.start-menu .menu-item {
  min-width: 168px;
  padding: 5px 12px 5px 8px;
  min-height: 37px;
}
.popup hr {
  height: 2px;
  border: 0;
  border-top: 1px solid #808080;
  border-bottom: 1px solid white;
  margin: 3px 2px;
}
.no-js {
  position: absolute;
  inset: 30% auto auto 20%;
  padding: 20px;
}
.icon-caption {
  background: #008080;
  text-shadow: none;
}
.start-band {
  background: #000080 url(assets/start-menu-side.png) left bottom no-repeat;
}
.start-menu .menu-item[aria-expanded="true"] {
  background: #000080;
  color: white;
  text-shadow: none;
}
.menu-arrow {
  flex: none;
  width: 4px;
  height: 7px;
  margin-left: auto;
  padding-left: 0;
  background: currentColor;
  mask: var(--menu-arrow) center / 4px 7px no-repeat;
}
.cascade {
  position: fixed;
  min-width: 145px;
  max-width: calc(100vw - 4px);
  max-height: calc(100dvh - 36px);
  overflow: auto;
}
.start-menu .cascade .menu-item {
  min-width: 0;
  min-height: 23px;
  padding: 3px 12px 3px 7px;
}
.sys-dialog {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 4px;
}
.dialog-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  padding: 9px;
  margin-top: auto;
}
.system-form {
  overflow: auto;
}
.system-form label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.system-form input {
  flex: 1;
  min-width: 0;
}
.matches {
  margin-top: 8px;
}
.find-link {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  background: white;
  border: 0;
  box-shadow: none;
  text-align: left;
  color: #000;
  text-shadow: none;
}
.power-off {
  position: fixed;
  inset: 0;
  background: #000;
  color: #e5a044;
  z-index: 40000;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font: bold 22px Arial;
  text-align: center;
  padding: 15px;
}
@media (max-width: 520px) {
  #shortcuts {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-content: start;
    justify-items: center;
    width: 100%;
    padding: 3px;
    gap: 5px 0;
  }
}
.tray #sound {
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 19px;
  padding: 0;
}
`;
