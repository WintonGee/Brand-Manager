import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const brand = JSON.parse(readFileSync(new URL("public/brand.json", root), "utf8"));
const major = brand.version.split(".")[0];
const outDir = new URL(`public/v${major}/`, root);

describe("versioned css emitter", () => {
  beforeAll(() => {
    rmSync(outDir, { recursive: true, force: true });
    execFileSync("node", ["scripts/build-versioned-css.mjs"], { cwd: root });
  });

  it("emits the major-versioned copy", () => {
    expect(existsSync(new URL("global.css", outDir))).toBe(true);
  });

  it("copies the file byte-for-byte", () => {
    const source = readFileSync(new URL("public/global.css", root), "utf8");
    const copy = readFileSync(new URL("global.css", outDir), "utf8");
    expect(copy).toBe(source);
  });

  it("derives the directory from brand.json rather than a hardcoded major", () => {
    const script = readFileSync(new URL("scripts/build-versioned-css.mjs", root), "utf8");
    expect(script).toContain("brand.json");
    expect(script).not.toMatch(/["'`]v3["'`]/);
  });
});
