import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const brand = JSON.parse(readFileSync(new URL("../public/brand.json", import.meta.url), "utf8"));
const css = readFileSync(new URL("../public/global.css", import.meta.url), "utf8");

describe("WCAG 2.2 token coverage", () => {
  it("declares the target-size floor (--target-min: 24px)", () => {
    expect(css).toMatch(/--target-min:\s*24px\s*;/);
    expect(brand.a11y.targetMin).toBe("24px");
  });

  it("declares the comfortable target size (--target-min-comfortable: 44px)", () => {
    expect(css).toMatch(/--target-min-comfortable:\s*44px\s*;/);
    expect(parseInt(brand.a11y.targetMinComfortable, 10)).toBeGreaterThanOrEqual(
      parseInt(brand.a11y.targetMin, 10),
    );
  });

  it("declares a scroll offset token", () => {
    expect(css).toMatch(/--scroll-offset:/);
    expect(brand.a11y.scrollOffset).toBeTruthy();
  });

  it("applies the scroll offset as scroll-margin-block-start on :target and :focus-visible", () => {
    expect(css).toMatch(/scroll-margin-block-start:\s*var\(--scroll-offset\)/);
  });

  it("gives .btn a minimum height meeting the comfortable target size", () => {
    expect(css).toMatch(/min-height:\s*var\(--target-min-comfortable\)/);
  });

  it("lists the required WCAG criteria in brand.json", () => {
    expect(brand.a11y.criteria).toContain("2.5.8 Target Size (Minimum)");
    expect(brand.a11y.criteria).toContain("2.4.11 Focus Not Obscured (Minimum)");
  });
});
