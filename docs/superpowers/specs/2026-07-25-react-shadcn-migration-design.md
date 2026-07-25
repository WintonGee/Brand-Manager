# React + shadcn/ui migration — design

## Context

Brand-Manager currently serves a single static page (`public/index.html` +
`site.css` + `site.js`) as the "Brand Kit" — a design-token reference for
`wintongee.com` projects — deployed via Cloudflare Workers static assets
(`wrangler.jsonc`, `assets.directory: "./public"`).

Critically, `public/` is not just this page's source: `brand.json` documents
that `global.css`, `brand.json` itself, and `llms.txt` are meant to be linked
directly by *other* projects as zero-build drop-in files
(`"instructions": "Link global.css directly in any new project... No build
step or npm install required."`). Any migration must not turn these into
build artifacts of an opaque bundler.

Goal: migrate the page to React + Tailwind + shadcn/ui, and make this repo a
clean reference implementation other wintongee.com projects can copy the
pattern from — while keeping the drop-in files exactly as they are today.

## Approach

Vite + React + TypeScript + Tailwind v4 + shadcn/ui, deployed unchanged via
Cloudflare Workers static assets (just repointed at the build output).

Rejected alternatives:
- **Next.js (static export)**: no routing/SSR/data-fetching need exists;
  the framework's opinions would be dead weight for a single static page.
- **Astro + React islands**: genuinely strong fit for *this* content-heavy
  page (ships zero JS by default), but a different mental model than a
  general-purpose React app template, which is the actual goal.

## File layout

```
Brand-Manager/
  index.html                 # Vite entry — page shell, mounts React
  src/
    main.tsx
    App.tsx                  # thin orchestrator
    components/
      ui/                    # shadcn primitives (Button, Card, Badge, ...)
      brand/                 # page sections: Header, ThemeToggle,
                              #   ColorSwatchGrid, TypeScale, SpacingScale,
                              #   VoiceSection, CopyButton
    lib/
      utils.ts               # shadcn's cn() helper
      use-theme.ts            # port of site.js theme-toggle logic
  public/                    # UNTOUCHED drop-in files, copied verbatim by Vite
    global.css               # stays hand-authored, still the token source of truth
    brand.json
    llms.txt
    favicon*, logo-mark-*.png, site.webmanifest, robots.txt, sitemap.xml, 404.html
  vite.config.ts
  tsconfig.json
  package.json
  wrangler.jsonc              # assets.directory: "./dist" (was "./public")
```

`site.css` and `site.js` are retired. Their logic moves into React:
`ThemeToggle` and `CopyButton` components, Tailwind utilities for styling
that `site.css` used to provide.

Vite's `publicDir` convention (default: `public/`) copies its contents to
the build output verbatim, untouched by the bundler — this is exactly the
guarantee the drop-in files need, with no extra tooling.

## Token bridge

The app imports `public/global.css` directly as its base stylesheet.
Tailwind v4's CSS-first `@theme` config maps utility names to the *existing*
custom properties rather than restating hex values. Note: Tailwind's
`@theme` block declares its own `:root`-scoped custom properties at build
time — reusing the exact same property name as `global.css` (e.g.
`--color-primary: var(--color-primary)`) is a self-reference and resolves
to nothing. The `@theme` names must reference, not shadow, the source
properties:

```css
@import "./global.css";

@theme {
  --color-brand-primary: var(--color-primary);   /* from global.css */
  --color-brand-cerulean-600: var(--cerulean-600);
  /* ...etc for every scale already defined in global.css */
}
```

producing utilities like `bg-brand-primary`. (The exact naming scheme —
this prefixed form vs. Tailwind arbitrary-value syntax like
`bg-[var(--color-primary)]` throughout — is an implementation detail for
the plan to settle, not a design constraint.) Either way, `.btn-primary` in
a plain HTML page someone else builds still resolves to the same
`global.css` value — one source of truth.

shadcn is initialized via `npx shadcn init`; its `components.json` theme
variables (`--background`, `--foreground`, `--primary`, `--border`, ...) are
aliased to the brand's existing theme aliases (`--color-bg`, `--color-text`,
`--color-primary`, `--color-border`) instead of shadcn's own defaults, so
`npx shadcn add button` produces an already-on-brand component with no
manual recoloring.

Radix is not a separate decision: shadcn/ui components *are* Radix
primitives (accessible, unstyled behavior) with Tailwind styling copied into
the repo as owned code. `npx shadcn add <component>` pulls in the relevant
`@radix-ui/react-*` package automatically.

## Dark mode

Unchanged mechanism: `data-theme="dark"|"light"` attribute on `<html>`, set
by the existing auto → light → dark cycle, persisted to `localStorage`. The
FOUC-prevention inline script in `index.html`'s `<head>` is carried over
as-is.

Tailwind v4's custom dark variant is wired to the existing attribute instead
of the class-based convention shadcn's own docs default to:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

## Components

Color swatches, type scale, spacing scale, and voice sections become small
presentational components under `src/components/brand/`. The hand-rolled
`.btn` / `.card` / `.badge` CSS classes in `global.css` are replaced in the
React app by shadcn `Button` / `Card` / `Badge` (customized via the token
bridge above) — adopting shadcn as the actual default is the point of this
migration. `global.css`'s `.btn`/`.card`/`.badge` classes stay in place
for non-React consumers of the drop-in file; the React app just no longer
uses them itself.

## Animation

Out of scope. Current animation needs (hover states, copy-flash feedback)
are covered by Tailwind's `transition-*` utilities. `motion.dev` is not
added to the stack now — revisit in a future project that actually needs
orchestrated or gesture-driven animation, rather than adding a dependency
this page doesn't exercise.

## Build & deploy

`npm run build` (Vite → `dist/`, `public/` copied verbatim) then
`wrangler deploy`. No change to custom domain routing in `wrangler.jsonc`
beyond `assets.directory` moving from `./public` to `./dist`.

## Testing

No test suite exists today. This is a static reference/token-display page
with no business logic — build-passes plus a manual visual/theme-toggle
check is sufficient. Not introducing a test framework for this migration.
