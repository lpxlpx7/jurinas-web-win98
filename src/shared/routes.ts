export const routeFiles = {
  home: "index.html",
  projects: "projects.html",
  music: "music.html",
  photos: "photos.html",
  contact: "contact.html",
};
export const routeIcons = {
  home: "internet-explorer",
  projects: "folder",
  music: "media-player",
  photos: "kodak-imaging",
  contact: "outlook-express",
};
export type PageId = keyof typeof routeFiles;
export const pages = Object.keys(routeFiles) as PageId[];
export const isPage = (value: unknown): value is PageId =>
  typeof value === "string" && Object.hasOwn(routeFiles, value);
