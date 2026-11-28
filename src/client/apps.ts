export const registry = {
  computer: ["My Computer", "my-computer"],
  documents: ["My Documents", "my-documents-folder"],
  network: ["Network Neighborhood", "network"],
  browser: ["Internet Explorer", "internet-explorer"],
  bin: ["Recycle Bin", "recycle-bin"],
  contact: ["Outlook Express", "outlook-express"],
  photo: ["Photo viewer", "kodak-imaging"],
  clock: ["Date and time", "task"],
  about: ["About this desktop", "help"],
  find: ["Find", "find-file"],
  run: ["Run…", "run"],
  shutdown: ["Shut Down Windows", "shutdown"],
} as const;
export const desktopOrder = ["computer", "documents", "network", "bin", "browser", "contact"] as const;

export type AppId = keyof typeof registry;
export type FolderId = "computer" | "documents" | "network" | "bin";
export type WindowId = Exclude<AppId, FolderId | "contact" | "shutdown"> | "explorer";
export const isFolder = (id: string): id is FolderId =>
  ["computer", "documents", "network", "bin"].includes(id);
export const isApp = (id: unknown): id is AppId => typeof id === "string" && Object.hasOwn(registry, id);
