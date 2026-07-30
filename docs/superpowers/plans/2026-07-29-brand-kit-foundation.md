# Brand Kit Foundation Implementation Plan

> **For agentic workers:** Each task below is one dispatch unit. Implement task-by-task via `tier2 docs/specs/<slug>.spec.md`, or in the main thread for units too small to dispatch. Every unit passes `npm run verify` before merge. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `Brand-Manager` from a brand-kit *website* into the publishing substrate for the wintongee starter-kit program: a repo with a real quality gate, WCAG 2.2-complete tokens, versioned CSS, a DTCG-conformant token file, and a self-hosted shadcn registry.

**Architecture:** `public/brand.json` stays the single hand-authored source of truth. A build script derives `public/tokens.json` (DTCG 2025.10) from it, so no hex value is ever authored twice. `public/global.css` is copied to `public/v3/global.css` at build time so consumers can pin a major. `public/r/*.json` are shadcn registry items served as static assets from the existing Workers deployment — no new infrastructure. A parity test asserts `brand.json` and `global.css` never drift.

**Tech Stack:** Vite 5, React 18, TypeScript 5.6, Biome 2.5.3, Vitest 3, Cloudflare Workers static assets (wrangler).

## Global Constraints

- Node scripts live in `scripts/`, are `.mjs`, and are runnable with bare `node` — no ts-node, no tsx, no new runtime dependency.
- `public/brand.json` is the only place a color hex, spacing value, or font stack is hand-authored. Every other artifact derives from it.
- Do not change any existing token *value*. This plan adds tokens and adds artifacts; it does not restyle the kit. `brand.json` v3.0.0's existing scales must resolve byte-identical.
- DTCG output must conform to **Design Tokens Format Module 2025.10**: `$value` + `$type` required; color values are objects `{colorSpace, components, alpha, hex}`; dimension values are objects `{value, unit}`; references use `{group.token}` curly-brace syntax; token/group names must not contain `$`, `{`, `}`, or `.`.
- Biome config is copied from `/Users/wintongee/Projects/Money-Manager/biome.json` and adapted; do not invent a different formatter style. Formatter: 2-space indent, width 100, LF, double quotes, always semicolons, trailing commas all, always arrow parens.
- Every Vitest config must exclude `**/.claude/**`. Agent worktrees under `.claude/worktrees/*` hold full repo copies; without this the suite triples and picks up mid-edit files.
- Do not add a CI workflow, a Dependabot config, or a release-automation tool. Out of scope.
- Do not upgrade React, Vite, or TypeScript in this plan. The version modernization is Plan 2's problem, and mixing it in here would make every diff unreviewable.
- Bump `brand.json` `version` and `CHANGELOG.md` only in Task 6, once, covering all changes.

**Preconditions before any dispatch:** `tier2` refuses `main` and refuses a dirty tree. Run `git checkout -b temp/agent-brand-foundation` first. Task 1 must land before any other task is dispatched — until it exists, `npm run verify` does not, and no spec has a runnable test command.

---

### Task 1: Establish the verify gate

Brand-Manager has no test runner and no linter — it is the only wrangler project in `~/Projects` without them. Nothing else in this plan is dispatchable until `npm run verify` exists, because `tier2` executes a test command verbatim and a missing command reads as a failing implementation.

**Files:**
- Create: `biome.json`
- Create: `vitest.config.ts`
- Create: `test/tokens-parity.test.ts`
- Modify: `package.json` (scripts + devDependencies)
- Modify: `.gitignore`

**Interfaces:**
- Consumes: nothing.
- Produces: `npm run verify` — the exact test command every subsequent task's spec must name. Also `npm test`, `npm run typecheck`, `npm run check`, `npm run lint`, `npm run format`.

- [ ] **Step 1: Install the toolchain**

```bash
npm install -D --save-exact @biomejs/biome@2.5.3
npm install -D vitest@^3.2.4
```

- [ ] **Step 2: Create `biome.json`**

Adapted from Money-Manager. Note `includes` covers `src`, `test`, and `scripts` — this repo keeps build scripts in `scripts/*.mjs`, which Money-Manager does not lint.

```json
{
  "$schema": "https://biomejs.dev/schemas/2.5.3/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "includes": [
      "src/**/*.ts",
      "src/**/*.tsx",
      "test/**/*.ts",
      "scripts/**/*.mjs",
      "*.ts",
      "*.tsx",
      "!dist/**",
      "!public/**"
    ]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100,
    "lineEnding": "lf"
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "semicolons": "always",
      "trailingCommas": "all",
      "arrowParentheses": "always"
    }
  },
  "linter": {
    "enabled": true,
    "rules": {
      "preset": "recommended",
      "a11y": {
        "noStaticElementInteractions": "warn",
        "useKeyWithClickEvents": "warn"
      }
    }
  },
  "assist": {
    "enabled": true,
    "actions": {
      "source": {
        "organizeImports": "off"
      }
    }
  }
}
```

- [ ] **Step 3: Create `vitest.config.ts`**

No Workers pool needed — this repo has no Worker entry and no D1. Tests are plain Node.

```ts
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    // Never discover tests inside agent worktrees (`.claude/worktrees/*` hold
    // full repo copies); they'd multiply the suite and risk mid-edit flakes.
    exclude: [...configDefaults.exclude, "**/.claude/**"],
  },
});
```

- [ ] **Step 4: Write the failing parity test**

This is the test that justifies the harness: it catches `brand.json` and `global.css` drifting apart, which is the single most likely defect in a repo whose whole job is publishing tokens.

`test/tokens-parity.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const brand = JSON.parse(readFileSync(new URL("../public/brand.json", import.meta.url), "utf8"));
const css = readFileSync(new URL("../public/global.css", import.meta.url), "utf8");

/** Every hex literal declared in a brand.json color scale. */
function scaleHexes(): { name: string; step: string; hex: string }[] {
  const out: { name: string; step: string; hex: string }[] = [];
  for (const key of ["primary", "secondary", "neutral", "success"] as const) {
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

  it("declares the backgroundBase anchor", () => {
    const hex = brand.color.backgroundBase.hex.toUpperCase();
    expect(css.toUpperCase()).toContain(hex);
  });

  it("keeps the version in brand.json and the global.css banner in sync", () => {
    expect(css).toContain(`Version ${brand.version}`);
  });
});
```

- [ ] **Step 5: Run the test to verify it fails**

```bash
npx vitest run
```

Expected: FAIL — `vitest` is configured but `npm run test` is not yet wired, and more importantly this run tells you whether the four assertions actually pass against today's files. If the parity assertions fail, **that is a real pre-existing drift bug** — fix `global.css` or `brand.json` to agree before continuing, and note which in the commit message. Do not weaken the test to make it pass.

- [ ] **Step 6: Add the scripts to `package.json`**

Replace the `"scripts"` block with:

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --noEmit",
    "lint": "biome lint .",
    "format": "biome format --write .",
    "check": "biome check .",
    "check:fix": "biome check --write .",
    "test": "vitest run",
    "test:watch": "vitest",
    "verify": "npm run typecheck && npm run check && npm test && npm run build",
    "deploy": "npm run verify && wrangler deploy",
    "deploy:dry-run": "npm run build && wrangler deploy --dry-run"
  },
```

- [ ] **Step 7: Ignore the Biome/Vitest caches**

Append to `.gitignore`:

```
# tool caches
.vitest/
```

- [ ] **Step 8: Format the existing source, then run the full gate**

```bash
npm run check:fix
npm run verify
```

Expected: `verify` exits 0. `check:fix` will reformat existing `src/**` files to the Biome style — that reformat is expected and belongs in this commit. If `biome lint` reports genuine a11y or correctness findings in existing components, fix them; do not add per-file suppressions.

- [ ] **Step 9: Commit**

```bash
git add biome.json vitest.config.ts test/ package.json package-lock.json .gitignore src/
git commit -m "build: add biome, vitest, and the verify gate

Brand-Manager was the only wrangler project in ~/Projects without a test
runner or linter, which made it undispatchable to tier2. Adds the house
verify chain (typecheck && check && test && build) and a brand.json/global.css
parity test to catch token drift."
```

---

### Task 2: Add the WCAG 2.2 tokens

WCAG 2.2 AA adds success criteria the v3 token set has no answer for. 2.5.8 Target Size requires pointer targets ≥ 24×24 CSS px, and 2.4.11 Focus Not Obscured requires that a focused element is not entirely hidden by sticky headers or floating panels. Registry blocks in Plan 4 will ship sticky-header layouts to every consumer at once, so the token and the scroll-margin rule must exist before those blocks are written.

**Files:**
- Modify: `public/global.css`
- Modify: `public/brand.json`
- Create: `test/wcag-tokens.test.ts`

**Interfaces:**
- Consumes: `npm run verify` from Task 1.
- Produces: CSS custom properties `--target-min`, `--target-min-comfortable`, `--scroll-offset`; `brand.json` key `a11y` with shape `{ targetMin, targetMinComfortable, scrollOffset, criteria }`. Task 4's emitter reads `brand.json.a11y`; Plan 4's blocks consume `--target-min` and `--scroll-offset`.

- [ ] **Step 1: Write the failing test**

`test/wcag-tokens.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const brand = JSON.parse(readFileSync(new URL("../public/brand.json", import.meta.url), "utf8"));
const css = readFileSync(new URL("../public/global.css", import.meta.url), "utf8");

describe("WCAG 2.2 tokens", () => {
  it("declares a target-size token meeting SC 2.5.8 (24px minimum)", () => {
    expect(css).toMatch(/--target-min:\s*24px\s*;/);
    expect(brand.a11y.targetMin).toBe("24px");
  });

  it("declares a comfortable target size at or above the minimum", () => {
    expect(css).toMatch(/--target-min-comfortable:\s*44px\s*;/);
    expect(Number.parseInt(brand.a11y.targetMinComfortable, 10)).toBeGreaterThanOrEqual(
      Number.parseInt(brand.a11y.targetMin, 10),
    );
  });

  it("declares a scroll offset token for SC 2.4.11", () => {
    expect(css).toMatch(/--scroll-offset:/);
    expect(brand.a11y.scrollOffset).toBeTruthy();
  });

  it("applies scroll-margin so focus is never hidden under sticky content", () => {
    expect(css).toMatch(/scroll-margin-block-start:\s*var\(--scroll-offset\)/);
  });

  it("sizes .btn to at least the SC 2.5.8 minimum", () => {
    expect(css).toMatch(/min-height:\s*var\(--target-min-comfortable\)/);
  });

  it("names the criteria it satisfies", () => {
    expect(brand.a11y.criteria).toEqual(
      expect.arrayContaining(["2.5.8 Target Size (Minimum)", "2.4.11 Focus Not Obscured (Minimum)"]),
    );
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

```bash
npx vitest run test/wcag-tokens.test.ts
```

Expected: FAIL — `brand.a11y` is undefined, so the first assertion throws `TypeError: Cannot read properties of undefined`.

- [ ] **Step 3: Add the tokens to `public/global.css`**

Insert a new token block immediately after the `--focus-ring-*` declarations in `:root` (locate with `grep -n 'focus-ring' public/global.css`):

```css
  /* ---- Hit areas & scroll offset (WCAG 2.2 AA) ---- */
  /* SC 2.5.8 Target Size (Minimum): pointer targets are >= 24x24 CSS px.
     --target-min is the floor for dense UI (compact tables, toolbars);
     --target-min-comfortable is the default for standalone controls. */
  --target-min: 24px;
  --target-min-comfortable: 44px;
  /* SC 2.4.11 Focus Not Obscured: height reserved for sticky headers, so a
     focused element scrolled into view is never fully hidden beneath one.
     Layouts with a sticky header must override this to their own header height. */
  --scroll-offset: var(--space-16);
```

- [ ] **Step 4: Apply the scroll offset globally**

Add near the existing reset rules, after the `:focus-visible` rule:

```css
/* SC 2.4.11 Focus Not Obscured — pair scroll-margin with scroll-padding so both
   programmatic scrolling and anchor navigation clear any sticky header. */
html {
  scroll-padding-block-start: var(--scroll-offset);
}

:target,
:focus-visible {
  scroll-margin-block-start: var(--scroll-offset);
}
```

- [ ] **Step 5: Enforce the minimum on the button primitive**

Find the `.btn` rule and add these two declarations to it (keep every existing declaration):

```css
  min-height: var(--target-min-comfortable);
  min-width: var(--target-min);
```

- [ ] **Step 6: Add the `a11y` block to `public/brand.json`**

Insert as a new top-level key immediately after `"focusRing"`:

```json
  "a11y": {
    "targetMin": "24px",
    "targetMinComfortable": "44px",
    "scrollOffset": "var(--space-16)",
    "criteria": [
      "2.5.8 Target Size (Minimum)",
      "2.4.11 Focus Not Obscured (Minimum)",
      "2.4.13 Focus Appearance"
    ],
    "note": "targetMin is the WCAG 2.2 AA floor (24x24 CSS px) for dense UI; targetMinComfortable is the default for standalone controls. scrollOffset is consumed by html { scroll-padding-block-start } and :focus-visible { scroll-margin-block-start } so a focused element is never fully obscured by a sticky header — layouts with their own sticky header must override it. SC 2.5.7 Dragging Movements is not a token: any block offering a drag interaction must also offer a single-pointer path, enforced by review."
  },
```

- [ ] **Step 7: Run the tests**

```bash
npx vitest run
```

Expected: PASS, both `wcag-tokens` and the Task 1 parity suite.

- [ ] **Step 8: Run the full gate and commit**

```bash
npm run verify
git add public/global.css public/brand.json test/wcag-tokens.test.ts
git commit -m "feat(tokens): add WCAG 2.2 target-size and scroll-offset tokens

SC 2.5.8 needs a >=24px hit-area floor and SC 2.4.11 needs focused elements
kept clear of sticky headers. Neither had a token, which would have let the
Plan 4 dashboard blocks ship a sticky-header focus trap to every consumer."
```

---

### Task 3: Serve a versioned CSS path

`global.css` is served unversioned, so a future v4 breaking change silently mutates every already-deployed site that links it. `brand.json` already tells consumers to "pin v2" for older browsers, but there is no path to pin *to*. This adds one.

**Files:**
- Create: `scripts/build-versioned-css.mjs`
- Create: `test/versioned-css.test.ts`
- Modify: `package.json` (build script)
- Modify: `.gitignore`
- Modify: `public/llms.txt`

**Interfaces:**
- Consumes: `npm run verify` from Task 1.
- Produces: `dist/v3/global.css` at build time, and the documented pinned URL `https://brand.wintongee.com/v3/global.css`. Task 5's registry item references the pinned URL, not the floating one.

- [ ] **Step 1: Write the failing test**

`test/versioned-css.test.ts`:

```ts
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
```

- [ ] **Step 2: Run it to verify it fails**

```bash
npx vitest run test/versioned-css.test.ts
```

Expected: FAIL — `execFileSync` throws `ENOENT`/non-zero exit because `scripts/build-versioned-css.mjs` does not exist.

- [ ] **Step 3: Write the emitter**

`scripts/build-versioned-css.mjs`:

```js
// Copies global.css to a major-versioned path so consumers can pin.
// Run from the repo root; wired into `npm run build` ahead of `vite build`
// so Vite picks the directory up as a normal public/ asset.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = JSON.parse(readFileSync(resolve(root, "public/brand.json"), "utf8"));
const major = brand.version.split(".")[0];

if (!/^\d+$/.test(major)) {
  throw new Error(`brand.json version "${brand.version}" has no numeric major`);
}

const outDir = resolve(root, `public/v${major}`);
mkdirSync(outDir, { recursive: true });
copyFileSync(resolve(root, "public/global.css"), resolve(outDir, "global.css"));
console.log(`wrote public/v${major}/global.css`);
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run test/versioned-css.test.ts
```

Expected: PASS, all three assertions.

- [ ] **Step 5: Wire it into the build**

In `package.json`, change `build` and add `prebuild`:

```json
    "build": "node scripts/build-versioned-css.mjs && tsc -b && vite build",
```

- [ ] **Step 6: Ignore the generated directory**

The versioned copy is a build artifact, not source. Append to `.gitignore`:

```
# generated: major-versioned copy of global.css (scripts/build-versioned-css.mjs)
public/v*/
```

- [ ] **Step 7: Document the pinned URL**

In `public/llms.txt`, in the `global.css` bullet under `## Files`, replace the sentence beginning "Link it directly in a new project" with:

```
Link it directly in a new project, any stack, framework or none — no build step. Two URLs: `https://brand.wintongee.com/global.css` always serves the newest major, and `https://brand.wintongee.com/v3/global.css` is pinned to v3 and will never change shape. Pin the versioned URL in anything you deploy and won't revisit.
```

- [ ] **Step 8: Verify and commit**

```bash
npm run verify
ls dist/v3/global.css
git add scripts/ test/versioned-css.test.ts package.json .gitignore public/llms.txt
git commit -m "feat: publish a major-versioned global.css path

Unversioned global.css means a v4 change silently restyles every deployed
site that links it. brand.json already told consumers to pin v2 for older
browsers with no path to pin to; /v3/global.css is that path."
```

---

### Task 4: Emit DTCG-conformant tokens

The Design Tokens Format Module reached its first stable version (2025.10) with Adobe, Google, Figma, Microsoft, Salesforce, and Shopify among 20+ editors. `brand.json` is a bespoke shape that no token tool can read. Emitting a conformant `tokens.json` makes the kit consumable by Figma variables and Style Dictionary without giving up `brand.json` as the human/LLM-facing document.

**Files:**
- Create: `scripts/build-dtcg-tokens.mjs`
- Create: `test/dtcg-tokens.test.ts`
- Modify: `package.json` (build script)
- Modify: `.gitignore`
- Modify: `public/llms.txt`

**Interfaces:**
- Consumes: `brand.json` keys `color.{primary,secondary,neutral,success}.{name,scale}`, `color.backgroundBase.hex`, `typography.{scale,lineHeight,weight,fonts}`, `spacing.scale`, `radius`, `motion.{duration,easing}`, `a11y.{targetMin,targetMinComfortable}` (Task 2). `npm run verify` from Task 1.
- Produces: `public/tokens.json` (generated, gitignored) → `dist/tokens.json`. Exported helpers `hexToDtcgColor(hex)` and `remOrPxToDimension(str)` live inside the script and are not imported elsewhere.

- [ ] **Step 1: Write the failing test**

`test/dtcg-tokens.test.ts`:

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
    expect(c600.$type).toBe("color");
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
      $type: "duration",
      $value: { value: 200, unit: "ms" },
    });
    expect((tokens as any).ease.standard.$type).toBe("cubicBezier");
    expect((tokens as any).ease.standard.$value).toEqual([0.2, 0, 0, 1]);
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

function findGroupType(rootNode: any, path: string[]): string | undefined {
  let node = rootNode;
  let type: string | undefined;
  for (const key of path) {
    node = node?.[key];
    if (node?.$type) type = node.$type;
  }
  return type;
}
```

- [ ] **Step 2: Run it to verify it fails**

```bash
npx vitest run test/dtcg-tokens.test.ts
```

Expected: FAIL — `execFileSync` exits non-zero, `scripts/build-dtcg-tokens.mjs` not found.

- [ ] **Step 3: Write the emitter**

`scripts/build-dtcg-tokens.mjs`:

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
  // brand.json uses inOut; DTCG names may not contain "." but camelCase is fine.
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

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run test/dtcg-tokens.test.ts
```

Expected: PASS, all ten assertions. If the `ease.standard` assertion fails, check that `brand.json`'s `cubic-bezier(0.2, 0, 0, 1)` parses to exactly `[0.2, 0, 0, 1]`.

- [ ] **Step 5: Wire it into the build and gitignore the output**

`package.json`:

```json
    "build": "node scripts/build-versioned-css.mjs && node scripts/build-dtcg-tokens.mjs && tsc -b && vite build",
```

Append to `.gitignore`:

```
# generated: DTCG token export (scripts/build-dtcg-tokens.mjs)
public/tokens.json
```

- [ ] **Step 6: Document it**

In `public/llms.txt`, add as a new bullet under `## Files`, directly after the `brand.json` bullet:

```
- [tokens.json](https://brand.wintongee.com/tokens.json): The same tokens in W3C Design Tokens Community Group format (Format Module 2025.10) — colors, dimensions, durations, easings, font families and weights, with semantic colors aliased to primitives. Generated from brand.json, never hand-edited. Use this for Figma variables, Style Dictionary, or any DTCG-aware tool; use brand.json for reading and reasoning.
```

- [ ] **Step 7: Verify and commit**

```bash
npm run verify
git add scripts/build-dtcg-tokens.mjs test/dtcg-tokens.test.ts package.json .gitignore public/llms.txt
git commit -m "feat: emit DTCG-conformant tokens.json from brand.json

The Design Tokens format hit stable v1 (2025.10). brand.json is a bespoke
shape no token tool can read; this derives a conformant export so the kit
works with Figma variables and Style Dictionary. brand.json stays the
single hand-authored source."
```

---

### Task 5: Host the shadcn registry

shadcn supports self-hosted registries that distribute components, hooks, pages, config, and rule files, with no npm publish. Brand-Manager already deploys `public/` as Workers static assets, so hosting a registry costs one directory. This task lands the registry skeleton and the one item every other block will depend on: the brand theme.

**Files:**
- Create: `registry.json`
- Create: `public/r/brand-tokens.json`
- Create: `test/registry.test.ts`
- Modify: `public/llms.txt`
- Modify: `wrangler.jsonc`

**Interfaces:**
- Consumes: `brand.json` (Task 2's `a11y` block), the pinned CSS URL from Task 3, `npm run verify` from Task 1.
- Produces: the installable item `https://brand.wintongee.com/r/brand-tokens.json`, name `brand-tokens`, type `registry:theme`. Every Plan 4 block declares `"registryDependencies": ["https://brand.wintongee.com/r/brand-tokens.json"]`.

- [ ] **Step 1: Write the failing test**

`test/registry.test.ts`:

```ts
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
    expect(registry.items.map((i: any) => i.name)).toContain("brand-tokens");
  });

  it("types brand-tokens as a theme", () => {
    expect(item.name).toBe("brand-tokens");
    expect(item.type).toBe("registry:theme");
  });

  it("carries the brand primary in cssVars for both schemes", () => {
    const primary = brand.color.primary.scale["600"].toLowerCase();
    expect(item.cssVars.light["brand-primary"].toLowerCase()).toBe(primary);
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
```

- [ ] **Step 2: Run it to verify it fails**

```bash
npx vitest run test/registry.test.ts
```

Expected: FAIL — `ENOENT` reading `registry.json`.

- [ ] **Step 3: Create `registry.json`**

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "wintongee",
  "homepage": "https://brand.wintongee.com",
  "items": [
    {
      "name": "brand-tokens",
      "type": "registry:theme",
      "title": "Winton Gee brand tokens",
      "description": "Cerulean/sky/mint/slate design tokens, type scale, motion, and WCAG 2.2 hit-area tokens. The base every other wintongee registry item depends on.",
      "files": []
    }
  ]
}
```

- [ ] **Step 4: Create the registry item**

`public/r/brand-tokens.json`. Values are copied from `brand.json` v3; the parity test in Step 6 is what keeps them honest.

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "brand-tokens",
  "type": "registry:theme",
  "title": "Winton Gee brand tokens",
  "description": "Cerulean/sky/mint/slate design tokens, type scale, motion, and WCAG 2.2 hit-area tokens. Pair with https://brand.wintongee.com/v3/global.css for the full primitive set.",
  "dependencies": [],
  "cssVars": {
    "theme": {
      "font-sans": "Inter, system-ui, -apple-system, sans-serif",
      "font-display": "\"Baloo 2\", system-ui, sans-serif",
      "font-mono": "\"JetBrains Mono\", ui-monospace, Menlo, monospace",
      "radius": "10px",
      "target-min": "24px",
      "target-min-comfortable": "44px"
    },
    "light": {
      "brand-bg": "#f5f5f5",
      "brand-surface": "#ffffff",
      "brand-text": "#1a2734",
      "brand-text-muted": "#43586f",
      "brand-border": "#ccdef1",
      "brand-primary": "#007ba7",
      "brand-primary-hover": "#005e81",
      "brand-primary-text": "#ffffff",
      "brand-accent": "#0079b2"
    },
    "dark": {
      "brand-bg": "#08111a",
      "brand-surface": "#1a2734",
      "brand-text": "#f5f5f5",
      "brand-text-muted": "#93abc5",
      "brand-border": "#2f4154",
      "brand-primary": "#3c98c4",
      "brand-primary-hover": "#67b3da",
      "brand-primary-text": "#08111a",
      "brand-accent": "#5facdf"
    }
  },
  "docs": "Full primitive set and reset: link https://brand.wintongee.com/v3/global.css. Token reference: https://brand.wintongee.com/brand.json. DTCG export: https://brand.wintongee.com/tokens.json"
}
```

- [ ] **Step 5: Run the test to verify it passes**

```bash
npx vitest run test/registry.test.ts
```

Expected: PASS, all seven assertions.

- [ ] **Step 6: Confirm the registry item is served with the right content type**

`public/r/*.json` is served by the existing `assets` config with no extra rules — verify rather than assume:

```bash
npm run build
npx wrangler dev --port 8788 &
sleep 4
curl -sI http://127.0.0.1:8788/r/brand-tokens.json | grep -i content-type
kill %1
```

Expected: `content-type: application/json`. If it is not JSON, stop and report — the registry is unusable to the shadcn CLI without it, and the fix belongs in `wrangler.jsonc`, not in the item.

- [ ] **Step 7: Document the registry**

In `public/llms.txt`, add a new section immediately before `## Optional`:

```markdown
## Installing brand pieces into an existing project

The kit is also a shadcn registry, so components and tokens install with the shadcn CLI and land as owned code in the repo:

```
npx shadcn add https://brand.wintongee.com/r/brand-tokens.json
```

`brand-tokens` is the base item — it writes the cerulean/sky/mint/slate CSS variables, the font stacks, the default radius, and the WCAG 2.2 hit-area tokens into the project's stylesheet. Every other wintongee registry item depends on it. This is the additive path for a project that already exists; for a new project, scaffold from a starter template instead.
```

- [ ] **Step 8: Verify and commit**

```bash
npm run verify
git add registry.json public/r/ test/registry.test.ts public/llms.txt
git commit -m "feat: host a shadcn registry from the brand kit site

public/ already deploys as Workers static assets, so a self-hosted registry
costs one directory and no new infra. Lands the brand-tokens theme item that
every future block will depend on."
```

---

### Task 6: Correct the stack claims and cut the release

`brand.json`'s `stack.referenceImplementation` points at this repo, but the survey of `~/Projects` shows Brand-Manager is the *oldest* stack in the suite: React 18.3 / Vite 5.4 / TS 5.6 / no tests / no linter, against a house standard of React 19 / Vite 8 / TS 6 / Vitest / Biome. Anything scaffolded from these claims starts two majors behind. This task makes the document match reality and releases everything above as v3.1.0.

**Files:**
- Modify: `public/brand.json`
- Modify: `public/llms.txt`
- Modify: `CHANGELOG.md`

**Interfaces:**
- Consumes: every prior task in this plan.
- Produces: `brand.json` v3.1.0 with a corrected `stack` block. Plan 2 reads `stack.bases` to decide what the four templates must contain.

- [ ] **Step 1: Extend the parity test to cover the new stack shape**

Append to `test/tokens-parity.test.ts`:

```ts
describe("stack claims", () => {
  it("names all four bases", () => {
    expect(Object.keys(brand.stack.bases).sort()).toEqual(["app", "next", "static", "worker"]);
  });

  it("gives every base a verify command", () => {
    for (const [name, base] of Object.entries<any>(brand.stack.bases)) {
      expect(base.verify, `${name} has no verify command`).toBeTruthy();
    }
  });

  it("does not claim this repo as the reference implementation", () => {
    expect(JSON.stringify(brand.stack)).not.toContain("Brand-Manager");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

```bash
npx vitest run test/tokens-parity.test.ts
```

Expected: FAIL — `brand.stack.bases` is undefined.

- [ ] **Step 3: Replace the `stack` block in `public/brand.json`**

```json
  "stack": {
    "note": "The default stacks for NEW wintongee.com projects, derived from what the project suite actually runs (surveyed 2026-07-29) rather than from any single repo. Pick a base by architecture, then add page-level pieces from the registry. Independent of usage.globalCss: any project, in any stack, can still link global.css with zero build step.",
    "bases": {
      "static": {
        "for": "Marketing pages, brand sites, docs — no server logic.",
        "framework": "Vite + React + TypeScript",
        "deployment": "Cloudflare Workers static assets; assets.directory ./dist, not_found_handling 404-page",
        "verify": "npm run typecheck && npm run check && npm test && npm run build"
      },
      "app": {
        "for": "Anything with data, auth, or an API — dashboards, trackers, tools.",
        "framework": "Vite + React + TypeScript + Hono, single Worker serving SPA assets and /api/*",
        "keyPlugin": "@cloudflare/vite-plugin — runs the Vite dev server inside workerd, so bindings behave in dev as in production",
        "layout": "src/client (UI), src/worker (Hono routes, db, middleware), src/shared (types crossing the boundary)",
        "data": "D1 with migrations_dir, plus the ai binding and Durable Objects where the project needs them",
        "deployment": "assets.not_found_handling single-page-application, assets.run_worker_first [\"/api/*\"]",
        "verify": "npm run types && npm run typecheck && npm run check && npm test && npm run deploy:dry-run"
      },
      "next": {
        "for": "Content-heavy sites wanting Next's routing and image pipeline.",
        "framework": "Next.js + React + TypeScript",
        "deployment": "@opennextjs/cloudflare — `opennextjs-cloudflare build && opennextjs-cloudflare deploy`, with open-next.config.ts and wrangler types via cf-typegen",
        "verify": "npm run typecheck && npm run check && npm test && npm run build"
      },
      "worker": {
        "for": "Headless services — APIs, MCP servers, scheduled jobs. No UI.",
        "framework": "TypeScript on Workers, Hono where routing is needed",
        "deployment": "wrangler deploy; triggers.crons for scheduled work",
        "verify": "npm run types && npm run typecheck && npm run check && npm test && npm run deploy:dry-run"
      }
    },
    "shared": {
      "styling": "Tailwind CSS v4 via @tailwindcss/vite (no PostCSS config, no tailwind.config.js)",
      "components": "shadcn/ui — Radix primitives + class-variance-authority + Tailwind, copied in as owned code. Variant names follow this kit's vocabulary, not shadcn's stock defaults: Button uses primary/secondary/ghost (matching global.css's .btn-*); Badge uses neutral/success/warning/error/info.",
      "tokenBridge": "Tailwind's @theme block maps utility names onto global.css's CSS custom properties (e.g. --color-brand-primary: var(--color-primary)) instead of restating hex values, so global.css stays the single source of truth inside the React app. Dark mode is attribute-based (data-theme on <html>) via a Tailwind custom variant, not shadcn's class convention.",
      "lint": "Biome — one tool for lint and format across every base",
      "test": "Vitest. Bases with a Worker use @cloudflare/vitest-pool-workers with self-contained test bindings; every config excludes **/.claude/** so agent worktrees are never discovered.",
      "gate": "Each base defines `npm run verify` as its single pre-merge and pre-deploy command."
    },
    "registry": "https://brand.wintongee.com/r/brand-tokens.json — install tokens and blocks into an existing project with the shadcn CLI."
  },
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run
```

Expected: PASS, every suite.

- [ ] **Step 5: Update the scaffolding section of `public/llms.txt`**

Replace the whole `## Scaffolding a new project (not just restyling one)` section with:

```markdown
## Scaffolding a new project (not just restyling one)

Building something new rather than restyling something that exists? Pick a base by architecture from `brand.json`'s `stack.bases`, not by page type:

- **static** — Vite + React SPA on Workers assets. Marketing pages, brand sites, docs.
- **app** — Vite + React + Hono in one Worker, `@cloudflare/vite-plugin`, D1. Anything with data, auth, or an API.
- **next** — Next.js via `@opennextjs/cloudflare`. Content-heavy sites.
- **worker** — TypeScript on Workers, no UI. APIs, MCP servers, cron jobs.

All four share Tailwind v4, shadcn/ui with this kit's variant names, Biome, Vitest, and a single `npm run verify` gate. Page-level pieces (heroes, pricing tables, dashboard shells) install from the registry on top of any base — see the section above. Design rules that apply regardless of base: hit areas at least 24×24px (WCAG 2.2 SC 2.5.8), focused elements never fully hidden under sticky headers (SC 2.4.11), any drag interaction also reachable without dragging (SC 2.5.7).
```

- [ ] **Step 6: Add the changelog entry**

Insert at the top of `CHANGELOG.md`, directly under the intro paragraph:

```markdown
## [3.1.0] - 2026-07-29

### Added

- WCAG 2.2 tokens: `--target-min` (24px, SC 2.5.8 floor), `--target-min-comfortable` (44px), and `--scroll-offset` with matching `scroll-padding-block-start` / `scroll-margin-block-start` rules so focused elements are never fully obscured by sticky headers (SC 2.4.11). `.btn` now carries `min-height: var(--target-min-comfortable)`.
- `tokens.json` — a DTCG-conformant export (Design Tokens Format Module 2025.10) generated from `brand.json`, for Figma variables and Style Dictionary.
- `/v3/global.css` — a major-versioned path so deployed consumers can pin and never be restyled by a future major.
- A self-hosted shadcn registry: `registry.json` plus `r/brand-tokens.json`, installable with `npx shadcn add https://brand.wintongee.com/r/brand-tokens.json`.
- A real quality gate for this repo: Biome, Vitest, and `npm run verify`, plus a parity test asserting `brand.json` and `global.css` never drift.

### Changed

- `stack` now describes four bases (static / app / next / worker) surveyed from the actual project suite, each with its own `verify` command, instead of a single stack claim. The previous `referenceImplementation` pointer to this repo was removed: Brand-Manager runs the oldest stack in the suite (React 18 / Vite 5 / TS 5.6), so it was the wrong thing to copy.
- No token value changed. Every existing color scale, semantic hex, font stack, type scale, spacing, radius, and shadow resolves byte-identical to 3.0.0.
```

- [ ] **Step 7: Bump the version**

In `public/brand.json`, set `"version": "3.1.0"` and `"lastUpdated": "2026-07-29"`. In `public/global.css`, update the banner line to `Version 3.1.0 · 2026-07-29`. In `public/llms.txt`, update the version line to `Version 3.1.0 (2026-07-29)`.

The Task 1 parity test asserts the `brand.json` version and the `global.css` banner agree, so a missed banner update fails the gate.

- [ ] **Step 8: Confirm the major-versioned path did not move**

3.1.0 is still major 3, so the emitter must still write `v3`:

```bash
npm run verify
ls dist/v3/global.css
```

Expected: exists. A `v4` directory here would mean the version bump was wrong.

- [ ] **Step 9: Commit**

```bash
git add public/brand.json public/llms.txt public/global.css CHANGELOG.md test/tokens-parity.test.ts
git commit -m "docs: describe the four real bases, release v3.1.0

The stack block claimed this repo as the reference implementation, but the
~/Projects survey shows it runs the oldest stack in the suite. Replaces the
single-stack claim with the four bases actually in use, each with its own
verify command."
```

---

## Self-Review

**Spec coverage.** Both settled decisions are covered: the 4-base roster lands in Task 6's `stack.bases` (the data Plan 2 reads to build templates), and DTCG output lands in Task 4. Biome-everywhere lands in Task 1 and is asserted in Task 6's `shared.lint`. The registry mechanism lands in Task 5. WCAG 2.2 lands in Task 2. Versioned CSS — raised as a fix-regardless item — lands in Task 3.

**Deliberately deferred, not forgotten.** The four templates and the `create-wintongee` CLI are Plan 2/3; the page-level blocks are Plan 4; the Vercel Web Interface Guidelines gate is Plan 2 (it belongs in each template's `CLAUDE.md`, and there is no template yet to put it in). Nothing in this plan modernizes React/Vite/TS in Brand-Manager — called out in Global Constraints because mixing a framework bump into these diffs would make them unreviewable.

**Placeholder scan.** No TBDs. Every code step carries complete content. The one judgement call left to the implementer is explicit and bounded: Task 1 Step 5 may reveal genuine pre-existing `brand.json`/`global.css` drift, and the instruction is to fix the source and say which, never to weaken the assertion.

**Type consistency.** `brand.a11y.{targetMin, targetMinComfortable, scrollOffset, criteria}` is written in Task 2 Step 6, asserted in Task 2 Step 1, consumed by Task 4's emitter (`tokens.target.min`) and Task 5's `cssVars.theme["target-min"]`. `--scroll-offset` is declared once and referenced in exactly two rules. The registry item name `brand-tokens` is identical in `registry.json`, the item file, and both tests. `npm run verify` is defined once in Task 1 and named by every later task.

**One risk worth stating.** Task 5 Step 4 hand-copies nine hex values from `brand.json` into the registry item, which contradicts the "authored once" constraint. The test in Step 1 asserts three of them against `brand.json`, so drift on those fails the gate — but the other six are unguarded. If Plan 4 adds more items with more `cssVars`, generate the registry items from `brand.json` with a script instead. Two hand-copied items is tolerable; ten is not.
