# TASK_SPEC: Emit DTCG-conformant tokens.json from brand.json

    spec_id:   dtcg-tokens
    tier:      2
    est_files: 5

---

## 1. Objective

A build script derives `public/tokens.json` from `public/brand.json` in W3C Design Tokens Community Group format (Format Module 2025.10), so the kit is consumable by Figma variables and Style Dictionary. `brand.json` remains the only hand-authored source of token values.

## 2. Definition of done

The task is complete when, and only when:

- [ ] `npm test` exits 0
- [ ] `npm run check` exits 0
- [ ] `npm run typecheck` exits 0
- [ ] `npm run verify` exits 0
- [ ] `node scripts/build-dtcg-tokens.mjs` exits 0 and writes `public/tokens.json`
- [ ] After `npm run build`, `dist/tokens.json` exists and is valid JSON
- [ ] `public/tokens.json` is gitignored — `git status --porcelain` shows no entry for it after a build
- [ ] `test/dtcg-tokens.test.ts` exists and all ten of its assertions pass
- [ ] The 13 pre-existing tests in `test/tokens-parity.test.ts`, `test/wcag-tokens.test.ts`, and `test/versioned-css.test.ts` still pass

## 3. Target files

| Path (repo-relative) | Action | Purpose |
|---|---|---|
| `scripts/build-dtcg-tokens.mjs` | create | Reads brand.json, writes DTCG-conformant public/tokens.json |
| `test/dtcg-tokens.test.ts` | create | Asserts DTCG conformance across ten facts |
| `package.json` | modify | Add the script to the `build` chain only |
| `.gitignore` | modify | Add `public/tokens.json` |
| `public/llms.txt` | modify | Add one bullet under `## Files` |

**Do not create files outside this table.**

## 4. Required signatures

`scripts/build-dtcg-tokens.mjs` is a side-effecting script with no exports. Internal helpers must have exactly these names and behaviours:

```js
// scripts/build-dtcg-tokens.mjs
function hexToDtcgColor(hex);        // "#007BA7" -> { colorSpace, components, alpha, hex }
function remOrPxToDimension(str);    // "1rem" -> { value: 1, unit: "rem" }
function msToDuration(str);          // "200ms" -> { value: 200, unit: "ms" }
function bezierToArray(str);         // "cubic-bezier(0.2, 0, 0, 1)" -> [0.2, 0, 0, 1]
```

Each must `throw new Error(...)` on unparseable input rather than returning a sentinel or a partial object. The exact implementation is given verbatim in §10. Use it.

## 5. Type & data constraints

DTCG Format Module 2025.10 conformance is the whole point of this task. The non-negotiable rules:

- **`$value` and `$type` are required.** `$type` may be declared once on a group and inherited by its children; that is the pattern used here.
- **Color values are objects, never hex strings**: `{ colorSpace: "srgb", components: [r, g, b], alpha: 1, hex: "#rrggbb" }` where each component is a number in `0..1` (i.e. `parseInt(pair, 16) / 255`), and `hex` is **lowercase**.
- **Dimension values are objects**: `{ value: <number>, unit: "px" | "rem" }`. Never the string `"24px"`.
- **Duration values are objects**: `{ value: <number>, unit: "ms" | "s" }`.
- **cubicBezier values are 4-element number arrays**: `[x1, y1, x2, y2]`.
- **`fontWeight`** takes a plain number; **`number`** (line heights) takes a plain number.
- **Aliases use curly-brace syntax** referencing a full token: `"{cerulean.600}"`. An alias's target must exist.
- **Token and group names may not contain `$`, `{`, `}`, or `.`** Hyphens are legal and are used (`primary-hover`, `min-comfortable`, `in-out`). This is why `brand.json`'s `motion.easing.inOut` is emitted as `ease.in-out`.
- Money / dates / IDs: n/a.
- `public/tokens.json` is generated output — gitignored, never committed, never hand-edited.
- Write the file with `JSON.stringify(tokens, null, 2)` plus a single trailing newline.
- Do **not** bump `brand.json`'s `version` or touch `CHANGELOG.md`. A later task cuts the release.

## 6. Patterns to mirror

- `scripts/build-versioned-css.mjs` — copy its exact shape: leading comment block explaining the script's role, `node:` prefixed imports, repo root resolved via `resolve(dirname(fileURLToPath(import.meta.url)), "..")` and **never** `process.cwd()`, a `throw new Error` guard, and a final one-line `console.log` naming what was written.
- `test/versioned-css.test.ts` — copy its exact shape: `execFileSync("node", [script], { cwd: root })` inside `beforeAll`, `rmSync(out, { force: true })` first, module-scope `const root = new URL("..", import.meta.url)`.
- `package.json` — the existing `"build": "node scripts/build-versioned-css.mjs && tsc -b && vite build"`. Chain the new script alongside the existing one; do not introduce a `prebuild` hook.
- `.gitignore` — match the existing `# generated: ...` comment style already used for `public/v*/`.

## 7. Forbidden

- Do **not** modify: `public/brand.json`, `public/global.css`, `biome.json`, `vitest.config.ts`, `CHANGELOG.md`, `registry.json`, `public/r/**`, `wrangler.jsonc`, anything under `src/`, anything under `dist/`.
- Do **not** modify `scripts/build-versioned-css.mjs` or `test/versioned-css.test.ts`.
- Do **not** add dependencies. Node built-ins are sufficient. **Specifically: do not add `culori`, `colorjs.io`, `chroma-js`, `style-dictionary`, or any color library.** The sRGB conversion required here is `parseInt(pair, 16) / 255` and nothing more. If you believe a dependency is required, stop and say so instead of installing it.
- Do **not** emit OKLCH, HSL, or any color space other than `srgb`. `brand.json` documents that its scales were *generated* in OKLCH then gamut-mapped to sRGB; the stored hex values are already sRGB and must be emitted as such.
- Do **not** invent tokens that have no `brand.json` source. Every emitted token traces to a `brand.json` field.
- Do **not** commit `public/tokens.json`.
- Do **not** weaken, skip, or delete an existing test.

## 8. Test requirements

Create `test/dtcg-tokens.test.ts` with a `beforeAll` that deletes `public/tokens.json`, runs the script, and parses the result, followed by exactly these ten assertions:

1. **Groups present** — top-level keys include `cerulean`, `sky`, `slate`, `mint`, `color`, `space`, `radius`, `font`.
2. **Every leaf has a resolvable `$type`** — either on the token or inherited from an ancestor group.
3. **Colors are DTCG objects** — `cerulean.600` deep-equals `{ colorSpace: "srgb", components: [0, 123/255, 167/255], alpha: 1, hex: "#007ba7" }` with `$type: "color"`.
4. **Dimensions are objects** — `space.4.$value` deep-equals `{ value: 1, unit: "rem" }` and `radius.md.$value` deep-equals `{ value: 10, unit: "px" }`.
5. **Durations and easings** — `duration.base` deep-equals `{ $type: "duration", $value: { value: 200, unit: "ms" } }`; `ease.standard.$type === "cubicBezier"` and its `$value` deep-equals `[0.2, 0, 0, 1]`.
6. **Semantic aliasing** — `color.primary.$value === "{cerulean.600}"`.
7. **Legal names** — no path segment of any leaf matches `/[${}.]/`.
8. **Aliases resolve** — every string `$value` matching `/^\{(.+)\}$/` resolves to an existing token with a `$value`.
9. **WCAG tokens emitted** — `target.min.$value` deep-equals `{ value: 24, unit: "px" }`.
10. *(covered by the walker used in 2, 7, and 8)* — the `leaves()` helper must treat any object containing `$value` as a leaf and must skip keys beginning with `$`.

The exact test file is given verbatim in §10. Use it. Write it first, run it to confirm it fails (non-zero exit from `execFileSync` — the script does not exist), then implement.

## 9. Commands — run these verbatim

```bash
# test — this exact string is what the circuit breaker executes
npm run verify

# narrower loop while iterating
npx vitest run test/dtcg-tokens.test.ts

# eyeball the output
node scripts/build-dtcg-tokens.mjs && node -e "const t=require('./public/tokens.json');console.log(Object.keys(t));console.log(JSON.stringify(t.cerulean['600'],null,2))"

# confirm the generated file is ignored
npm run build && git status --porcelain

# lint
npm run check

# typecheck
npm run typecheck
```

## 10. Context

**`brand.json` fields this script reads.** All already exist on the current branch:

- `color.primary` (name `cerulean`), `color.secondary` (`sky`), `color.neutral` (`slate`), `color.success` (`mint`) — each has `.name` and `.scale` (11 steps, keys `50`–`950`, values `#RRGGBB`).
- `color.backgroundBase.hex` — `#F5F5F5`.
- `spacing.scale` — keys `1`–`24`, values in `rem`.
- `radius` — `sm`/`md`/`lg`/`xl` in `px`, plus `full: "9999px"` and `default: "md"`.
- `typography.scale` — `xs`–`5xl` in `rem`.
- `typography.fonts.{primary,secondary,mono}` — each has `.family` and `.role`.
- `typography.weight` — `light`–`extrabold`, numeric.
- `typography.lineHeight` — `tight`/`normal`/`relaxed`, numeric.
- `motion.duration` — `fast`/`base`/`slow` in `ms`.
- `motion.easing` — `standard`/`out`/`inOut`, each a `cubic-bezier(...)` string.
- `a11y.targetMin` (`"24px"`) and `a11y.targetMinComfortable` (`"44px"`).

**Two `brand.json` shape gotchas that will break a naive loop:**

1. `radius` contains `"default": "md"` — a name reference, not a length. `remOrPxToDimension("md")` would throw. Skip the `default` key entirely.
2. `radius.full` is `"9999px"`, a sentinel meaning "pill". It parses fine as a dimension, but the reference implementation below skips it in the loop and re-adds it explicitly so the intent is visible in the code. Follow that.

**`scripts/build-dtcg-tokens.mjs` — use verbatim:**

```js
// Derives a DTCG-conformant token file from brand.json.
// Spec: Design Tokens Format Module 2025.10.
//   - $value + $type required ($type may be inherited from a group)
//   - color  -> { colorSpace, components: [r,g,b] in 0..1, alpha, hex }
//   - dimension -> { value: number, unit: "px" | "rem" }
//   - duration  -> { value: number, unit: "ms" | "s" }
//   - cubicBezier -> [x1, y1, x2, y2]
//   - aliases use {group.token}; names may not contain $ { } .
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = JSON.parse(readFileSync(resolve(root, "public/brand.json"), "utf8"));

function hexToDtcgColor(hex) {
  const h = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`unsupported hex: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
  return { colorSpace: "srgb", components: [r, g, b], alpha: 1, hex: `#${h.toLowerCase()}` };
}

function remOrPxToDimension(str) {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(String(str).trim());
  if (!m) throw new Error(`unsupported dimension: ${str}`);
  return { value: Number.parseFloat(m[1]), unit: m[2] };
}

function msToDuration(str) {
  const m = /^([\d.]+)(ms|s)$/.exec(String(str).trim());
  if (!m) throw new Error(`unsupported duration: ${str}`);
  return { value: Number.parseFloat(m[1]), unit: m[2] };
}

function bezierToArray(str) {
  const m = /cubic-bezier\(([^)]+)\)/.exec(str);
  if (!m) throw new Error(`unsupported easing: ${str}`);
  const nums = m[1].split(",").map((n) => Number.parseFloat(n.trim()));
  if (nums.length !== 4 || nums.some(Number.isNaN)) throw new Error(`bad bezier: ${str}`);
  return nums;
}

const tokens = {};

// --- Primitive color ramps: cerulean, sky, slate, mint ---
for (const key of ["primary", "secondary", "neutral", "success"]) {
  const group = brand.color[key];
  tokens[group.name] = { $type: "color" };
  for (const [step, hex] of Object.entries(group.scale)) {
    tokens[group.name][step] = { $value: hexToDtcgColor(hex) };
  }
}
tokens.whisper = {
  $type: "color",
  $root: { $value: hexToDtcgColor(brand.color.backgroundBase.hex) },
};

// --- Semantic colors, aliased to primitives ---
tokens.color = {
  $type: "color",
  primary: { $value: "{cerulean.600}", $description: brand.color.primary.role },
  "primary-hover": { $value: "{cerulean.700}" },
  accent: { $value: "{sky.600}" },
  "accent-hover": { $value: "{sky.700}" },
  text: { $value: "{slate.900}" },
  "text-muted": { $value: "{slate.700}" },
  border: { $value: "{slate.200}" },
  "border-strong": { $value: "{slate.300}" },
  success: { $value: "{mint.600}" },
  info: { $value: "{sky.600}" },
};

// --- Spacing ---
tokens.space = { $type: "dimension" };
for (const [step, value] of Object.entries(brand.spacing.scale)) {
  tokens.space[step] = { $value: remOrPxToDimension(value) };
}

// --- Radius (skip `default`, an alias-by-name, and `full`, a sentinel) ---
tokens.radius = { $type: "dimension" };
for (const [name, value] of Object.entries(brand.radius)) {
  if (name === "default" || name === "full") continue;
  tokens.radius[name] = { $value: remOrPxToDimension(value) };
}
tokens.radius.full = { $value: { value: 9999, unit: "px" } };

// --- Type scale ---
tokens.fontSize = { $type: "dimension" };
for (const [name, value] of Object.entries(brand.typography.scale)) {
  tokens.fontSize[name] = { $value: remOrPxToDimension(value) };
}

// --- Font families ---
tokens.font = { $type: "fontFamily" };
for (const [role, def] of Object.entries(brand.typography.fonts)) {
  tokens.font[role] = { $value: def.family, $description: def.role };
}

// --- Font weights ---
tokens.fontWeight = { $type: "fontWeight" };
for (const [name, value] of Object.entries(brand.typography.weight)) {
  tokens.fontWeight[name] = { $value: value };
}

// --- Line heights (unitless numbers) ---
tokens.lineHeight = { $type: "number" };
for (const [name, value] of Object.entries(brand.typography.lineHeight)) {
  tokens.lineHeight[name] = { $value: value };
}

// --- Motion ---
tokens.duration = { $type: "duration" };
for (const [name, value] of Object.entries(brand.motion.duration)) {
  tokens.duration[name] = { $value: msToDuration(value) };
}
tokens.ease = { $type: "cubicBezier" };
for (const [name, value] of Object.entries(brand.motion.easing)) {
  // brand.json uses inOut; DTCG names may not contain "." but hyphens are fine.
  tokens.ease[name === "inOut" ? "in-out" : name] = { $value: bezierToArray(value) };
}

// --- WCAG 2.2 hit areas ---
tokens.target = {
  $type: "dimension",
  min: {
    $value: remOrPxToDimension(brand.a11y.targetMin),
    $description: "WCAG 2.2 SC 2.5.8 floor for dense UI.",
  },
  "min-comfortable": {
    $value: remOrPxToDimension(brand.a11y.targetMinComfortable),
    $description: "Default hit area for standalone controls.",
  },
};

writeFileSync(resolve(root, "public/tokens.json"), `${JSON.stringify(tokens, null, 2)}\n`);
console.log(`wrote public/tokens.json (${Object.keys(tokens).length} groups)`);
```

**`test/dtcg-tokens.test.ts` — use verbatim:**

```ts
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
    for (const group of ["cerulean", "sky", "slate", "mint", "color", "space", "radius", "font"]) {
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
    const c600 = (tokens as any).cerulean["600"];
    expect(c600.$value).toEqual({
      colorSpace: "srgb",
      components: [0, 123 / 255, 167 / 255],
      alpha: 1,
      hex: "#007ba7",
    });
  });

  it("encodes dimensions as {value, unit} objects", () => {
    expect((tokens as any).space["4"].$value).toEqual({ value: 1, unit: "rem" });
    expect((tokens as any).radius.md.$value).toEqual({ value: 10, unit: "px" });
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
    expect((tokens as any).color.primary.$value).toBe("{cerulean.600}");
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
```

**Note on assertion 5.** `duration.base` is asserted with `toEqual({ $value: ... })` and its `$type` is checked separately via `findGroupType`, because `$type` lives on the `duration` *group*, not on the token. Asserting `toEqual({ $type: "duration", $value: ... })` on the token itself would fail. This is the group-inheritance pattern the DTCG spec allows and this emitter uses throughout.

**The exact `build` script value after your change:**

```json
    "build": "node scripts/build-versioned-css.mjs && node scripts/build-dtcg-tokens.mjs && tsc -b && vite build",
```

**The exact `.gitignore` addition:**

```
# generated: DTCG token export (scripts/build-dtcg-tokens.mjs)
public/tokens.json
```

**The exact `public/llms.txt` addition.** Insert as a new bullet under `## Files`, directly **after** the `- [brand.json](...)` bullet and **before** the `- [global.css](...)` bullet:

```
- [tokens.json](https://brand.wintongee.com/tokens.json): The same tokens in W3C Design Tokens Community Group format (Format Module 2025.10) — colors, dimensions, durations, easings, font families and weights, with semantic colors aliased to primitives. Generated from brand.json, never hand-edited. Use this for Figma variables, Style Dictionary, or any DTCG-aware tool; use brand.json for reading and reasoning.
```

Change nothing else in `llms.txt`. A later task edits other sections of the same file; keep your diff to this one inserted line.
