export const shellControlsStyles = `
#volume-panel {
  position: fixed;
  bottom: var(--task);
  right: 2px;
  z-index: 30000;
  width: 81px;
  height: 136px;
  color: #000;
  background: var(--silver);
}
.volume-caption {
  display: block;
  position: absolute;
  top: 10px;
  left: 0;
  width: 100%;
  text-align: center;
}
.volume-scale {
  position: absolute;
  left: 11px;
  top: 34px;
  width: 11px;
  height: 66px;
  background: #fff;
  clip-path: polygon(0 0, 100% 0, 100% 100%);
}
.volume-scale::after {
  content: "";
  position: absolute;
  inset: 1px 1px 2px;
  background: var(--silver);
  clip-path: polygon(0 0, 100% 0, 100% 100%);
  border-right: 1px solid #808080;
}
.volume-slider {
  position: absolute;
  left: 27px;
  top: 27px;
  width: 30px;
  height: 81px;
}
.volume-slider:focus-within {
  outline: 1px dotted #808080;
  outline-offset: -1px;
}
.volume-slider::before {
  content: "";
  position: absolute;
  left: 10px;
  top: 8px;
  height: 65px;
  width: 4px;
  border: 1px solid;
  border-color: #808080 #fff #fff #808080;
  background: #111;
}
.volume-slider input[type="range"] {
  position: absolute;
  left: 12px;
  top: 40px;
  width: 75px;
  height: 26px;
  margin: 0;
  padding: 0;
  transform: translate(-50%, -50%) rotate(-90deg);
  touch-action: none;
  appearance: none;
  background: transparent;
}
.volume-slider input[type="range"]::-webkit-slider-runnable-track {
  height: 4px;
  background: transparent;
  border: 0;
  box-shadow: none;
}
.volume-slider input[type="range"]::-moz-range-track {
  height: 4px;
  background: transparent;
  border: 0;
  box-shadow: none;
}
.volume-slider input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 11px;
  height: 21px;
  border-radius: 0;
  border: 0;
  background: var(--silver);
  box-shadow:
    inset 1px -1px white,
    inset -1px 1px #000,
    inset -2px 2px #808080;
  transform: translateY(-8px);
}
.volume-slider input[type="range"]::-moz-range-thumb {
  width: 11px;
  height: 21px;
  border-radius: 0;
  border: 0;
  background: var(--silver);
  box-shadow:
    inset 1px -1px white,
    inset -1px 1px #000,
    inset -2px 2px #808080;
  transform: none;
}
.volume-mute {
  position: absolute;
  left: 9px;
  bottom: 7px;
}
.history-pair {
  display: flex;
  align-items: stretch;
}
.history-arrow {
  min-width: 12px;
  min-height: 0;
  border: 0;
  box-shadow: none;
  background: transparent;
  padding: 0;
  display: grid;
  place-items: center;
}
.history-arrow::before {
  content: "";
  border: 3px solid transparent;
  border-bottom: 0;
  border-top-color: #111;
}
.history-arrow:hover:not(:disabled) {
  box-shadow:
    inset 1px 1px white,
    inset -1px -1px #808080;
}
.history-pair .glyph {
  filter: grayscale(1);
}
.history-pair .tool:hover:not(:disabled) .glyph {
  filter: none;
}
@media (max-width: 400px) {
  .history-pair .tool {
    min-width: 31px;
  }
  .history-arrow {
    min-width: 10px;
  }
}
#power-screen {
  position: fixed;
  inset: 0;
  z-index: 41000;
  display: grid;
  place-items: center;
  background: #000;
  outline: 0;
}
.power-image {
  position: relative;
  width: min(100vw, 133.33333dvh);
  aspect-ratio: 4/3;
}
.power-image img {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}
#power-screen[data-phase="boot"] .power-image::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 1.75%;
  background: url(assets/power/band.png) left bottom/100% 100% repeat-x;
  animation: boot-band 1.3s steps(32) infinite;
}
@keyframes boot-band {
  to {
    background-position-x: min(100vw, 133.33333dvh);
  }
}
@media (prefers-reduced-motion: reduce) {
  #power-screen[data-phase="boot"] .power-image::after {
    animation: none;
  }
}
dialog.window {
  border: 0;
  color: #000;
  margin: auto;
  padding: 3px;
  max-width: calc(100vw - 6px);
}
#power-dialog {
  width: 323px;
}
#power-dialog::backdrop {
  background: repeating-conic-gradient(#0008 0 25%, transparent 0 50%) 0 0/2px
    2px;
}
.power-choices {
  display: flex;
  gap: 13px;
  padding: 16px 12px 5px;
}
.power-choices img {
  flex: none;
}
.power-choices p {
  margin: 0 0 9px;
}
.power-choices .field-row {
  min-height: 16px;
  margin: 0 0 4px;
}
.power-buttons {
  display: flex;
  gap: 4px;
  justify-content: flex-end;
  margin: 10px 10px 8px;
}
.power-buttons button {
  min-width: min(78px, 27vw);
}
.power-help {
  margin: 8px 12px;
}
#taskbar-options {
  width: 310px;
}
#taskbar-options .field-row {
  min-height: 21px;
}
.menu-item:disabled,
.menu-item:disabled:hover {
  color: #808080;
  background: transparent;
  text-shadow: 1px 1px #fff;
}
.menu-key {
  margin-left: auto;
  padding-left: 15px;
}
.app-window.arranged {
  min-width: 0;
  min-height: 0;
}
.geometry-outline {
  position: absolute;
  z-index: 19000;
  border: 2px dotted white;
  mix-blend-mode: difference;
  pointer-events: none;
}
#desktop[data-geometry="move"],
#desktop[data-geometry="move"] * {
  cursor: move !important;
}
#desktop[data-geometry="size"],
#desktop[data-geometry="size"] * {
  cursor: nwse-resize !important;
}
.extra-bar {
  font: 11px var(--pixel);
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 3px;
}
#task-url {
  width: min(13vw, 145px);
  min-width: 35px;
}
.bar-auto #desktop {
  height: calc(100% - 2px);
}
.bar-auto .taskbar {
  transform: translateY(calc(100% - 2px));
}
.bar-auto .taskbar:is(:hover, :focus-within),
.bar-auto:has(#popup:not([hidden]), #volume-panel:not([hidden])) .taskbar {
  transform: none;
}
.bar-behind #desktop {
  height: 100%;
  overflow: visible;
}
.bar-behind .taskbar {
  z-index: 1;
}
.small-start .start-menu .menu-item {
  min-height: 21px;
  padding-block: 2px;
}
.small-start .start-menu .menu-item img {
  width: 16px;
  height: 16px;
}
`;
