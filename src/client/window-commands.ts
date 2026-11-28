type Frame = { el: HTMLElement };
type Layout = "cascade" | "horizontal" | "vertical";
type Position = { left: number; top: number; width: number; height: number };
const rect = (el: HTMLElement): Position => ({
  left: el.offsetLeft,
  top: el.offsetTop,
  width: el.offsetWidth,
  height: el.offsetHeight,
});
function place(el: HTMLElement, r: Position) {
  for (const [key, value] of Object.entries(r)) el.style.setProperty(key, Math.round(value) + "px");
}

export function arrange(layout: Layout, frames: Frame[], desk: HTMLElement) {
  const width = desk.clientWidth,
    height = desk.clientHeight;
  const count = frames.length;
  if (!count) return;
  frames.forEach(({ el }, index) => {
    el.classList.remove("maximized");
    el.classList.add("arranged");
    const offset = (index % Math.min(count, 7)) * 22;
    let bounds: Position;
    if (layout === "horizontal")
      bounds = { left: 0, top: (height * index) / count, width, height: height / count };
    else if (layout === "vertical")
      bounds = { left: (width * index) / count, top: 0, width: width / count, height };
    else
      bounds = {
        left: offset,
        top: offset,
        width: Math.max(width * 0.55, width - 22 * Math.min(count, 7)),
        height: Math.max(height * 0.55, height - 22 * Math.min(count, 7)),
      };
    place(el, bounds);
  });
}

export function moveOrSize(
  el: HTMLElement,
  desk: HTMLElement,
  mode: "move" | "size",
  pointer: { x: number; y: number },
) {
  const start = rect(el);
  let box = { ...start },
    edgeX = 0,
    edgeY = 0;
  const ghost = document.createElement("div");
  ghost.className = "geometry-outline";
  desk.append(ghost);
  place(ghost, box);
  const controller = new AbortController(),
    opts = { capture: true, signal: controller.signal };
  const limit = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
  const minWidth = Math.min(desk.clientWidth, 230),
    minHeight = Math.min(desk.clientHeight, 115);
  function change(dx: number, dy: number) {
    if (mode === "move") {
      box.left = limit(box.left + dx, 0, desk.clientWidth - box.width);
      box.top = limit(box.top + dy, 0, desk.clientHeight - 22);
    } else {
      if (dx && !edgeX) edgeX = Math.sign(dx);
      if (dy && !edgeY) edgeY = Math.sign(dy);
      const right = box.left + box.width,
        bottom = box.top + box.height;
      if (edgeX < 0) {
        box.left = limit(box.left + dx, 0, right - minWidth);
        box.width = right - box.left;
      } else if (edgeX > 0) box.width = limit(box.width + dx, minWidth, desk.clientWidth - box.left);
      if (edgeY < 0) {
        box.top = limit(box.top + dy, 0, bottom - minHeight);
        box.height = bottom - box.top;
      } else if (edgeY > 0) box.height = limit(box.height + dy, minHeight, desk.clientHeight - box.top);
    }
    place(ghost, box);
  }
  function end(apply: boolean) {
    controller.abort();
    ghost.remove();
    delete desk.dataset.geometry;
    if (apply) {
      el.classList.add("arranged");
      place(el, box);
    }
    el.focus({ preventScroll: true });
  }
  desk.dataset.geometry = mode;
  document.addEventListener(
    "pointermove",
    (e) => {
      change(e.clientX - pointer.x, e.clientY - pointer.y);
      pointer = { x: e.clientX, y: e.clientY };
    },
    opts,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      end(e.button === 0);
    },
    opts,
  );
  window.addEventListener("blur", () => end(false), { signal: controller.signal });
  document.addEventListener(
    "keydown",
    (e) => {
      const unit = e.ctrlKey ? 1 : 8;
      const delta: Record<string, [number, number]> = {
        ArrowLeft: [-unit, 0],
        ArrowRight: [unit, 0],
        ArrowUp: [0, -unit],
        ArrowDown: [0, unit],
      };
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        end(e.key === "Enter");
      } else if (delta[e.key]) {
        e.preventDefault();
        e.stopImmediatePropagation();
        change(...delta[e.key]);
      }
    },
    opts,
  );
}
