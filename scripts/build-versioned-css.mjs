// Copies global.css to a major-versioned path so consumers can pin.
// Run from the repo root; wired into `npm run build` ahead of `vite build`
// so Vite picks the directory up as a normal public/ asset.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = JSON.parse(readFileSync(resolve(root, "public/brand.json"), "utf8"));
const major = brand.version.split(".")[0];

if (!/^\d+$/.test(major)) {
  throw new Error(`brand.json version "${brand.version}" has no numeric major`);
}

const outDir = resolve(root, `public/v${major}`);
mkdirSync(outDir, { recursive: true });
copyFileSync(resolve(root, "public/global.css"), resolve(outDir, "global.css"));
console.log(`wrote public/v${major}/global.css`);
