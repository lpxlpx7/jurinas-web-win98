import { element } from "./dom.ts";
import { icon } from "../site/html.ts";
import type { Language } from "../shared/translations.ts";

/** `onRelease` runs when the slider is let go: Windows 98 plays the Default sound there as a level check. */
export function createVolume(button: HTMLButtonElement, onChange: () => void, onRelease: () => void) {
  const panel = element("#volume-panel");
  const slider = element<HTMLInputElement>("#volume-level", panel);
  const mute = element<HTMLInputElement>("#volume-mute", panel);
  let lang: Language = "en";
  let level = 75,
    muted = false;
  try {
    const stored = localStorage.getItem("jurina-98-volume");
    if (stored !== null && stored !== "" && Number.isFinite(Number(stored)))
      level = Math.max(0, Math.min(100, Number(stored)));
    muted = localStorage.getItem("jurina-98-audio") === "off";
  } catch {}

  function paint(language: Language) {
    lang = language;
    const title = lang === "ja" ? "音量" : "Volume";
    element("[data-volume-label]", panel).textContent = title;
    element("[data-mute-label]", panel).textContent = lang === "ja" ? "ミュート" : "Mute";
    button.setAttribute("aria-label", title);
    button.title = title;
    button.innerHTML = icon(muted || level === 0 ? "audio-nope" : "audio-okay");
    mute.checked = muted;
    slider.value = String(level);
  }
  function hide(restoreFocus = false) {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (restoreFocus) button.focus({ preventScroll: true });
  }
  button.onclick = () => {
    if (!panel.hidden) {
      hide(true);
      return;
    }
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    slider.focus({ preventScroll: true });
  };
  function changed() {
    level = slider.valueAsNumber;
    muted = mute.checked;
    try {
      localStorage.setItem("jurina-98-volume", String(level));
      localStorage.setItem("jurina-98-audio", muted ? "off" : "on");
    } catch {}
    paint(lang);
    onChange();
  }
  slider.addEventListener("input", changed);
  slider.addEventListener("change", onRelease);
  mute.addEventListener("change", changed);
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      hide(true);
    }
  });
  function outside(e: Event) {
    if (!panel.hidden && e.target instanceof Node && !panel.contains(e.target) && !button.contains(e.target))
      hide();
  }
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("focusin", outside, true);
  window.addEventListener("blur", () => hide());
  return {
    paint,
    hide,
    get gain() {
      return muted ? 0 : level / 100;
    },
  };
}
