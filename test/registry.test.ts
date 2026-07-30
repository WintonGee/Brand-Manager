import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const registry = JSON.parse(readFileSync(new URL("registry.json", root), "utf8"));
const brand = JSON.parse(readFileSync(new URL("public/brand.json", root), "utf8"));
const item = JSON.parse(readFileSync(new URL("public/r/brand-tokens.json", root), "utf8"));

describe("shadcn registry", () => {
  it("declares a schema and a homepage", () => {
    expect(registry.$schema).toContain("shadcn");
    expect(registry.homepage).toBe("https://brand.wintongee.com");
  });

  it("lists brand-tokens", () => {
    expect(registry.items.map((i: { name: string }) => i.name)).toContain("brand-tokens");
  });

  it("types brand-tokens as a theme", () => {
    expect(item.name).toBe("brand-tokens");
    expect(item.type).toBe("registry:theme");
  });

  it("carries the brand primary in cssVars for both schemes", () => {
    expect(item.cssVars.light["brand-primary"].toLowerCase()).toBe(
      brand.color.primary.scale["600"].toLowerCase(),
    );
    expect(item.cssVars.dark["brand-primary"].toLowerCase()).toBe(
      brand.color.primary.scale["500"].toLowerCase(),
    );
  });

  it("carries the WCAG target-size token in the theme scope", () => {
    expect(item.cssVars.theme["target-min"]).toBe(brand.a11y.targetMin);
  });

  it("points consumers at the pinned major, not the floating URL", () => {
    const major = brand.version.split(".")[0];
    expect(JSON.stringify(item)).toContain(`/v${major}/global.css`);
    expect(JSON.stringify(item)).not.toMatch(/wintongee\.com\/global\.css/);
  });

  it("declares no external npm dependency for a token-only item", () => {
    expect(item.dependencies ?? []).toEqual([]);
  });
});
