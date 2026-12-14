import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const brand = JSON.parse(readFileSync(new URL("../public/brand.json", import.meta.url), "utf8"));
// The v4 source. public/global.css is frozen v3; see frozen-css.test.ts.
const css = readFileSync(new URL("../brand/global.css", import.meta.url), "utf8");

/** Every hex literal declared in a brand.json color scale. */
function scaleHexes(): { name: string; step: string; hex: string }[] {
  const out: { name: string; step: string; hex: string }[] = [];
  for (const key of ["primary", "secondary", "neutral", "highlight"] as const) {
    const group = brand.color[key];
    for (const [step, hex] of Object.entries(group.scale as Record<string, string>)) {
      out.push({ name: group.name, step, hex: hex.toUpperCase() });
    }
  }
  return out;
}

describe("brand.json / global.css parity", () => {
  it("declares all four color scales", () => {
    expect(scaleHexes()).toHaveLength(44);
  });

  it("declares every scale step as a CSS custom property with the same hex", () => {
    const missing: string[] = [];
    for (const { name, step, hex } of scaleHexes()) {
      const re = new RegExp(`--${name}-${step}:\\s*${hex}\\s*;`, "i");
      if (!re.test(css)) missing.push(`--${name}-${step}: ${hex}`);
    }
    expect(missing).toEqual([]);
  });

  it("declares the backgroundBase and band anchors as the ramp steps they name", () => {
    for (const { name, hex } of [brand.color.backgroundBase, brand.color.band]) {
      expect(css).toMatch(new RegExp(`--${name}:\\s*${hex}\\s*;`, "i"));
    }
  });

  it("keeps the version in brand.json and the global.css banner in sync", () => {
    expect(css).toContain(`Version ${brand.version}`);
  });
});

describe("stack claims", () => {
  it("names all four bases", () => {
    expect(Object.keys(brand.stack.bases).sort()).toEqual(["app", "next", "static", "worker"]);
  });

  it("gives every base a verify command", () => {
    for (const [name, base] of Object.entries<{ verify?: string }>(brand.stack.bases)) {
      expect(base.verify, `${name} has no verify command`).toBeTruthy();
    }
  });

  it("does not claim this repo as the reference implementation", () => {
    expect(JSON.stringify(brand.stack)).not.toContain("Brand-Manager");
  });
});
