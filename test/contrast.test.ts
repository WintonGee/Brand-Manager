import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { resolveHex } from "../scripts/theme-aliases.mjs";

const brand = JSON.parse(readFileSync(new URL("../public/brand.json", import.meta.url), "utf8"));
const css = readFileSync(new URL("../brand/global.css", import.meta.url), "utf8");

type Scheme = "light" | "dark";
const aliases = (scheme: Scheme): Record<string, string> => brand.color.themeAliases[scheme];
const hex = (scheme: Scheme, key: string): string => resolveHex(brand, aliases(scheme)[key]);

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** "textMuted" -> "--color-text-muted" */
const cssVar = (key: string) => `--color-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** The light or dark operand of a token's declaration, as a ramp alias or hex. */
function declared(key: string, scheme: Scheme): string {
  const m = new RegExp(`${cssVar(key)}:\\s*([^;]+);`).exec(css);
  if (!m) throw new Error(`${cssVar(key)} is not declared`);
  const ld = /^light-dark\((.+),\s*(.+)\)$/.exec(m[1].trim());
  const operand = ld ? ld[scheme === "light" ? 1 : 2] : m[1];
  const v = /^var\(--([a-z]+-\d+)\)$/.exec(operand.trim());
  return v ? v[1] : operand.trim().toUpperCase();
}

const TEXT_PAIRS: [fg: string, bg: string][] = [
  ["text", "bg"],
  ["text", "surface"],
  ["textMuted", "bg"],
  ["textMuted", "surface"],
  ["primary", "bg"],
  ["primary", "surface"],
  ["primaryHover", "bg"],
  ["accent", "bg"],
  ["accent", "surface"],
  ["primaryText", "primary"],
  ["primaryText", "primaryHover"],
  ["bandText", "band"],
];

describe.each(["light", "dark"] as const)("%s theme", (scheme) => {
  it("ships the themeAliases brand.json documents", () => {
    const keys = TEXT_PAIRS.flat().filter((k, i, all) => all.indexOf(k) === i);
    for (const key of keys) {
      const expected = aliases(scheme)[key];
      expect(declared(key, scheme), `${cssVar(key)} (${scheme})`).toBe(
        expected.startsWith("#") ? expected.toUpperCase() : expected,
      );
    }
  });

  it.each(TEXT_PAIRS)("%s on %s meets WCAG AA (4.5:1)", (fg, bg) => {
    expect(contrast(hex(scheme, fg), hex(scheme, bg))).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps semantic text-on-tint pairs at AA", () => {
    for (const name of ["success", "warning", "error", "info"]) {
      const pair = brand.color.semantic[name][scheme];
      expect(contrast(pair["700"], pair["100"]), `${name} ${scheme}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("theme-invariant fills", () => {
  it("gives every semantic 600 fill AA contrast with white text", () => {
    for (const name of ["success", "warning", "error", "info"]) {
      expect(contrast(brand.color.semantic[name]["600"], "#FFFFFF"), name).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it("pins the requested anchors", () => {
    const { primary, secondary, neutral, highlight } = brand.color;
    expect(primary.scale["700"]).toBe("#0B5C40");
    expect(primary.scale["900"]).toBe("#183A2F");
    expect(secondary.scale["600"]).toBe("#12805A");
    expect(secondary.scale["100"]).toBe("#D6ECE1");
    expect(highlight.scale["400"]).toBe("#C2A05C");
    expect(neutral.scale["100"]).toBe("#F3F1EC");
    expect(neutral.scale["200"]).toBe("#EAE6DF");
    expect(neutral.scale["950"]).toBe("#0E1512");
  });
});

describe("focus ring on the band", () => {
  const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

  it("needs re-pointing there, because the light primary is under 3:1 on the band", () => {
    expect(contrast(hex("light", "primary"), hex("light", "band"))).toBeLessThan(3);
    expect(contrast(hex("light", "bandText"), hex("light", "band"))).toBeGreaterThanOrEqual(3);
  });

  it("re-points it on every band surface of the showcase site", () => {
    for (const file of ["src/components/brand/Hero.css", "src/components/brand/Footer.css"]) {
      expect(read(file), file).toContain("--focus-ring-color: var(--color-band-text);");
    }
  });
});
