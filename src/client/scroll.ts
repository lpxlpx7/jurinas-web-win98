const lineHeight = 16;
const wheelNotch = 48;
const tickMs = 64;

export function enableClassicScrolling(view: HTMLElement): void {
  let travel = 0;
  let pending = 0;
  let timer: number | undefined;
  let lastPaint = -Infinity;
  let lastWheel = -Infinity;

  function paint(): void {
    window.clearTimeout(timer);
    timer = undefined;
    if (pending === 0) return;
    view.scrollTop += pending;
    pending = 0;
    lastPaint = performance.now();
  }

  function step(distance: number): void {
    pending += distance;
    const remaining = tickMs - (performance.now() - lastPaint);
    if (remaining <= 0) paint();
    else if (timer === undefined) timer = window.setTimeout(paint, remaining);
  }

  function reset(): void {
    window.clearTimeout(timer);
    timer = undefined;
    pending = 0;
    travel = 0;
    lastPaint = -Infinity;
  }

  view.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      if (view.scrollHeight <= view.clientHeight || event.deltaY === 0) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 150 || Math.sign(event.deltaY) !== Math.sign(travel)) travel = 0;
      lastWheel = now;
      if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
        step(Math.sign(event.deltaY) * view.clientHeight);
      } else if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
        step(Math.sign(event.deltaY) * Math.max(1, Math.round(Math.abs(event.deltaY))) * lineHeight);
      } else if (Math.abs(event.deltaY) >= 80) {
        step(Math.sign(event.deltaY) * wheelNotch);
      } else {
        travel += event.deltaY;
        const lines = Math.trunc(travel / lineHeight);
        travel -= lines * lineHeight;
        if (lines) step(lines * lineHeight);
      }
    },
    { passive: false },
  );

  let touchY: number | undefined;
  view.addEventListener(
    "touchstart",
    (event) => {
      reset();
      touchY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    },
    { passive: true },
  );
  view.addEventListener(
    "touchmove",
    (event) => {
      if (event.touches.length !== 1) {
        touchY = undefined;
        return;
      }
      if (touchY === undefined || view.scrollHeight <= view.clientHeight) return;
      const y = event.touches[0].clientY;
      const lines = Math.trunc((touchY - y) / lineHeight);
      if (!lines) return;
      if (event.cancelable) event.preventDefault();
      touchY -= lines * lineHeight;
      step(lines * lineHeight);
    },
    { passive: false },
  );
  view.addEventListener("touchend", () => {
    touchY = undefined;
    paint();
  });
  view.addEventListener("touchcancel", () => {
    touchY = undefined;
    reset();
  });

  view.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input,select,textarea,[contenteditable]"))
      return;
    const moves: Record<string, number> = {
      ArrowUp: -lineHeight,
      ArrowDown: lineHeight,
      PageUp: -view.clientHeight,
      PageDown: view.clientHeight,
      Home: -view.scrollHeight,
      End: view.scrollHeight,
    };
    if (Object.hasOwn(moves, event.key)) {
      event.preventDefault();
      reset();
      view.scrollTop += moves[event.key];
    }
  });
  // A delayed wheel tick from the previous page must never move the new page.
  view.addEventListener("pagechange", reset);
}
