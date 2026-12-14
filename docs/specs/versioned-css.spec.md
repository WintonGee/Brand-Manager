# TASK_SPEC: Publish a major-versioned global.css path

> **Superseded in v4.0.0 (2026-12-13).** `public/v3/global.css` is now tracked and frozen, the build copies `brand/global.css` to `public/v<major>/global.css`, and the unversioned `/global.css` stays on v3 until v4 is promoted; it no longer "always serves the newest major". See `test/frozen-css.test.ts` and CHANGELOG 4.0.0. The text below is the original v3.1 task, kept as history.

    spec_id:   versioned-css
    tier:      2
    est_files: 5

---

## 1. Objective

A build script copies `public/global.css` to `public/v<major>/global.css`, where `<major>` is read from `public/brand.json`'s `version`, so the build emits `dist/v3/global.css`. Consumers can then pin `https://brand.wintongee.com/v3/global.css` and never be restyled by a future major.

## 2. Definition of done

The task is complete when, and only when:

- [ ] `npm test` exits 0
- [ ] `npm run check` exits 0
- [ ] `npm run typecheck` exits 0
- [ ] `npm run verify` exits 0
- [ ] `node scripts/build-versioned-css.mjs` exits 0 and writes `public/v3/global.css`
- [ ] After `npm run build`, the file `dist/v3/global.css` exists and is byte-identical to `public/global.css`
- [ ] `public/v*/` is gitignored — `git status --porcelain` shows no `public/v3/` entry after a build
- [ ] `test/versioned-css.test.ts` exists and all three of its assertions pass

## 3. Target files

| Path (repo-relative) | Action | Purpose |
|---|---|---|
| `scripts/build-versioned-css.mjs` | create | Reads brand.json's major, copies global.css into `public/v<major>/` |
| `test/versioned-css.test.ts` | create | Asserts the copy exists, is byte-identical, and the major is not hardcoded |
| `package.json` | modify | Prepend the script to the `build` command only |
| `.gitignore` | modify | Add `public/v*/` |
| `public/llms.txt` | modify | Replace one sentence in the `global.css` bullet under `## Files` |

**Do not create files outside this table.**

## 4. Required signatures

`scripts/build-versioned-css.mjs` is a side-effecting script with no exports. It must:

- Resolve the repo root relative to its own location via `fileURLToPath(import.meta.url)`, **not** via `process.cwd()`. The test invokes it with an explicit `cwd`, but a `cwd`-dependent script breaks when run from a subdirectory.
- Read `public/brand.json`, take `version.split(".")[0]` as the major.
- `throw new Error(...)` if the major does not match `/^\d+$/`.
- `mkdirSync(outDir, { recursive: true })` then `copyFileSync`.
- `console.log` a one-line confirmation naming the written path.

The exact implementation is given verbatim in §10. Use it.

## 5. Type & data constraints

- Money / dates / IDs: n/a.
- The major is derived at build time from `brand.json`. **Do not hardcode the string `v3` anywhere in the script.** A test asserts the script source does not contain a `v3` literal, because a hardcoded major silently stops versioning at the next release.
- The copy must be byte-identical — use `copyFileSync`, not a read-transform-write. Do not minify, do not rewrite the banner comment, do not normalise line endings.
- `public/v*/` is generated output. It must be gitignored and must never be committed.
- The script must be pure ESM (`.mjs`, `import` syntax). The repo is `"type": "module"`, but the `.mjs` extension is required by the target-file table regardless.

## 6. Patterns to mirror

- `test/tokens-parity.test.ts` — mirror this test file's style: `readFileSync(new URL("../public/...", import.meta.url), "utf8")`, `describe`/`it` imported from `vitest`, no globals.
- `package.json` — the existing `"build": "tsc -b && vite build"`. Prepend to it; do not restructure it into a `prebuild` hook.
- `.gitignore` — the file already uses a `# comment` above grouped entries (see the `# tool caches` group). Match that style.

## 7. Forbidden

- Do **not** modify: `public/global.css`, `public/brand.json`, `biome.json`, `vitest.config.ts`, `CHANGELOG.md`, `registry.json`, anything under `src/`, anything under `dist/`.
- Do **not** bump `brand.json`'s `version`. A later task cuts the release.
- Do **not** add dependencies. Node's built-in `node:fs`, `node:path`, and `node:url` are sufficient. If you believe one is required, stop and say so instead of installing it.
- Do **not** add a `postbuild` step, a `prebuild` hook, or a Vite plugin. One prepended command in `build` is the whole integration.
- Do **not** create a redirect, a `_headers` file, or a `_redirects` file. The versioned path is a real copied file served by the existing `assets` config.
- Do **not** commit `public/v3/`. If it is already tracked when you finish, `git rm --cached` it.
- Do **not** weaken, skip, or delete an existing test.

## 8. Test requirements

Create `test/versioned-css.test.ts` with a `beforeAll` that removes the output directory and then runs the script via `execFileSync("node", ["scripts/build-versioned-css.mjs"], { cwd: root })`, followed by exactly these three assertions:

1. **Happy path** — `public/v3/global.css` exists after the script runs.
2. **Byte-identical** — its contents `===` the contents of `public/global.css`.
3. **No hardcoded major** — the script's own source contains the string `brand.json` and does **not** match `/["'`]v3["'`]/`. This is the assertion that keeps the script honest at the next major bump.

The exact test file is given verbatim in §10. Use it. Write it first, run it to confirm it fails with a non-zero exit from `execFileSync` (the script does not exist yet), then implement.

## 9. Commands — run these verbatim

```bash
# test — this exact string is what the circuit breaker executes
npm run verify

# narrower loop while iterating
npx vitest run test/versioned-css.test.ts

# confirm the build emits the versioned copy
npm run build && ls -l dist/v3/global.css

# confirm the generated dir is ignored
git status --porcelain

# lint
npm run check

# typecheck
npm run typecheck
```

## 10. Context

**`scripts/build-versioned-css.mjs` — use verbatim:**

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

**`test/versioned-css.test.ts` — use verbatim:**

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

**The exact `build` script value after your change:**

```json
    "build": "node scripts/build-versioned-css.mjs && tsc -b && vite build",
```

**The exact `.gitignore` addition:**

```
# generated: major-versioned copy of global.css (scripts/build-versioned-css.mjs)
public/v*/
```

**The `public/llms.txt` edit.** In the `- [global.css](...)` bullet under `## Files`, find the sentence that currently begins:

```
Link it directly in a new project, any stack, framework or none — no build step.
```

Replace that one sentence (keep the rest of the bullet, including the `v3 adds token groups for…` sentence and the font URL, exactly as they are) with:

```
Link it directly in a new project, any stack, framework or none — no build step. Two URLs: `https://brand.wintongee.com/global.css` always serves the newest major, and `https://brand.wintongee.com/v3/global.css` is pinned to v3 and will never change shape. Pin the versioned URL in anything you deploy and won't revisit.
```

**Why the copy lands in `public/` rather than `dist/`:** Vite copies `public/` into `dist/` verbatim during build. Writing to `public/v3/` before `vite build` runs means the versioned file arrives in `dist/` with no Vite config change and no extra asset rule in `wrangler.jsonc`. Writing straight to `dist/` would work for `npm run build` but would be wiped by any `vite build` that runs without the script.

**Biome lints `scripts/**/*.mjs`** (see `biome.json`'s `files.includes`). The script above is already formatted to the repo style: 2-space indent, width 100, double quotes, semicolons. Run `npm run check` and fix any finding rather than adjusting `biome.json`.
