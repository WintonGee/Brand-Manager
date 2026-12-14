import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const brand = JSON.parse(readFileSync(new URL("public/brand.json", root), "utf8"));
const major = brand.version.split(".")[0];
const TOKENS_URL = "https://brand.wintongee.com/r/brand-tokens.json";

const read = (p: string) => JSON.parse(readFileSync(new URL(p, root), "utf8"));

let registry: {
  $schema: string;
  homepage: string;
  items: { name: string; type: string }[];
};
let index: { items: { name: string; url: string }[] };

/** Every generated item, keyed by name. */
const items = new Map<string, Record<string, unknown>>();

beforeAll(() => {
  // public/r/** and registry.json are generated; regenerate before asserting so
  // the test can never pass against a stale artifact.
  execFileSync("node", ["scripts/build-registry.mjs"], { cwd: root });
  registry = read("registry.json");
  index = read("public/r/index.json");
  for (const entry of registry.items) {
    items.set(entry.name, read(`public/r/${entry.name}.json`));
  }
});

describe("shadcn registry", () => {
  it("declares a schema and a homepage", () => {
    expect(registry.$schema).toContain("shadcn");
    expect(registry.homepage).toBe("https://brand.wintongee.com");
  });

  it("always includes the brand-tokens theme item", () => {
    expect(registry.items.map((i) => i.name)).toContain("brand-tokens");
    expect(items.get("brand-tokens")?.type).toBe("registry:theme");
  });

  it("serves a discovery index covering every item", () => {
    expect(index.items.map((i) => i.name).sort()).toEqual(registry.items.map((i) => i.name).sort());
    for (const entry of index.items) {
      expect(entry.url).toBe(`https://brand.wintongee.com/r/${entry.name}.json`);
    }
  });

  it("derives brand-tokens cssVars from brand.json rather than hand-copied values", () => {
    const cssVars = items.get("brand-tokens")?.cssVars as {
      theme: Record<string, string>;
      light: Record<string, string>;
      dark: Record<string, string>;
    };
    expect(cssVars.light["brand-primary"]).toBe(brand.color.primary.scale["700"].toLowerCase());
    expect(cssVars.dark["brand-primary"]).toBe(brand.color.secondary.scale["400"].toLowerCase());
    expect(cssVars.light["brand-text"]).toBe(brand.color.neutral.scale["950"].toLowerCase());
    expect(cssVars.light["brand-bg"]).toBe(brand.color.backgroundBase.hex.toLowerCase());
    expect(cssVars.light["brand-band"]).toBe(brand.color.band.hex.toLowerCase());
    expect(cssVars.dark["brand-border"]).toBe(brand.color.neutral.scale["800"].toLowerCase());
    expect(cssVars.theme["target-min"]).toBe(brand.a11y.targetMin);
    expect(cssVars.theme["target-min-comfortable"]).toBe(brand.a11y.targetMinComfortable);
    expect(cssVars.theme.radius).toBe(brand.radius[brand.radius.default]);
  });

  it("gives every item a schema, title, and description", () => {
    for (const [name, item] of items) {
      expect(item.$schema, name).toContain("registry-item");
      expect(item.title, name).toBeTruthy();
      expect(item.description, name).toBeTruthy();
    }
  });

  it("makes every block depend on brand-tokens", () => {
    for (const [name, item] of items) {
      if (item.type !== "registry:block") continue;
      expect(item.registryDependencies as string[], name).toContain(TOKENS_URL);
    }
  });

  it("gives every block at least one file with content and a target", () => {
    for (const [name, item] of items) {
      if (item.type !== "registry:block") continue;
      const files = item.files as { target: string; content: string }[] | undefined;
      expect(files?.length, `${name} has no files`).toBeGreaterThan(0);
      for (const file of files ?? []) {
        expect(file.target, name).toBeTruthy();
        expect(file.content?.length, `${name}/${file.target} is empty`).toBeGreaterThan(0);
      }
    }
  });

  it("never ships a hex literal or an unpinned stylesheet URL in a block", () => {
    for (const [name, item] of items) {
      const files = (item.files ?? []) as { target: string; content: string }[];
      for (const file of files) {
        expect(file.content, `${name}/${file.target}`).not.toMatch(/#[0-9a-fA-F]{6}\b/);
        expect(file.content, `${name}/${file.target}`).not.toContain(
          "brand.wintongee.com/global.css",
        );
      }
    }
  });

  it("points consumers at the pinned major", () => {
    const tokens = JSON.stringify(items.get("brand-tokens"));
    expect(tokens).toContain(`/v${major}/global.css`);
    expect(tokens).not.toMatch(/wintongee\.com\/global\.css/);
  });

  it("declares no npm dependency for the token-only item", () => {
    expect(items.get("brand-tokens")?.dependencies ?? []).toEqual([]);
  });
});

describe("block accessibility invariants", () => {
  const source = (name: string, target: string): string => {
    const item = items.get(name) as { files?: { target: string; content: string }[] };
    const file = item.files?.find((f) => f.target.endsWith(target));
    if (!file) throw new Error(`${name} has no file ending ${target}`);
    return file.content;
  };

  it("dashboard-shell overrides --scroll-offset so focus is never hidden (SC 2.4.11)", () => {
    const body = source("dashboard-shell", "DashboardShell.tsx");
    expect(body).toContain("--scroll-offset");
    expect(body).toContain("sticky");
  });

  it("dashboard-shell uses a real button for the nav toggle, with aria wiring", () => {
    const body = source("dashboard-shell", "DashboardShell.tsx");
    expect(body).toContain('type="button"');
    expect(body).toContain("aria-expanded");
    expect(body).toContain("aria-controls");
    expect(body).toMatch(/aria-label="Sections"/);
  });

  it("data-table keeps hit areas at the SC 2.5.8 floor in every density", () => {
    const body = source("data-table", "DataTable.tsx");
    expect(body).toContain("min-h-(--target-min)");
    // Sorting must be a button, so it is keyboard reachable and needs no drag.
    expect(body).toContain('type="button"');
    expect(body).toContain("aria-sort");
    expect(body).toContain("<caption");
    expect(body).toContain('scope="col"');
  });

  it("data-table scrolls inside its own container, never the page body", () => {
    expect(source("data-table", "DataTable.tsx")).toContain("overflow-x-auto");
  });

  it("landing-hero renders exactly one h1 and one primary action", () => {
    const body = source("landing-hero", "LandingHero.tsx");
    expect(body.match(/<h1/g) ?? []).toHaveLength(1);
    expect(body.match(/btn-primary/g) ?? []).toHaveLength(1);
    expect(body).toContain("min-h-(--target-min-comfortable)");
  });

  it("stat-row refuses more than nine metrics", () => {
    const body = source("stat-row", "StatRow.tsx");
    expect(body).toContain("MAX_STATS = 9");
    expect(body).toMatch(/throw new Error/);
  });
});
