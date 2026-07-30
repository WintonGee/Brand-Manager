# TASK_SPEC: Add WCAG 2.2 target-size and scroll-offset tokens

    spec_id:   wcag-tokens
    tier:      2
    est_files: 3

---

## 1. Objective

`public/global.css` and `public/brand.json` gain hit-area tokens (`--target-min`, `--target-min-comfortable`) and a sticky-header scroll offset (`--scroll-offset`), wired into the global reset and the `.btn` primitive. After this change the kit satisfies WCAG 2.2 SC 2.5.8 and SC 2.4.11 at the token level.

## 2. Definition of done

The task is complete when, and only when:

- [ ] `npm test` exits 0
- [ ] `npm run check` exits 0
- [ ] `npm run typecheck` exits 0
- [ ] `npm run verify` exits 0
- [ ] `test/wcag-tokens.test.ts` exists and all six of its assertions pass
- [ ] The four pre-existing assertions in `test/tokens-parity.test.ts` still pass
- [ ] No color, spacing, radius, shadow, or type-scale **value** in `public/brand.json` differs from its current value

## 3. Target files

| Path (repo-relative) | Action | Purpose |
|---|---|---|
| `test/wcag-tokens.test.ts` | create | Asserts the six token/rule facts below |
| `public/global.css` | modify | Add token block in `:root`; add `html`/`:target`/`:focus-visible` scroll rules; add two declarations to `.btn` |
| `public/brand.json` | modify | Add one new top-level `a11y` key |

**Do not create files outside this table.**

## 4. Required signatures

No TypeScript API. The contract is the exact CSS custom-property names and the exact `brand.json` shape:

```css
/* public/global.css — inside :root */
--target-min: 24px;
--target-min-comfortable: 44px;
--scroll-offset: var(--space-16);
```

```json
// public/brand.json — new top-level key, placed immediately after "focusRing"
"a11y": {
  "targetMin": "24px",
  "targetMinComfortable": "44px",
  "scrollOffset": "var(--space-16)",
  "criteria": [
    "2.5.8 Target Size (Minimum)",
    "2.4.11 Focus Not Obscured (Minimum)",
    "2.4.13 Focus Appearance"
  ],
  "note": "<the exact string given in §10>"
}
```

Property names are load-bearing: a later task reads `brand.a11y.targetMin` and `brand.a11y.targetMinComfortable` and emits them as design tokens. Do not rename them, do not nest them differently, do not change `"24px"` to `24`.

## 5. Type & data constraints

- Money / dates / IDs: n/a.
- `targetMin` and `targetMinComfortable` are strings with an explicit `px` unit (`"24px"`, not `24`). A downstream parser regexes `/^(-?[\d.]+)(px|rem)$/` against them and throws on anything else.
- `scrollOffset` is a CSS `var()` reference string, not a length.
- `criteria` is an array of strings and must contain at least the two AA criteria `"2.5.8 Target Size (Minimum)"` and `"2.4.11 Focus Not Obscured (Minimum)"`, spelled exactly that way.
- `brand.json` must remain valid JSON with no trailing commas and 2-space indent, matching the existing file.
- Do **not** bump `brand.json`'s `version` or `lastUpdated`, and do **not** touch `CHANGELOG.md`. A later task cuts the release covering this change. The parity test asserts `brand.json`'s version matches the `global.css` banner, so bumping one without the other fails the gate.

## 6. Patterns to mirror

Read these first.

- `public/global.css` — locate the existing `--focus-ring-width` / `--focus-ring-offset` / `--focus-ring-color` declarations inside `:root` (find with `grep -n 'focus-ring' public/global.css`). Insert the new token block immediately after them, using the same `/* ---- Section name ---- */` comment style already used for `/* ---- Cerulean (primary) ---- */`.
- `public/global.css` — the existing `:focus-visible` rule. Add the new scroll rules directly after it.
- `public/global.css` — the existing `.btn` rule. Add two declarations to it and keep every existing declaration untouched.
- `public/brand.json:203-206` — the `focusRing` object. Match its formatting and its use of a `"note"` field for constraints the values cannot express.
- `test/tokens-parity.test.ts` — mirror this test file's style exactly: `readFileSync(new URL("../public/...", import.meta.url), "utf8")` at module scope, `describe`/`it` from `vitest`, no test framework globals.

## 7. Forbidden

- Do **not** modify: `package.json`, `biome.json`, `vitest.config.ts`, `CHANGELOG.md`, `public/llms.txt`, `registry.json`, anything under `src/`, anything under `dist/`, anything under `scripts/`.
- Do **not** add dependencies. If you believe one is required, stop and say so instead of installing it.
- Do **not** change any existing token value in `global.css` or `brand.json`. This task is purely additive.
- Do **not** edit or weaken `test/tokens-parity.test.ts`.
- Do **not** weaken, skip, or delete an existing test.
- Do **not** add a `tailwind.config.js` or touch `src/index.css`'s `@theme` block — bridging these tokens into Tailwind is a later task.

## 8. Test requirements

Create `test/wcag-tokens.test.ts` with exactly these six assertions:

1. **Target-size floor** — `global.css` matches `/--target-min:\s*24px\s*;/` and `brand.a11y.targetMin === "24px"`.
2. **Comfortable size** — `global.css` matches `/--target-min-comfortable:\s*44px\s*;/`, and `parseInt(brand.a11y.targetMinComfortable) >= parseInt(brand.a11y.targetMin)`.
3. **Scroll offset declared** — `global.css` matches `/--scroll-offset:/` and `brand.a11y.scrollOffset` is truthy.
4. **Scroll offset applied** — `global.css` matches `/scroll-margin-block-start:\s*var\(--scroll-offset\)/`.
5. **Button meets the minimum** — `global.css` matches `/min-height:\s*var\(--target-min-comfortable\)/`.
6. **Criteria named** — `brand.a11y.criteria` contains both `"2.5.8 Target Size (Minimum)"` and `"2.4.11 Focus Not Obscured (Minimum)"`.

Write the test first and run it to confirm it fails (it will throw `TypeError` reading `brand.a11y.targetMin` because `a11y` does not exist yet), then implement.

Follow the existing test style at `test/tokens-parity.test.ts`.

## 9. Commands — run these verbatim

```bash
# test — this exact string is what the circuit breaker executes
npm run verify

# narrower loop while iterating
npx vitest run test/wcag-tokens.test.ts

# lint
npm run check

# typecheck
npm run typecheck
```

## 10. Context

**The exact `note` string for the `a11y` object** — use verbatim:

```
targetMin is the WCAG 2.2 AA floor (24x24 CSS px) for dense UI; targetMinComfortable is the default for standalone controls. scrollOffset is consumed by html { scroll-padding-block-start } and :focus-visible { scroll-margin-block-start } so a focused element is never fully obscured by a sticky header — layouts with their own sticky header must override it. SC 2.5.7 Dragging Movements is not a token: any block offering a drag interaction must also offer a single-pointer path, enforced by review.
```

**The exact CSS to add after the `:focus-visible` rule:**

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

**The exact two declarations to add to `.btn`:**

```css
  min-height: var(--target-min-comfortable);
  min-width: var(--target-min);
```

**The exact token block to add to `:root`, including comments:**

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

**Why `--space-16` and not a literal:** `global.css` already defines `--space-16: 4rem` in its spacing scale. Referencing the existing token keeps the offset on the 4px grid and avoids authoring a new magic number. `--space-16` is declared earlier in `:root` than the insertion point, so the reference resolves.

**Do not add `min-height` to `.badge` or `.input`.** `.badge` is not an interactive target, and `.input` sizing is a separate change with its own layout consequences. Scope is `.btn` only.
