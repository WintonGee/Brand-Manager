import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const out = new URL("public/tokens.json", root);
let tokens: Record<string, unknown>;

/** Walk every leaf that has a $value. */
function leaves(node: unknown, path: string[] = []): { path: string[]; token: any }[] {
  if (node === null || typeof node !== "object") return [];
  const obj = node as Record<string, unknown>;
  if ("$value" in obj) return [{ path, token: obj }];
  return Object.entries(obj)
    .filter(([k]) => !k.startsWith("$"))
    .flatMap(([k, v]) => leaves(v, [...path, k]));
}

function findGroupType(rootNode: any, path: string[]): string | undefined {
  let node = rootNode;
  let type: string | undefined;
  for (const key of path) {
    node = node?.[key];
    if (node?.$type) type = node.$type;
  }
  return type;
}

describe("DTCG token emitter", () => {
  beforeAll(() => {
    rmSync(out, { force: true });
    execFileSync("node", ["scripts/build-dtcg-tokens.mjs"], { cwd: root });
    tokens = JSON.parse(readFileSync(out, "utf8"));
  });

  it("emits at least one token per required group", () => {
    for (const group of ["pine", "leaf", "oat", "brass", "color", "space", "radius", "font"]) {
      expect(Object.keys(tokens)).toContain(group);
    }
  });

  it("gives every leaf a resolvable $type", () => {
    for (const { path, token } of leaves(tokens)) {
      const inherited = token.$type ?? findGroupType(tokens, path);
      expect(inherited, `no $type for ${path.join(".")}`).toBeTruthy();
    }
  });

  it("encodes colors as DTCG color objects, not hex strings", () => {
    const p700 = (tokens as any).pine["700"];
    expect(p700.$value).toEqual({
      colorSpace: "srgb",
      components: [11 / 255, 92 / 255, 64 / 255],
      alpha: 1,
      hex: "#0b5c40",
    });
  });

  it("encodes dimensions as {value, unit} objects", () => {
    expect((tokens as any).space["4"].$value).toEqual({ value: 1, unit: "rem" });
    expect((tokens as any).radius.md.$value).toEqual({ value: 8, unit: "px" });
  });

  it("encodes durations and easings with the right types", () => {
    expect((tokens as any).duration.base).toEqual({
      $value: { value: 200, unit: "ms" },
    });
    expect((tokens as any).ease.standard.$value).toEqual([0.2, 0, 0, 1]);
    expect(findGroupType(tokens, ["duration", "base"])).toBe("duration");
    expect(findGroupType(tokens, ["ease", "standard"])).toBe("cubicBezier");
  });

  it("aliases semantic colors to primitives with curly-brace references", () => {
    const { color } = tokens as Record<string, Record<string, { $value: unknown }>>;
    expect(color.primary.$value).toBe("{pine.700}");
    expect(color.text.$value).toBe("{oat.950}");
  });

  it("uses only legal name characters", () => {
    for (const { path } of leaves(tokens)) {
      for (const segment of path) {
        expect(segment).not.toMatch(/[${}.]/);
      }
    }
  });

  it("resolves every alias to an existing token", () => {
    for (const { path, token } of leaves(tokens)) {
      if (typeof token.$value !== "string") continue;
      const m = /^\{(.+)\}$/.exec(token.$value);
      if (!m) continue;
      const target = m[1].split(".").reduce<any>((n, k) => n?.[k], tokens);
      expect(target?.$value, `${path.join(".")} -> ${token.$value} unresolved`).toBeDefined();
    }
  });

  it("emits the WCAG target-size tokens as dimensions", () => {
    expect((tokens as any).target.min.$value).toEqual({ value: 24, unit: "px" });
  });
});
