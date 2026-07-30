# TASK_SPEC: Describe the four real bases and release v3.1.0

    spec_id:   stack-claims
    tier:      2
    est_files: 5

---

## 1. Objective

`brand.json`'s `stack` block is replaced with four architecture-based bases (`static`, `app`, `next`, `worker`), each carrying its own `verify` command, and the claim that this repo is the reference implementation is removed. Everything added on this branch is released as v3.1.0.

## 2. Definition of done

The task is complete when, and only when:

- [ ] `npm test` exits 0
- [ ] `npm run check` exits 0
- [ ] `npm run typecheck` exits 0
- [ ] `npm run verify` exits 0
- [ ] `brand.json` `version` is `"3.1.0"` and `lastUpdated` is `"2026-07-29"`
- [ ] `public/global.css`'s banner reads `Version 3.1.0 · 2026-07-29`
- [ ] `public/llms.txt`'s version line reads `Version 3.1.0 (2026-07-29)`
- [ ] `CHANGELOG.md` has a `## [3.1.0] - 2026-07-29` entry above the 3.0.0 entry
- [ ] `Object.keys(brand.stack.bases).sort()` is exactly `["app", "next", "static", "worker"]`
- [ ] `JSON.stringify(brand.stack)` does not contain the string `"Brand-Manager"`
- [ ] `npm run build` still emits `dist/v3/global.css` (3.1.0 is still major 3 — a `v4` directory means the bump was wrong)
- [ ] The 29 pre-existing tests still pass, plus the 3 new ones below

## 3. Target files

| Path (repo-relative) | Action | Purpose |
|---|---|---|
| `test/tokens-parity.test.ts` | modify | Append one new `describe` block with three assertions |
| `public/brand.json` | modify | Replace the `stack` object; bump `version` and `lastUpdated` |
| `public/global.css` | modify | Banner version line only |
| `public/llms.txt` | modify | Version line; replace the scaffolding section |
| `CHANGELOG.md` | modify | Add the 3.1.0 entry |

**Do not create files outside this table.** This task creates no new files at all.

## 4. Required signatures

The contract is the exact `brand.json` `stack` shape. Given verbatim in §10. Use it.

Load-bearing structure — a later project reads these paths to generate templates:

```
brand.stack.bases.static.verify   -> string, a runnable npm command
brand.stack.bases.app.verify      -> string
brand.stack.bases.next.verify     -> string
brand.stack.bases.worker.verify   -> string
brand.stack.shared.lint           -> string
brand.stack.shared.test           -> string
brand.stack.registry              -> string (the brand-tokens item URL)
```

Every base object must have at least `for`, `framework`, `deployment`, and `verify` keys. A test asserts every base has a truthy `verify`.

## 5. Type & data constraints

- `brand.json` must remain valid JSON, 2-space indent, no trailing commas.
- `version` is exactly `"3.1.0"`. This is a **minor** bump: the release is purely additive (new tokens, new artifacts, corrected documentation) and changes no existing token value. Do not bump to 4.0.0.
- The `global.css` banner, the `llms.txt` version line, and `brand.json`'s `version` must agree. `test/tokens-parity.test.ts` already asserts `global.css` contains `Version ${brand.version}`, so a missed banner edit fails the gate.
- Do **not** change any color, spacing, radius, shadow, or type-scale value. The changelog entry asserts byte-identical resolution and must remain true.
- Do **not** remove the existing `stack.note` explaining that the stack section is independent of `usage.globalCss`. Carry that idea into the new `note`.
- Do **not** delete `brand.json`'s `usage`, `logo`, `color`, `typography`, `a11y`, or `voice` blocks. Only `stack` is replaced.
- Money / dates / IDs: n/a. Dates are absolute ISO-8601 (`2026-07-29`), never relative.

## 6. Patterns to mirror

- `CHANGELOG.md` — the existing `## [3.0.0] - 2026-07-25` entry. Match its exact structure: `### Added` then `### Changed`, bullets in the same voice, backticked token names. Insert the new entry **above** it, directly after the intro paragraph ending "uses semantic versioning."
- `test/tokens-parity.test.ts` — append a new top-level `describe("stack claims", ...)` block at the end of the file. Reuse the existing module-scope `brand` constant; do not re-read the file.
- `public/llms.txt` — match the existing `## Section` style and the plain, sentence-case voice. `brand.json`'s `voice.voiceDonts` applies: no exclamation points, no emoji, no em dashes, no "simply"/"just"/"seamless", no hype words.

## 7. Forbidden

- Do **not** modify: `package.json`, `.gitignore`, `biome.json`, `vitest.config.ts`, `registry.json`, `public/r/**`, `scripts/**`, `wrangler.jsonc`, anything under `src/`, anything under `dist/`, `docs/**`.
- Do **not** modify `test/wcag-tokens.test.ts`, `test/versioned-css.test.ts`, `test/dtcg-tokens.test.ts`, or `test/registry.test.ts`.
- Do **not** weaken, skip, or delete an existing test. You may only **append** to `test/tokens-parity.test.ts`.
- Do **not** add dependencies.
- Do **not** upgrade React, Vite, TypeScript, or any other dependency. The `stack` block *describes* the house standard; making this repo match it is separate work and is explicitly out of scope.
- Do **not** add a `stack.referenceImplementation` key pointing anywhere. The old one is removed and not replaced.
- Do **not** create `docs/` files, a migration guide, or a README section.

## 8. Test requirements

Append to `test/tokens-parity.test.ts` exactly this block:

```ts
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
```

Write this first and run it to confirm it fails (`brand.stack.bases` is undefined, so `Object.keys` throws `TypeError`), then implement.

## 9. Commands — run these verbatim

```bash
# test — this exact string is what the circuit breaker executes
npm run verify

# narrower loop while iterating
npx vitest run test/tokens-parity.test.ts

# confirm the version agrees in all three places
node -e "
const fs=require('node:fs');
const b=JSON.parse(fs.readFileSync('public/brand.json','utf8'));
const css=fs.readFileSync('public/global.css','utf8');
const llms=fs.readFileSync('public/llms.txt','utf8');
console.log('brand.json:', b.version, b.lastUpdated);
console.log('global.css banner:', css.includes('Version '+b.version));
console.log('llms.txt:', llms.includes('Version '+b.version));
"

# confirm the major did not move
npm run build && ls -d dist/v3 && ! ls -d dist/v4 2>/dev/null && echo "still major 3"

# lint
npm run check

# typecheck
npm run typecheck
```

## 10. Context

**Why the old claim was wrong.** A survey of `~/Projects` on 2026-07-29 found Brand-Manager runs React 18.3 / Vite 5.4 / TypeScript 5.6 with no tests and no linter, while the rest of the suite runs React 19 / Vite 8 / TypeScript 6 with Vitest and Biome. The `app` pattern (Money-Manager, Journal-Manager, Food-Manager) is Vite + React + Hono in a single Worker via `@cloudflare/vite-plugin`. The `next` pattern (Portfolio, lizandwinton, cochat-basic) deploys through `@opennextjs/cloudflare`. The `worker` pattern (App-Generator, Code-Manager, DataAnnotationJobs, Job-Manager) is TypeScript + wrangler + Vitest with no UI. Pointing new projects at this repo would start them two majors behind.

**The exact replacement for the `stack` object in `public/brand.json`:**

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

**The exact replacement for the `## Scaffolding a new project (not just restyling one)` section in `public/llms.txt`.** Replace the heading and its body entirely:

```markdown
## Scaffolding a new project (not just restyling one)

Building something new rather than restyling something that exists? Pick a base by architecture from `brand.json`'s `stack.bases`, not by page type:

- **static** — Vite + React SPA on Workers assets. Marketing pages, brand sites, docs.
- **app** — Vite + React + Hono in one Worker, `@cloudflare/vite-plugin`, D1. Anything with data, auth, or an API.
- **next** — Next.js via `@opennextjs/cloudflare`. Content-heavy sites.
- **worker** — TypeScript on Workers, no UI. APIs, MCP servers, cron jobs.

All four share Tailwind v4, shadcn/ui with this kit's variant names, Biome, Vitest, and a single `npm run verify` gate. Page-level pieces (heroes, pricing tables, dashboard shells) install from the registry on top of any base — see the section above. Design rules that apply regardless of base: hit areas at least 24×24px (WCAG 2.2 SC 2.5.8), focused elements never fully hidden under sticky headers (SC 2.4.11), any drag interaction also reachable without dragging (SC 2.5.7).
```

**The exact `CHANGELOG.md` entry.** Insert directly after the intro paragraph ending "uses semantic versioning." and **above** `## [3.0.0] - 2026-07-25`:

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

**The `llms.txt` version line.** It currently reads:

```
Version 3.0.0 (2026-07-25). Requires Baseline 2024 browsers (`light-dark()`, `color-mix()`); consumers on older browsers should pin v2.
```

Change only the version and date; keep the Baseline sentence.

**The `global.css` banner line.** It currently reads `  Version 3.0.0 · 2026-07-25` inside the leading comment block. Change only that line. Note the separator is a middle dot `·`, not a hyphen.
