# Changelog

All notable changes to this project, the default brand kit for wintongee.com projects.

The format follows Keep a Changelog, and this project uses semantic versioning.

## [4.1.0] - 2026-12-13

### Changed

- The mark is now a crest: a crowned shield with the initials W and G and two snakes. The `logo-mark-*.png` colorways, favicons other than `favicon-32.png`, app icons, and `og-image.png` use it. `scripts/build-logo.py` cuts them from `brand/crest-source.png`.
- Minimum mark size is 48px. Favicons use only the initials and chevron.

## [4.0.0] - 2026-12-13

A new, original visual identity: deep greens on warm oat surfaces. Pin `/v4/global.css` to adopt it.

### Added

- `/v4/global.css`, built from the new tracked source `brand/global.css`.
- Color ramps `pine` (primary, anchor 700 `#0B5C40`, band 900 `#183A2F`), `leaf` (secondary/accent and success, anchor 600 `#12805A`, tint 100 `#D6ECE1`), `brass` (decorative highlight, anchor 400 `#C2A05C`), and `oat` (oat-toned neutral, 100 `#F3F1EC`, 200 `#EAE6DF`, 950 `#0E1512`).
- Tokens `--color-band`, `--color-band-text`, `--font-accent` (Lora), `--font-label` (Barlow Condensed), and `--press-scale`.
- Logo colorways `logo-mark-leaf.png`, `logo-mark-brass.png`, and `logo-mark-ink.png`.
- Tests that assert WCAG AA for every theme text/background pair in both schemes, check that the CSS ships the theme aliases `brand.json` documents, keep every v3 semantic token and primitive class, and pin the sha256 of the frozen stylesheets.

### Changed

- Fonts: Figtree for display and body (replacing Baloo 2 and Inter), Lora as an accent serif, and Barlow Condensed for labels. JetBrains Mono is unchanged.
- Shape: buttons and badges are full pills, and buttons press to `scale(0.97)` except under reduced motion. Cards use 12px corners with a two-layer `--shadow-md`. The radius scale is now 6/8/12/20px (previously 6/10/16/24px), body text tracks at -0.01em, and badges use uppercase condensed labels.
- Theme aliases: the light theme uses an oat-100 background, white surface, oat-950 text, and a pine-700 primary with white text. The dark theme uses an oat-950 background, oat-900 surface, and a leaf-400 primary with oat-950 text. Accent text in light is leaf-700, because leaf-600 is 4.4:1 on oat-100.
- New marks are `logo-mark-pine.png`, `logo-mark-oat.png`, and `favicon-32-v4.png`. The app icons, `favicon.ico`, `favicon-16.png`, and `og-image.png` were regenerated in place. `logo-mark.png`, `logo-mark-dark.png`, and `favicon-32.png` are unchanged because other sites load them directly.
- `tokens.json` and the `brand-tokens` registry item resolve their semantic colors from `brand.json` `themeAliases` instead of hardcoded ramp steps. `brand-tokens` now points at `/v4/global.css`.
- `.btn-secondary` is now outlined in the primary color, and ghost and secondary hovers tint from the primary, so they work in both themes.
- `.input` borders use oat-500 so the field edge keeps 3:1 contrast (SC 1.4.11).

### Removed

- Ramps `cerulean`, `sky`, `mint`, `slate`, and the `--whisper` literal are not in v4. Consumers that used them directly should map them to `pine`, `leaf`, and `oat`, or stay on v3.

### Unchanged on purpose

- `/v3/global.css` is now a tracked, frozen file rather than a build output. Its sha256 is asserted in a test.
- The unversioned `/global.css` still serves v3 byte for byte, because two apps link it unpinned. It moves to v4 only when v4 is promoted.
- Warning, error, and info colors are unchanged from v3. Info stays blue so it never reads as success.
- Voice and accessibility rules are unchanged.
- The v3 logo colorways stay served at their old URLs, and the cerulean and whisper marks are kept under `/v3/`.

## [3.2.0] - 2026-07-29

### Added

- Four installable registry blocks: `landing-hero`, `stat-row`, `dashboard-shell`, and `data-table`. Each encodes a design or accessibility rule in code rather than in prose — `landing-hero` cannot express two primary CTAs, `stat-row` throws past nine metrics, `dashboard-shell` sets `--scroll-offset` to its topbar height (SC 2.4.11), and `data-table`'s compact density never shrinks hit areas below the 24px floor (SC 2.5.8).
- `r/index.json` — a served index of every registry item, so consumers can discover what exists without guessing names.

### Changed

- `public/r/**` and `registry.json` are now **generated** by `scripts/build-registry.mjs` from sources in `registry/blocks/`, and are gitignored. `brand-tokens`' `cssVars` are derived from `brand.json` instead of hand-copied: the previous release typed nine colour values twice and test-guarded only three of them.
- The build refuses any block file containing a hex literal or an unpinned `global.css` URL. Blocks are copied into consumer repos and may never be revisited, so both are release-blocking rather than review comments.
- `stack.registry` in `brand.json` now points at the index and names every block.
- No token value changed. Every colour scale, semantic hex, font stack, type scale, spacing, radius, and shadow resolves byte-identical to 3.1.0.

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

## [3.0.0] - 2026-07-25

### Added

- Tracking tokens: `--tracking-tight/snug/normal/wide/caps`.
- Fluid display type tokens: `--text-fluid-2xl` through `--text-fluid-5xl`, viewport-interpolated `clamp()` sizes for hero and section headings. Body sizes stay static.
- Motion tokens: `--duration-fast/base/slow` (120/200/320ms) and `--ease-standard/out/in-out`.
- Z-index scale: `--z-dropdown/sticky/overlay/modal/toast` (100–500).
- Focus-ring tokens: `--focus-ring-width`, `--focus-ring-offset`, `--focus-ring-color`, consumed by the shared `:focus-visible` rule.
- Functional colors: `--color-scrim` (overlay backdrop) and `--color-selection-bg` (text selection), derived with `color-mix()` and themed with `light-dark()`, plus a matching `::selection` rule.
- New primitives: `.input`, `.alert` with `.alert-success/warning/error/info`, and `.kbd`.
- This changelog, linked from the kit site's usage section.

### Changed

- Dark mode now resolves through `color-scheme` + `light-dark()` instead of triplicated override blocks. Each theme alias, semantic tint/text pair, and shadow is defined once; `data-theme="light"|"dark"` on `<html>` pins the scheme, and no attribute follows the OS. Resolved values are unchanged in every mode.
- Inter now loads as a variable font with optical sizing (`Inter:opsz,wght@14..32,100..900`). Baloo 2 and JetBrains Mono are unchanged.
- `.btn` transitions consume the motion tokens (`--duration-fast`, `--ease-standard`).
- global.css requires Baseline 2024 browsers (`light-dark()`, `color-mix()`). Pin v2 for older browsers.
- The Tailwind `@theme` bridge covers the new tokens under the same brand- prefix.
- No existing token value changed: all color scales, semantic hexes, font stacks, type scale, spacing, radius, and shadow definitions resolve byte-identical.
