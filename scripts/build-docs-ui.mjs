import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";

// The UI library is a documentation build dependency, never a package dependency.
await mkdir("docs/assets/vendor", { recursive: true });
await mkdir("docs/assets/vendor-licenses", { recursive: true });
await copyFile(
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "docs/assets/vendor/bootstrap.min.css",
);
await copyFile(
  "node_modules/bootstrap/LICENSE",
  "docs/assets/vendor-licenses/bootstrap.txt",
);
await build({
  entryPoints: ["scripts/docs-ui.js"],
  outfile: "docs/assets/docs-ui.js",
  bundle: true,
  format: "esm",
  minify: true,
  target: ["es2022"],
  legalComments: "eof",
});
