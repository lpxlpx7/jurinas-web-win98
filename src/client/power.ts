import { element } from "./dom.ts";
import type { Language } from "../shared/translations.ts";

export function createPower(tr: (key: string) => string, language: () => Language, stop: () => void) {
  const screen = element("#power-screen"),
    picture = element<HTMLImageElement>("img", screen);
  const dialog = element<HTMLDialogElement>("#power-dialog");
  const desktop = element("#desktop"),
    bar = element(".taskbar");
  const path = (name: string) => "assets/power/" + name + ".png";
  let stage: "boot" | "ready" | "shutdown" | "off" = "boot";
  function lock(locked: boolean) {
    desktop.inert = bar.inert = locked;
  }
  function display(mode: "boot" | "shutdown" | "off", name: string, label: string) {
    stage = mode;
    screen.dataset.phase = mode;
    picture.src = path(name);
    picture.alt = label;
    screen.hidden = false;
    lock(true);
    screen.focus({ preventScroll: true });
  }
  const delay = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
  async function boot() {
    display("boot", "boot", "Microsoft Windows 98");
    await picture.decode().catch(() => {});
    await delay(matchMedia("(prefers-reduced-motion: reduce)").matches ? 350 : 2000);
    stage = "ready";
    screen.hidden = true;
    lock(false);
    document.querySelector<HTMLElement>("[data-window=browser]")?.focus({ preventScroll: true });
  }
  async function finish(restart: boolean) {
    if (stage !== "ready") return;
    dialog.close();
    stop();
    display("shutdown", "shutdown", tr("Windows is shutting down."));
    await picture.decode().catch(() => {});
    // Windows 98 holds this screen while the Exit Windows sound (logoff.wav, 3.5 s) plays to the end.
    await delay(3600);
    if (restart) {
      const home = new URL("index.html", location.href);
      home.search = location.search;
      location.replace(home);
      return;
    }
    display("off", "off", tr("It is now safe to turn off your computer."));
    window.close();
  }
  function prompt() {
    if (stage !== "ready" || dialog.open) return;
    const radio = (value: string, label: string, extra = "") =>
      `<div class="field-row"><input type="radio" id="power-${value}" name="mode" value="${value}" ${extra}><label for="power-${value}">${tr(label)}</label></div>`;
    dialog.innerHTML = `<form method="dialog"><div class="title-bar"><strong class="title-bar-text">${tr("Shut Down Windows")}</strong><div class="title-bar-controls"><button type="button" data-cancel aria-label="Close"></button></div></div>
      <div class="power-choices"><img class="pixel" src="assets/power/shutdown-icon.png" alt="" width="32" height="32"><div><p>${tr("What do you want the computer to do?")}</p>
      ${radio("standby", "Stand by", "disabled")}${radio("off", "Shut down", "checked")}${radio("restart", "Restart")}${radio("dos", "Restart in MS-DOS mode", "disabled")}</div></div>
      <div class="power-buttons"><button type="submit" class="default">OK</button><button type="button" data-cancel>${tr("Cancel")}</button><button type="button" data-help>${tr("Help")}</button></div></form>`;
    delete dialog.dataset.help;
    dialog
      .querySelectorAll<HTMLButtonElement>("[data-cancel]")
      .forEach((b) => (b.onclick = () => dialog.close()));
    element("[data-help]", dialog).onclick = () => {
      if (dialog.dataset.help) return;
      dialog.dataset.help = "true";
      const p = document.createElement("p");
      p.className = "power-help";
      p.textContent =
        language() === "ja"
          ? "「電源を切る」でこのタブを閉じます。「再起動」で Windows を起動し直します。"
          : "Shut down closes this tab. Restart starts Windows again.";
      element("form", dialog).append(p);
    };
    element<HTMLFormElement>("form", dialog).onsubmit = (e) => {
      e.preventDefault();
      void finish(element<HTMLInputElement>("input:checked", dialog).value === "restart");
    };
    dialog.onkeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dialog.close();
      }
    };
    dialog.showModal();
    element("#power-off", dialog).focus();
  }
  return {
    boot,
    prompt,
    get busy() {
      return stage !== "ready" || dialog.open;
    },
  };
}
