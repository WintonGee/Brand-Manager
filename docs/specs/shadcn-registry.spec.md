# TASK_SPEC: Host a shadcn registry from the brand kit site

    spec_id:   shadcn-registry
    tier:      2
    est_files: 4

---

## 1. Objective

The repo gains a `registry.json` and a first registry item at `public/r/brand-tokens.json`, so `npx shadcn add https://brand.wintongee.com/r/brand-tokens.json` installs the brand's CSS variables into any existing project. The items are served by the existing Workers static-assets deployment with no new infrastructure.

## 2. Definition of done

The task is complete when, and only when:

- [ ] `npm test` exits 0
- [ ] `npm run check` exits 0
- [ ] `npm run typecheck` exits 0
- [ ] `npm run verify` exits 0
- [ ] `test/registry.test.ts` exists and all seven of its assertions pass
- [ ] `registry.json` and `public/r/brand-tokens.json` are both valid JSON and are **committed** (unlike `tokens.json`, these are hand-authored source, not generated output)
- [ ] After `npm run build`, `dist/r/brand-tokens.json` exists
- [ ] The 22 pre-existing tests still pass

## 3. Target files

| Path (repo-relative) | Action | Purpose |
|---|---|---|
| `registry.json` | create | Registry manifest listing the available items |
| `public/r/brand-tokens.json` | create | The `registry:theme` item carrying brand CSS variables |
| `test/registry.test.ts` | create | Asserts manifest/item shape and brand-value parity |
| `public/llms.txt` | modify | Add one new `##` section before `## Optional` |

**Do not create files outside this table.** In particular: do not add any file under `src/components/ui/`, and do not create additional registry items. Blocks are a later task.

## 4. Required signatures

The contract is the exact JSON shape of the two files. Both are given verbatim in §10. Use them.

Load-bearing identifiers that later tasks depend on — do not rename:

```
registry.json      .name                     = "wintongee"
registry.json      .homepage                 = "https://brand.wintongee.com"
registry.json      .items[0].name            = "brand-tokens"
registry.json      .items[0].type            = "registry:theme"

brand-tokens.json  .name                     = "brand-tokens"
brand-tokens.json  .type                     = "registry:theme"
brand-tokens.json  .cssVars.theme["target-min"]
brand-tokens.json  .cssVars.light["brand-primary"]
brand-tokens.json  .cssVars.dark["brand-primary"]
```

Every future registry item will declare `"registryDependencies": ["https://brand.wintongee.com/r/brand-tokens.json"]`, so the item's URL path and name are a public contract.

## 5. Type & data constraints

- `cssVars` has exactly three scopes: `theme`, `light`, `dark`. Variable **keys carry no leading `--`** — shadcn adds it. Write `"brand-primary"`, not `"--brand-primary"`.
- All hex values in `cssVars` are **lowercase**, matching the DTCG emitter's output convention.
- `cssVars.light["brand-primary"]` must equal `brand.json`'s `color.primary.scale["600"]` and `cssVars.dark["brand-primary"]` must equal `color.primary.scale["500"]`, case-insensitively. A test asserts both. This mirrors `brand.json`'s existing `color.themeAliases`, where light primary is cerulean-600 and dark primary is cerulean-500.
- `cssVars.theme["target-min"]` must equal `brand.json`'s `a11y.targetMin` exactly (`"24px"`).
- Every URL referencing the stylesheet must use the **pinned** major path `https://brand.wintongee.com/v3/global.css`. A test asserts the item contains `/v3/global.css` and does **not** contain the floating `wintongee.com/global.css`. A registry item is copied into a consumer's repo and may never be revisited, so it must not float.
- `dependencies` must be present and an empty array `[]`. This item writes CSS variables only; it pulls no npm package. A test asserts this.
- Money / dates / IDs: n/a.
- Do **not** bump `brand.json`'s `version` or touch `CHANGELOG.md`. A later task cuts the release.

## 6. Patterns to mirror

- `test/tokens-parity.test.ts` — mirror its style exactly: module-scope `readFileSync(new URL("../public/...", import.meta.url), "utf8")`, `describe`/`it` imported from `vitest`, no globals, no `beforeAll` (this test reads static files and needs none).
- `public/brand.json:104-120` — the `color.themeAliases` object. It is the authority for which scale step each theme uses; the `cssVars.light` / `cssVars.dark` values must agree with it.
- `public/llms.txt` — match the existing `## Section` heading style and the plain, sentence-case voice. `brand.json`'s `voice.voiceDonts` applies to anything you write here: no exclamation points, no emoji, no em dashes, no "simply"/"just"/"seamless".

## 7. Forbidden

- Do **not** modify: `public/brand.json`, `public/global.css`, `package.json`, `.gitignore`, `biome.json`, `vitest.config.ts`, `CHANGELOG.md`, `scripts/**`, anything under `src/`, anything under `dist/`.
- Do **not** modify `wrangler.jsonc`. `public/` is already served wholesale by the existing `assets.directory: "./dist"` config; `public/r/*.json` needs no new rule. If you find it genuinely is not served, stop and say so rather than editing the config.
- Do **not** add dependencies. Do **not** install the `shadcn` CLI, and do **not** run `npx shadcn`. This task authors static JSON; it does not exercise the CLI.
- Do **not** gitignore `registry.json` or `public/r/`. These are source files and must be committed.
- Do **not** add a `files` array with entries to `brand-tokens.json`. A theme item that only sets CSS variables has no files to copy; `"files": []` in the manifest entry is correct.
- Do **not** create `public/r/index.json`, a registry listing page, or any second item.
- Do **not** weaken, skip, or delete an existing test.

## 8. Test requirements

Create `test/registry.test.ts` with exactly these seven assertions:

1. **Manifest basics** — `registry.$schema` contains `"shadcn"`, and `registry.homepage === "https://brand.wintongee.com"`.
2. **Item is listed** — `registry.items.map(i => i.name)` contains `"brand-tokens"`.
3. **Item is a theme** — the item file's `name === "brand-tokens"` and `type === "registry:theme"`.
4. **Primary parity across schemes** — `cssVars.light["brand-primary"]` lowercased equals `brand.color.primary.scale["600"]` lowercased; `cssVars.dark["brand-primary"]` lowercased equals `scale["500"]` lowercased.
5. **WCAG token carried** — `cssVars.theme["target-min"] === brand.a11y.targetMin`.
6. **Pinned URL only** — the stringified item contains `/v3/global.css` (with the major derived from `brand.version.split(".")[0]`, not hardcoded) and does not match `/wintongee\.com\/global\.css/`.
7. **No npm dependency** — `item.dependencies ?? []` deep-equals `[]`.

The exact test file is given verbatim in §10. Use it. Write it first, run it to confirm it fails with `ENOENT` reading `registry.json`, then implement.

## 9. Commands — run these verbatim

```bash
# test — this exact string is what the circuit breaker executes
npm run verify

# narrower loop while iterating
npx vitest run test/registry.test.ts

# confirm both files are valid JSON
node -e "JSON.parse(require('node:fs').readFileSync('registry.json','utf8'));JSON.parse(require('node:fs').readFileSync('public/r/brand-tokens.json','utf8'));console.log('both parse')"

# confirm the item reaches dist
npm run build && ls -l dist/r/brand-tokens.json

# lint
npm run check

# typecheck
npm run typecheck
```

## 10. Context

**Values copied from `brand.json` v3.** These are the light/dark theme aliases resolved to hex. Use exactly these:

| cssVars key | light | dark | source |
|---|---|---|---|
| `brand-bg` | `#f5f5f5` | `#08111a` | whisper / slate-950 |
| `brand-surface` | `#ffffff` | `#1a2734` | white / slate-900 |
| `brand-text` | `#1a2734` | `#f5f5f5` | slate-900 / whisper |
| `brand-text-muted` | `#43586f` | `#93abc5` | slate-700 / slate-400 |
| `brand-border` | `#ccdef1` | `#2f4154` | slate-200 / slate-800 |
| `brand-primary` | `#007ba7` | `#3c98c4` | cerulean-600 / cerulean-500 |
| `brand-primary-hover` | `#005e81` | `#67b3da` | cerulean-700 / cerulean-400 |
| `brand-primary-text` | `#ffffff` | `#08111a` | white / slate-950 |
| `brand-accent` | `#0079b2` | `#5facdf` | sky-600 / sky-400 |

**`registry.json` — use verbatim:**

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

**`public/r/brand-tokens.json` — use verbatim:**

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

**`test/registry.test.ts` — use verbatim:**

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
```

**The exact `public/llms.txt` addition.** Insert as a new section immediately **before** the existing `## Optional` section. Note the fenced code block inside it — keep the fences:

````markdown
## Installing brand pieces into an existing project

The kit is also a shadcn registry, so components and tokens install with the shadcn CLI and land as owned code in the repo:

```
npx shadcn add https://brand.wintongee.com/r/brand-tokens.json
```

`brand-tokens` is the base item — it writes the cerulean/sky/mint/slate CSS variables, the font stacks, the default radius, and the WCAG 2.2 hit-area tokens into the project's stylesheet. Every other wintongee registry item depends on it. This is the additive path for a project that already exists; for a new project, scaffold from a starter template instead.

````

Change nothing else in `llms.txt`.

**Why `dist/r/` works without a wrangler change.** Vite copies everything in `public/` into `dist/` verbatim at build time, and `wrangler.jsonc` already points `assets.directory` at `./dist`. So `public/r/brand-tokens.json` becomes `dist/r/brand-tokens.json` and is served at `/r/brand-tokens.json`. No asset rule, no route, no header config is needed.
