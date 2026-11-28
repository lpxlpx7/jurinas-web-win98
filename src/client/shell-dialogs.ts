import { element as $ } from "./dom.ts";
import { icon, escapeHTML } from "../site/html.ts";

export type MessageKind = "question" | "warning" | "error" | "info";
export type Tr = (key: string) => string;

/**
 * Builds a modal Windows 98 dialog, shows it, and removes it once it closes. A dialog given `help` gets
 * the title bar's What's This? button, as every Windows 98 property sheet has.
 */
export function openDialog(
  className: string,
  title: string,
  body: string,
  onClose: (value: string) => void,
  help?: Tr,
) {
  const dialog = document.createElement("dialog");
  dialog.className = "window shell-dialog " + className;
  dialog.setAttribute("aria-label", title);
  const helpButton = help ? `<button type="button" data-help aria-label="Help"></button>` : "";
  dialog.innerHTML = `<form method="dialog"><div class="title-bar"><div class="title-bar-text">${escapeHTML(title)}</div><div class="title-bar-controls">${helpButton}<button type="button" data-close aria-label="Close"></button></div></div>${body}</form>`;
  document.body.append(dialog);
  dialog.returnValue = "cancel";
  // The title bar's close button is not a submit button, so Enter still presses the dialog's default button.
  $("[data-close]", dialog).onclick = () => dialog.close("cancel");
  if (help) whatsThis(dialog, help);
  dialog.addEventListener("close", () => {
    const value = dialog.returnValue || "cancel";
    dialog.remove();
    onClose(value);
  });
  dialog.showModal();
  return dialog;
}

/**
 * The ? button turns the pointer into the help arrow; the next click shows a pop-up tip instead of
 * acting on the control. None of these dialogs ships a help file, so the tip is the one Windows 98 shows then.
 */
function whatsThis(dialog: HTMLDialogElement, tr: Tr) {
  let tip: HTMLElement | null = null;
  const hideTip = () => {
    tip?.remove();
    tip = null;
  };
  $("[data-help]", dialog).onclick = (e) => {
    e.stopPropagation();
    hideTip();
    dialog.classList.toggle("help-mode");
  };
  dialog.addEventListener("pointerdown", hideTip, true);
  dialog.addEventListener("keydown", (e) => {
    hideTip();
    if (e.key === "Escape" && dialog.classList.contains("help-mode")) {
      e.preventDefault();
      dialog.classList.remove("help-mode");
    }
  });
  dialog.addEventListener(
    "click",
    (e) => {
      if (!dialog.classList.contains("help-mode")) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("[data-help]")) return;
      e.preventDefault();
      e.stopPropagation();
      dialog.classList.remove("help-mode");
      if (!target || target.closest(".title-bar")) return;
      tip = document.createElement("div");
      tip.className = "help-tip";
      tip.setAttribute("role", "tooltip");
      tip.textContent = tr("No Help topic is associated with this item.");
      dialog.append(tip);
      const box = dialog.getBoundingClientRect();
      tip.style.left = Math.max(0, Math.min(e.clientX - box.left - 20, box.width - tip.offsetWidth)) + "px";
      tip.style.top = e.clientY - box.top + 12 + "px";
    },
    true,
  );
}

export function messageBox(
  title: string,
  text: string,
  kind: MessageKind,
  buttons: [value: string, label: string][],
): Promise<string> {
  return new Promise((resolve) => {
    const body = `<div class="message-body">${icon(kind, 32)}<p>${escapeHTML(text).replace(/\n/g, "<br>")}</p></div><div class="message-buttons">${buttons.map(([value, label], i) => `<button value="${value}"${i === 0 ? " autofocus" : ""}>${escapeHTML(label)}</button>`).join("")}</div>`;
    // A message box closed from its title bar answers like its last button (No or Cancel).
    openDialog("message-box", title, body, (value) =>
      resolve(value === "cancel" ? buttons[buttons.length - 1][0] : value),
    );
  });
}

export type SheetTab = { name: string; html: string };
export type SheetOptions = {
  title: string;
  /** Extra class names for sizing, e.g. "properties" or "display". */
  className: string;
  tabs: SheetTab[];
  selected?: number;
  /** Windows 98 leaves Apply out of sheets with nothing to apply, such as System Properties. */
  apply?: boolean;
  onApply?: () => void;
  onOk?: () => void;
  onTab?: (index: number) => void;
};

/**
 * A Windows 98 property sheet: tabs, a What's This? button, and OK / Cancel / Apply. Apply stays grey
 * until something on a page changes, and greys out again once the change is applied.
 */
export function propertySheet(tr: Tr, options: SheetOptions) {
  const strip = `<menu role="tablist">${options.tabs.map((tab, i) => `<li role="tab"><a href="#" data-tab="${i}">${escapeHTML(tab.name)}</a></li>`).join("")}</menu>`;
  const panels = options.tabs
    .map((tab, i) => `<div class="window" role="tabpanel" data-panel="${i}"><div class="window-body">${tab.html}</div></div>`)
    .join("");
  const apply = options.apply !== false;
  const buttons = `<div class="dialog-buttons"><button value="ok" class="default">OK</button><button value="cancel">${tr("Cancel")}</button>${apply ? `<button type="button" data-apply disabled>${tr("Apply")}</button>` : ""}</div>`;
  const dialog = openDialog(
    "sheet " + options.className,
    options.title,
    `<div class="window-body sheet-body">${strip}${panels}</div>${buttons}`,
    (value) => {
      if (value === "ok") options.onOk?.();
    },
    tr,
  );
  const tabs = [...dialog.querySelectorAll<HTMLElement>("[role=tab]")];
  let current = 0;
  const show = (index: number) => {
    current = index;
    tabs.forEach((tab, i) => tab.setAttribute("aria-selected", String(i === index)));
    dialog.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel, i) => (panel.hidden = i !== index));
    options.onTab?.(index);
  };
  dialog.addEventListener("click", (e) => {
    const tab = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tab]") : null;
    if (!tab) return;
    e.preventDefault();
    show(Number(tab.dataset.tab));
  });
  dialog.addEventListener("keydown", (e) => {
    // Ctrl+Tab and Ctrl+Shift+Tab turn the pages, as in every Windows 98 property sheet.
    if (e.key !== "Tab" || !e.ctrlKey || tabs.length < 2) return;
    e.preventDefault();
    show((current + (e.shiftKey ? tabs.length - 1 : 1)) % tabs.length);
    dialog.querySelector<HTMLElement>(`[data-tab="${current}"]`)?.focus();
  });
  if (apply) {
    const applyButton = $<HTMLButtonElement>("[data-apply]", dialog);
    const changed = () => (applyButton.disabled = false);
    dialog.addEventListener("change", changed);
    dialog.addEventListener("input", changed);
    applyButton.onclick = () => {
      options.onApply?.();
      applyButton.disabled = true;
    };
  }
  show(options.selected ?? 0);
  return dialog;
}

/** The two-page Create Shortcut wizard. `check` returns false for a command line Windows cannot find. */
export function shortcutWizard(
  tr: Tr,
  check: (command: string) => boolean,
  suggest: (command: string) => string,
  invalid: (command: string) => Promise<unknown>,
  create: (command: string, name: string) => void,
) {
  const dialog = openDialog(
    "wizard",
    tr("Create Shortcut"),
    `<div class="wizard-body"><div class="wizard-page" data-step="0"><p>${tr("Type the location and name of the item you want to create a shortcut to. Or, search for the item by clicking Browse.")}</p><label for="shortcut-command">${tr("Command line:")}</label><input id="shortcut-command" autocomplete="off" spellcheck="false"></div><div class="wizard-page" data-step="1" hidden><p>${tr("Select a name for the shortcut:")}</p><input id="shortcut-name" autocomplete="off" spellcheck="false"><p>${tr("Click Finish to create the shortcut.")}</p></div></div><hr><div class="dialog-buttons"><button type="button" data-back disabled>${tr("< Back")}</button><button type="button" data-next>${tr("Next >")}</button><button type="button" data-cancel>${tr("Cancel")}</button></div>`,
    () => {},
  );
  $("[data-cancel]", dialog).onclick = () => dialog.close("cancel");
  const command = $<HTMLInputElement>("#shortcut-command", dialog),
    name = $<HTMLInputElement>("#shortcut-name", dialog),
    back = $<HTMLButtonElement>("[data-back]", dialog),
    next = $<HTMLButtonElement>("[data-next]", dialog);
  let step = 0;
  const show = (index: number) => {
    step = index;
    dialog.querySelectorAll<HTMLElement>("[data-step]").forEach((page) => (page.hidden = page.dataset.step !== String(index)));
    back.disabled = index === 0;
    next.textContent = index === 0 ? tr("Next >") : tr("Finish");
    (index === 0 ? command : name).focus();
    if (index === 1) name.select();
  };
  const sync = () => (next.disabled = step === 0 ? !command.value.trim() : !name.value.trim());
  command.oninput = sync;
  name.oninput = sync;
  back.onclick = () => {
    show(0);
    sync();
  };
  next.onclick = async () => {
    const value = command.value.trim();
    if (step === 0) {
      if (!check(value)) {
        await invalid(value);
        command.focus();
        command.select();
        return;
      }
      name.value = suggest(value);
      show(1);
    } else {
      dialog.close("ok");
      create(value, name.value.trim());
    }
    sync();
  };
  dialog.addEventListener("keydown", (e) => {
    // Enter in a field presses Next or Finish, the wizard's default button.
    if (e.key !== "Enter" || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    if (!next.disabled) next.click();
  });
  show(0);
  sync();
}
