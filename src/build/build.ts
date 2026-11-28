import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, transform } from "esbuild";
import { pages, routeFiles } from "../shared/routes.ts";
import { routeName } from "../shared/language.ts";
import { translations } from "../shared/translations.ts";
import { shell } from "../site/shell.ts";
import { stylesheet } from "../styles/index.ts";

const project = fileURLToPath(new URL("../../", import.meta.url));
const output = join(project, "dist", "98");
const stylePackage = dirname(fileURLToPath(import.meta.resolve("98.css/package.json")));
await mkdir(join(output, "ui"), { recursive: true });
await cp(join(project, "public"), output, { recursive: true });
for (const file of [
  "98.css",
  "98.css.map",
  "ms_sans_serif.woff",
  "ms_sans_serif.woff2",
  "ms_sans_serif_bold.woff",
  "ms_sans_serif_bold.woff2",
]) {
  await cp(join(stylePackage, "dist", file), join(output, "ui", file));
}
await cp(join(stylePackage, "LICENSE"), join(output, "ui", "98.css-LICENSE.txt"));
await cp(join(stylePackage, "fonts/src/ms-sans-serif/license.txt"), join(output, "ui", "font-LICENSE.txt"));
await build({
  entryPoints: [join(project, "src/client/desktop.ts")],
  outfile: join(output, "desktop.js"),
  bundle: true,
  target: "es2020",
  charset: "utf8",
  format: "iife",
  minify: true,
});
const css = await transform(stylesheet, { loader: "css", minify: true });
await writeFile(join(output, "desktop.css"), css.code);
for (const page of pages) {
  const title = page === "home" ? translations.en.brand : routeName(page, "en");
  await writeFile(join(output, routeFiles[page]), shell(page, title));
}
console.log(`Built ${pages.length} pages in ${output}`);
