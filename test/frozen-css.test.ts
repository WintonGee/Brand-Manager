import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const sha256 = (path: string) =>
  createHash("sha256")
    .update(readFileSync(new URL(path, root)))
    .digest("hex");

// v3.2.0 global.css as deployed. About 20 consumers pin /v3/global.css and two
// link the unversioned /global.css, so neither may change by a single byte.
// The unversioned file moves to v4 only when the owner approves promoting it.
const V3_GLOBAL_CSS = "df71211630c5040f25f5d125265a4e59c07de42c5e43fa724611d5cc342aedd9";

describe("frozen stylesheets", () => {
  it("keeps /v3/global.css byte-identical to the v3.2.0 release", () => {
    expect(sha256("public/v3/global.css")).toBe(V3_GLOBAL_CSS);
  });

  it("keeps the unversioned /global.css serving v3 until v4 is promoted", () => {
    expect(sha256("public/global.css")).toBe(V3_GLOBAL_CSS);
  });

  it("keeps the images other sites hotlink unchanged at the root", () => {
    expect(sha256("public/logo-mark.png")).toBe(
      "14bc878a2ae0e918fd029e1d395851cbdf94a32ddbbaa9da01817226d49e904d",
    );
    expect(sha256("public/logo-mark-dark.png")).toBe(
      "86814927ee96304f7555207e1a978d35493a95c9067237317522a6e906c5b850",
    );
    expect(sha256("public/favicon-32.png")).toBe(
      "2c6d49373f55386a9ae74c9cb778b6ee6d591cdaa64da8a48c126320a87c4129",
    );
  });

  it("keeps the v3 logo marks served under /v3/", () => {
    expect(sha256("public/v3/logo-mark.png")).toBe(
      "14bc878a2ae0e918fd029e1d395851cbdf94a32ddbbaa9da01817226d49e904d",
    );
    expect(sha256("public/v3/logo-mark-dark.png")).toBe(
      "86814927ee96304f7555207e1a978d35493a95c9067237317522a6e906c5b850",
    );
  });

  it("never lets the build emitter target a frozen file", () => {
    const script = readFileSync(new URL("scripts/build-versioned-css.mjs", root), "utf8");
    expect(script).toContain('"brand/global.css"');
    expect(script).not.toMatch(/copyFileSync\([^)]*public\/global\.css/);
  });
});

describe("v3 to v4 compatibility", () => {
  const v3 = readFileSync(new URL("public/v3/global.css", root), "utf8");
  const v4 = readFileSync(new URL("brand/global.css", root), "utf8");
  // Primitive ramps were renamed in v4; everything else is the consumer contract.
  const RENAMED = /^--(cerulean|sky|mint|slate)-\d+$|^--whisper$/;

  const props = (css: string) => new Set(css.match(/--[a-z0-9-]+(?=\s*:)/g) ?? []);
  const classes = (css: string) =>
    new Set(css.replace(/\/\*[\s\S]*?\*\//g, "").match(/\.[a-z][a-z0-9-]*(?=[\s,:{.[])/g) ?? []);

  it("declares every v3 semantic custom property", () => {
    const v4Props = props(v4);
    const missing = [...props(v3)].filter((p) => !RENAMED.test(p) && !v4Props.has(p));
    expect(missing).toEqual([]);
  });

  it("keeps every v3 primitive class", () => {
    const v4Classes = classes(v4);
    const v3Classes = [...classes(v3)];
    expect(v3Classes).toEqual(expect.arrayContaining([".btn", ".card", ".sr-only", ".kbd"]));
    expect(v3Classes.filter((c) => !v4Classes.has(c))).toEqual([]);
  });

  it("adds the v4 font tokens", () => {
    expect(v4).toMatch(/--font-accent:\s*"Lora"/);
    expect(v4).toMatch(/--font-label:\s*"Barlow Condensed"/);
  });
});
