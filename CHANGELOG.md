# Changelog

All notable changes to this project, the default brand kit for wintongee.com projects.

The format follows Keep a Changelog, and this project uses semantic versioning.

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
