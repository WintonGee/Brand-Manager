# Registry Blocks Implementation Plan

> **For agentic workers:** Each task below is one dispatch unit. Implement via `tier2 docs/specs/<slug>.spec.md`. Verbatim file contents live in the **specs**, not here.

**Goal:** Turn the brand kit's registry from one hand-authored theme item into a generated set of installable page-level blocks, so `npx shadcn add https://brand.wintongee.com/r/dashboard-shell.json` drops a brand-correct, WCAG 2.2-correct component into any project.

**Architecture:** Block sources live in `registry/blocks/<name>/` as real `.tsx` files plus a `meta.json`. A build script reads them and emits `public/r/<name>.json` with file contents inlined, and rewrites `registry.json`'s item list. `public/r/brand-tokens.json` becomes **generated from `brand.json`** too, closing the hand-copied-hex risk flagged in Plan 1's self-review. Nothing under `public/r/` is hand-edited after this plan.

**Tech Stack:** Node scripts (`.mjs`, built-ins only), React 18 + TypeScript source for blocks, Tailwind v4 utility classes bridged to brand tokens, Biome 2.5.3, Vitest 3.

## Global Constraints

- **`public/r/**` is generated output** after Task 1. It is gitignored and never hand-edited. `registry/blocks/**` is the source.
- **No brand hex, font stack, radius, or spacing literal** in any block source. Blocks use the `brand-` prefixed Tailwind utilities from the `@theme` bridge, or raw `var(--token)` in a `style` attribute where a utility does not exist. A test fails the build on a `#rrggbb` in `registry/**`.
- **Every block declares `registryDependencies: ["https://brand.wintongee.com/r/brand-tokens.json"]`**, so installing any block also installs the tokens it needs.
- **Every block is `type: "registry:block"`** with `files[].target` set, so shadcn knows where to write it.
- **WCAG 2.2 is enforced per block, not documented:** any block with a sticky header must override `--scroll-offset` (SC 2.4.11); any interactive target must be at least `var(--target-min)` (SC 2.5.8); any drag affordance must have a single-pointer alternative (SC 2.5.7). A test asserts the sticky-header block sets `--scroll-offset`.
- **Blocks are copied into consumers' repos and may never be revisited.** Every brand URL inside a block must be the pinned `/v3/` major.
- Blocks import React and `clsx` only. No Radix, no shadcn `ui/` primitives, no icon library, no chart library. A block that needs a dependency the consumer does not have is a block that fails to install.
- Do **not** bump `brand.json`'s `version` until the final task.
- Do **not** add CI or npm publishing.

**Preconditions:** Brand-Manager on `main`, clean, 32 tests green, v3.1.0 deployed. Branch with `git checkout -b temp/agent-registry-blocks`. Dispatch with `--setup 'npm ci --no-audit --no-fund'`.

---

### Task 1: The registry generator

Main-thread unit: it changes the contract every later unit depends on, and it must exist before a block can be authored.

**Files:**
- Create: `scripts/build-registry.mjs`
- Create: `registry/blocks/brand-tokens/meta.json` (the theme item, now generated)
- Create: `test/registry-build.test.ts`
- Modify: `package.json` (build chain), `.gitignore` (`public/r/`), `registry.json` → generated
- Delete: `public/r/brand-tokens.json` from git (becomes generated)

**Interfaces:**
- Produces: `node scripts/build-registry.mjs` writing `public/r/*.json` and `registry.json`. Every later task adds a directory under `registry/blocks/` and runs it.

`meta.json` contract:

```jsonc
{
  "type": "registry:theme" | "registry:block",
  "title": "string",
  "description": "string",
  "dependencies": ["npm-package"],          // optional, default []
  "registryDependencies": ["url"],          // optional; blocks get brand-tokens injected
  "files": [                                 // omit for a theme item
    { "path": "DashboardShell.tsx", "target": "components/brand/DashboardShell.tsx" }
  ],
  "cssVars": { }                             // optional; brand-tokens generates its own
}
```

The generator derives `brand-tokens`' `cssVars` from `brand.json` rather than reading them from `meta.json`, which is the whole point: **no hex is ever typed twice.**

---

### Task 2: `landing-hero` and `stat-row`

Dispatch spec: `docs/specs/blocks-landing.spec.md`. Two blocks, one unit — they share no code but are both simple, presentational, and reviewed the same way.

- **`landing-hero`** — the above-the-fold hierarchy from the design research: one benefit-led headline, one subheadline adding specificity, exactly one primary CTA, optional secondary. Props: `headline`, `subheadline`, `primaryCta: {label, href}`, `secondaryCta?`. Renders one `<h1>`.
- **`stat-row`** — a KPI row honouring the dashboard research: accepts 1–9 items and **throws in development if given more than 9**, because past ~9 metrics readers stop scanning. Props: `items: {label, value, hint?}[]`. Values render in `--font-mono`.

---

### Task 3: `dashboard-shell` and `data-table`

Dispatch spec: `docs/specs/blocks-dashboard.spec.md`. These two are the ones with real accessibility teeth.

- **`dashboard-shell`** — sidebar + sticky topbar + content slot. **Must set `--scroll-offset` to its own topbar height** on the scroll container, which is the concrete SC 2.4.11 fix; a sticky topbar without it hides focused elements. Sidebar nav is a real `<nav>` with an accessible name; the mobile toggle is a `<button>`, never a div.
- **`data-table`** — a semantic `<table>` with `<caption>`, `<th scope>`, and a `density` prop (`"comfortable" | "compact"`). **Compact must not shrink interactive targets below `var(--target-min)`** — the SC 2.5.8 collision I flagged during the design research. Sortable columns are `<button>`s inside `<th>`, so sorting is keyboard-reachable and needs no drag (SC 2.5.7).

---

### Task 4: Release

- [ ] **Step 1: Regenerate and verify**

```bash
npm run build && npm run verify
node -e "
const fs=require('node:fs');
const reg=JSON.parse(fs.readFileSync('registry.json','utf8'));
console.log('items:', reg.items.map(i=>i.name).join(', '));
for (const i of reg.items) {
  const item=JSON.parse(fs.readFileSync('public/r/'+i.name+'.json','utf8'));
  const files=(item.files??[]).length;
  console.log('  '+i.name, item.type, files+' files', 'deps='+JSON.stringify(item.dependencies??[]));
}
"
```

Expected: five items — `brand-tokens`, `landing-hero`, `stat-row`, `dashboard-shell`, `data-table`.

- [ ] **Step 2: Bump to 3.2.0 and changelog**

Minor bump: purely additive. Update `brand.json` `version`/`lastUpdated`, the `global.css` banner, and the `llms.txt` version line together — the parity test asserts they agree.

- [ ] **Step 3: Document the blocks in `llms.txt`**

Extend the "Installing brand pieces into an existing project" section with the block list and one install line per block.

- [ ] **Step 4: Deploy and verify live**

```bash
npm run deploy
for n in brand-tokens landing-hero stat-row dashboard-shell data-table; do
  echo -n "$n: "; curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "https://brand.wintongee.com/r/$n.json"
done
```

---

## Self-Review

**Closes a known risk.** Plan 1's self-review said: "if Plan 4 adds more items with more `cssVars`, generate the registry items from `brand.json` instead. Two hand-copied items is tolerable; ten is not." Task 1 does exactly that, and deletes the hand-authored `brand-tokens.json` in the process.

**Design research becomes executable.** The landing hierarchy, the 5–9 metric ceiling, the 24px compact-density floor, and the sticky-header scroll offset were all findings in the earlier research. Here each becomes a prop constraint, a thrown error, or a test — not a paragraph in a doc nobody reads.

**Applying Plan 2's post-mortem.** Contents live in specs. Task 1 is main-thread because it defines the contract the dispatched units consume, mirroring the bootstrapping exception used in both earlier plans.

**Risk.** Blocks are React 18 source in a repo on React 18, but they install into projects on React 19. The two are compatible for presentational components with no lifecycle tricks, which is why blocks are restricted to props-in/markup-out with no `useEffect`. If a block ever needs effects or refs, that restriction needs revisiting.
