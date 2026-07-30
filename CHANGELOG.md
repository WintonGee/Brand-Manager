# Changelog

All notable changes to this project, the default brand kit for wintongee.com projects.

The format follows Keep a Changelog, and this project uses semantic versioning.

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
