// Copies the current major's stylesheet, brand/global.css, to public/v<major>/global.css.
// Run from the repo root; wired into `npm run build` ahead of `vite build`
// so Vite picks the directory up as a normal public/ asset.
//
// public/global.css (unversioned) and public/v3/global.css are frozen, tracked
// files that this script never writes; test/frozen-css.test.ts pins their hashes.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = JSON.parse(readFileSync(resolve(root, "public/brand.json"), "utf8"));
const major = brand.version.split(".")[0];

if (!/^\d+$/.test(major)) {
  throw new Error(`brand.json version "${brand.version}" has no numeric major`);
}

const source = resolve(root, "brand/global.css");
if (!existsSync(source)) throw new Error("brand/global.css is missing");
if (!readFileSync(source, "utf8").includes(`Version ${brand.version}`)) {
  throw new Error(`brand/global.css banner does not say Version ${brand.version}`);
}

const outDir = resolve(root, `public/v${major}`);
mkdirSync(outDir, { recursive: true });
copyFileSync(source, resolve(outDir, "global.css"));
console.log(`wrote public/v${major}/global.css`);
