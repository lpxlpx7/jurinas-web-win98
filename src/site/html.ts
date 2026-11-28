import { routeFiles, type PageId } from "../shared/routes.ts";
export const icon = (name: string, size = 16) =>
  `<img class="pixel" src="assets/icons/${name}-${size}x${size}.png" width="${size}" height="${size}" alt="" draggable="false">`;
export const escapeHTML = (value: string) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
export const anchor = (url: string, label: string) =>
  `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
export const routeLink = (id: PageId, label: string, active = false) =>
  `<a href="${routeFiles[id]}" data-route="${id}"${active ? ' class="current" aria-current="page"' : ""}>${label}</a>`;
