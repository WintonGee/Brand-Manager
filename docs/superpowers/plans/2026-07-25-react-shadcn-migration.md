# React + shadcn/ui Migration Implementation Plan

> **For agentic workers:** Each task below is one dispatch unit. Implement task-by-task via `codex-execution`, or in the main thread for units too small to dispatch. Every unit passes the `verifier` gate before merge. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the Brand-Manager static site (`public/index.html` + `site.css` + `site.js`) to a Vite + React + TypeScript + Tailwind v4 + shadcn/ui app, while keeping `global.css`, `brand.json`, and `llms.txt` as untouched, hand-authored drop-in files served verbatim, and deploying the result via the same Cloudflare Workers static-assets mechanism the site already uses.

**Architecture:** Vite's `publicDir` (`public/`) copies its contents to the build output verbatim — exactly the guarantee the drop-in files need. The React app imports `public/global.css` directly as its base stylesheet; Tailwind's `@theme` block maps utility names to `global.css`'s existing custom properties instead of restating values. shadcn-pattern primitives (Button, Badge, Card — Radix + `class-variance-authority` + Tailwind, copied into the repo as owned code) replace `global.css`'s hand-rolled `.btn`/`.badge`/`.card` classes inside the React app only; those classes stay in `global.css` untouched for non-React consumers. `site.css`'s remaining page-specific styling (layout, swatches, hero, etc.) is redistributed into small CSS files colocated with the React component that uses it — ported as-is, not rewritten into Tailwind utility soup, since it already works and a wholesale rewrite would be pure mechanical risk with no benefit.

**Tech Stack:** Vite 5, React 18, TypeScript 5, Tailwind CSS v4 (`@tailwindcss/vite`), `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`. Deployed via Cloudflare Workers static assets (`wrangler.jsonc`).

## Global Constraints

- `public/global.css`, `public/brand.json`, and `public/llms.txt` must remain byte-identical, hand-authored files — never generated or modified by the build. (Spec: "Token bridge")
- Tailwind's `@theme` tokens must **reference** `global.css`'s existing custom properties (`var(--color-primary)`, etc.), never redeclare the same property name (self-reference bug) or restate hex values. (Spec: "Token bridge")
- Dark mode stays attribute-based: `data-theme="dark"|"light"` on `<html>`, set by the existing auto → light → dark cycle, persisted to `localStorage` under the key `brand-theme`. The FOUC-prevention inline `<script>` in `<head>` is preserved verbatim. (Spec: "Dark mode")
- `global.css`'s hand-rolled `.btn` / `.card` / `.badge` classes stay in the file, untouched, for non-React consumers. The React app uses shadcn-pattern `Button` / `Card` / `Badge` components instead of those classes. (Spec: "Components")
- No test framework is introduced. Verification is TypeScript compilation (`tsc`, wired into `npm run build`) plus manual browser checks via `npm run dev`. (Spec: "Testing")
- Radix is not a separate dependency decision — it arrives automatically via the shadcn-pattern components. Motion/animation libraries are explicitly out of scope; all animation stays CSS transitions. (Spec: "Radix"/"Animation")
- `public/` must never contain an `index.html` once the Vite app entry exists at the repo root — Vite's `publicDir` copy-verbatim behavior collides with its own generated `dist/index.html` if one exists in `public/`. This is not stated in the spec directly; it is a Vite mechanics constraint the spec's file layout implies but doesn't spell out.
- Do not run `wrangler deploy` as part of this plan — it publishes to the live custom domain `brand.wintongee.com` and requires explicit user confirmation outside this plan's scope.

---

### Task 1: Project scaffold (Vite + React + TypeScript)

**Files:**
- Modify: `.gitignore`
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html` (repo root), `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`
- Delete: `public/index.html`, `public/site.css`, `public/site.js`

**Interfaces:**
- Consumes: nothing (first task)
- Produces: a booting Vite dev server and `npm run build` pipeline. `src/App.tsx` exports a default `App` component every later task's final assembly (Task 15) will replace. Path alias `@/*` → `src/*` is available to all later tasks (configured here, used starting Task 3).

- [ ] **Step 1: Commit the existing static site as a pre-migration baseline**

The repo has no commits touching `public/`, `wrangler.jsonc`, or `.gitignore` yet — commit them as-is first so the migration has a real diff in history instead of the React app appearing to be the initial state.

```bash
git add public wrangler.jsonc .gitignore
git commit -m "Add existing static Brand Kit site (pre-migration baseline)"
```

Expected: commit succeeds, `git status` shows a clean tree except for the untouched `docs/` spec from the prior commit.

- [ ] **Step 2: Add `dist/` to `.gitignore`**

Read the current file first, then add the build output directory alongside the existing ignores:

```
.wrangler/
node_modules/
dist/
.DS_Store
```

- [ ] **Step 3: Create `package.json`**

```json
{
  "name": "brand-kit",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "~5.6.3",
    "vite": "^5.4.11"
  }
}
```

- [ ] **Step 4: Create `vite.config.ts` with the `@/*` path alias**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 5: Create `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`**

`tsconfig.json`:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`tsconfig.app.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

`tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 6: Delete the old static entry files**

These are fully superseded by the root `index.html` (next step) and the React components built in Tasks 4–14. They must go now, not later — if `public/index.html` coexists with the root `index.html`, Vite's `publicDir` copy-verbatim step collides with its own generated `dist/index.html` on every build from here on.

```bash
git rm public/index.html public/site.css public/site.js
```

- [ ] **Step 7: Create the root `index.html` (Vite entry)**

All `<head>` meta/SEO/favicon/font tags carry over unchanged from the old `public/index.html`. The `<link rel="stylesheet" href="/site.css">` tag is dropped (retired). The `<link rel="stylesheet" href="/global.css">` tag is also dropped here — Task 2 makes the bundled app import `global.css` directly, so a separate `<link>` would double-load it.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Winton Gee — Brand Kit</title>
  <meta name="description" content="Design system and brand voice for Winton Gee's personal software projects: colors, type, spacing, and voice, readable by humans and LLM agents alike." />
  <meta name="theme-color" content="#007BA7" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="canonical" href="https://brand.wintongee.com/" />

  <meta property="og:title" content="Winton Gee — Brand Kit" />
  <meta property="og:description" content="Cerulean-blue design system and brand voice: colors, type, spacing, and tone for every wintongee.com project." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://brand.wintongee.com/" />
  <meta property="og:image" content="https://brand.wintongee.com/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Winton Gee — Brand Kit" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Winton Gee — Brand Kit" />
  <meta name="twitter:description" content="Cerulean-blue design system and brand voice: colors, type, spacing, and tone for every wintongee.com project." />
  <meta name="twitter:image" content="https://brand.wintongee.com/og-image.png" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

  <script>
    (function () {
      try {
        var t = localStorage.getItem("brand-theme");
        if (t === "light" || t === "dark") {
          document.documentElement.setAttribute("data-theme", t);
        }
      } catch (e) {}
    })();
  </script>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 8: Create `src/vite-env.d.ts`, `src/App.tsx`, `src/main.tsx`**

`src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

`src/App.tsx` (placeholder — replaced in Task 15):

```tsx
function App() {
  return <p>Brand Kit — scaffold OK</p>;
}

export default App;
```

`src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 9: Install dependencies**

```bash
npm install
```

Expected: installs succeed, `package-lock.json` and `node_modules/` are created.

- [ ] **Step 10: Verify the build pipeline and the drop-in-file guarantee**

```bash
npm run build
diff public/global.css dist/global.css
diff public/brand.json dist/brand.json
diff public/llms.txt dist/llms.txt
```

Expected: `npm run build` succeeds with no TypeScript errors and emits `dist/index.html` plus `dist/assets/*.js`. Each `diff` prints nothing — the drop-in files are byte-identical in the build output.

- [ ] **Step 11: Manual check — dev server boots**

Run `npm run dev`, open the printed local URL in a browser, confirm the page renders "Brand Kit — scaffold OK" with no console errors. Stop the dev server.

- [ ] **Step 12: Commit**

```bash
git add .gitignore package.json package-lock.json vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json index.html src
git commit -m "Scaffold Vite + React + TypeScript project"
```

---

### Task 2: Tailwind v4 token bridge

**Files:**
- Create: `src/index.css`
- Modify: `vite.config.ts`, `src/main.tsx`, `package.json`

**Interfaces:**
- Consumes: `public/global.css`'s custom properties (`--color-*`, `--cerulean-*`, `--sky-*`, `--mint-*`, `--slate-*`, `--success-*`, `--warning-*`, `--error-*`, `--info-*`, `--space-*`, `--radius-*`, `--text-*`, spacing/typography scale — all defined in Task 1's untouched `public/global.css`).
- Produces: Tailwind utility classes prefixed `brand-` (e.g. `bg-brand-primary`, `text-brand-text-muted`, `border-brand-border-strong`, `rounded-brand-md`, `rounded-brand-full`) that later tasks (3, 7–14) use. A `dark:` variant keyed to `[data-theme="dark"]` (not the class-based convention). Shared `.section`, `.section-head`, `.chip` CSS classes used by 8 later section components.

- [ ] **Step 1: Install Tailwind v4**

```bash
npm install -D tailwindcss @tailwindcss/vite
```

- [ ] **Step 2: Add the Tailwind plugin to `vite.config.ts`**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 3: Create `src/index.css`**

`global.css` is imported inside `layer(base)` — without this, its plain (unlayered) CSS rules would beat Tailwind's own layered utilities in the cascade regardless of source order, silently breaking utility classes like `bg-brand-primary`.

```css
@import "tailwindcss";
@import "../public/global.css" layer(base);

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

@theme {
  --color-brand-bg: var(--color-bg);
  --color-brand-surface: var(--color-surface);
  --color-brand-text: var(--color-text);
  --color-brand-text-muted: var(--color-text-muted);
  --color-brand-border: var(--color-border);
  --color-brand-border-strong: var(--color-border-strong);
  --color-brand-primary: var(--color-primary);
  --color-brand-primary-hover: var(--color-primary-hover);
  --color-brand-primary-text: var(--color-primary-text);
  --color-brand-accent: var(--color-accent);
  --color-brand-accent-hover: var(--color-accent-hover);
  --color-brand-cerulean-100: var(--cerulean-100);
  --color-brand-slate-100: var(--slate-100);
  --color-brand-slate-700: var(--slate-700);
  --color-brand-success-100: var(--success-100);
  --color-brand-success-700: var(--success-700);
  --color-brand-warning-100: var(--warning-100);
  --color-brand-warning-700: var(--warning-700);
  --color-brand-error-100: var(--error-100);
  --color-brand-error-700: var(--error-700);
  --color-brand-info-100: var(--info-100);
  --color-brand-info-700: var(--info-700);
  --radius-brand-md: var(--radius-md);
  --radius-brand-full: var(--radius-full);
}

body {
  overflow-x: hidden;
}

.section {
  padding-block: var(--space-16);
  border-bottom: 1px solid var(--color-border);
}

.section-head {
  margin-bottom: var(--space-8);
}

.section-head h2 {
  font-size: var(--text-3xl);
}

.section-head p {
  margin-top: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-base);
  max-width: 60ch;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
  text-decoration: none;
  color: var(--color-text);
  background: var(--color-surface);
  transition: border-color 0.15s ease, color 0.15s ease;
}
.chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.chip strong {
  color: var(--color-primary);
}
```

- [ ] **Step 4: Import the stylesheet in `src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 5: Verify the token bridge compiles and resolves real values**

```bash
npm run build
grep -l "007BA7" dist/assets/*.css
```

Expected: build succeeds; the `grep` finds the brand's cerulean-600 hex inside the generated CSS bundle, proving `global.css`'s values flowed through the `@theme` bridge.

- [ ] **Step 6: Manual check**

Run `npm run dev`, open the page in a browser, open devtools, and confirm `getComputedStyle(document.documentElement).getPropertyValue('--color-primary')` returns `#007BA7` (or the dark-mode equivalent if the OS is in dark mode). Confirm no console errors.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vite.config.ts src/index.css src/main.tsx
git commit -m "Add Tailwind v4 token bridge referencing global.css"
```

---

### Task 3: shadcn-pattern UI primitives (Button, Badge, Card)

**Files:**
- Create: `src/lib/utils.ts`, `src/components/ui/button.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/card.tsx`
- Modify: `package.json`

**Interfaces:**
- Consumes: `cn` helper (this task, `src/lib/utils.ts`), `brand-*` Tailwind tokens from Task 2.
- Produces: `Button` (props: `variant?: "primary" | "secondary" | "ghost"`, plus all native `<button>` props, `asChild?: boolean`) from `@/components/ui/button`. `Badge` (props: `variant?: "neutral" | "success" | "warning" | "error" | "info"`, plus native `<span>` props) from `@/components/ui/badge`. `Card` (forwards all native `<div>` props) from `@/components/ui/card`. Used by Tasks 8, 10, 12, 13.

- [ ] **Step 1: Install dependencies**

```bash
npm install class-variance-authority clsx tailwind-merge @radix-ui/react-slot
```

- [ ] **Step 2: Create `src/lib/utils.ts`**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: Create `src/components/ui/button.tsx`**

Variant names (`primary`/`secondary`/`ghost`) and their visual treatment match `global.css`'s existing `.btn-primary`/`.btn-secondary`/`.btn-ghost` exactly, rather than shadcn's stock `default`/`outline` naming — this is the brand's existing vocabulary.

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center gap-2 font-sans text-sm font-semibold leading-none px-5 py-3 rounded-brand-md border border-transparent cursor-pointer no-underline transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-brand-primary text-brand-primary-text hover:bg-brand-primary-hover",
        secondary:
          "bg-transparent text-brand-text border-brand-border-strong hover:border-brand-primary hover:text-brand-primary",
        ghost: "bg-transparent text-brand-primary hover:bg-brand-cerulean-100",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

- [ ] **Step 4: Create `src/components/ui/badge.tsx`**

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 font-mono text-xs font-medium px-3 py-1 rounded-brand-full",
  {
    variants: {
      variant: {
        neutral: "bg-brand-slate-100 text-brand-slate-700",
        success: "bg-brand-success-100 text-brand-success-700",
        warning: "bg-brand-warning-100 text-brand-warning-700",
        error: "bg-brand-error-100 text-brand-error-700",
        info: "bg-brand-info-100 text-brand-info-700",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

export { Badge, badgeVariants };
```

- [ ] **Step 5: Create `src/components/ui/card.tsx`**

`radius-lg` and `shadow-sm` aren't in the `brand-*` @theme set from Task 2 (nothing else needs them as utilities), so this uses Tailwind's arbitrary-value syntax to reference the raw `global.css` custom properties directly.

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "bg-brand-surface border border-brand-border rounded-[var(--radius-lg)] p-6 shadow-[var(--shadow-sm)]",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

export { Card };
```

- [ ] **Step 6: Verify**

```bash
npm run build
```

Expected: succeeds with no TypeScript errors (the three new files aren't imported anywhere yet, so this mainly confirms they type-check standalone — `tsc` still checks unreferenced files under `include: ["src"]`).

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/lib src/components/ui
git commit -m "Add shadcn-pattern Button, Badge, Card primitives"
```

---

### Task 4: Theme hook and ThemeToggle component

**Files:**
- Create: `src/hooks/use-theme.ts`, `src/components/brand/ThemeToggle.tsx`, `src/components/brand/ThemeToggle.css`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the project scaffold.
- Produces: `useTheme()` hook returning `{ mode: "auto" | "light" | "dark", resolved: "light" | "dark", cycle: () => void }` from `@/hooks/use-theme`. `ThemeToggle` component (no props) from `./components/brand/ThemeToggle`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/hooks/use-theme.ts`**

Ports `public/site.js`'s theme-toggle IIFE logic 1:1: same `localStorage` key, same auto → light → dark cycle order, same `data-theme` attribute mechanism.

```ts
import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "brand-theme";
const ORDER: ThemeMode[] = ["auto", "light", "dark"];

function readMode(): ThemeMode {
  const explicit = document.documentElement.getAttribute("data-theme");
  return explicit === "light" || explicit === "dark" ? explicit : "auto";
}

function resolve(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  return mode === "auto" ? (prefersDark ? "dark" : "light") : mode;
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() =>
    typeof document === "undefined" ? "auto" : readMode()
  );
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setPrefersDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const cycle = useCallback(() => {
    const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
    if (next === "auto") {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* storage unavailable */
      }
    } else {
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage unavailable */
      }
    }
    setMode(next);
  }, [mode]);

  return { mode, resolved: resolve(mode, prefersDark), cycle };
}
```

- [ ] **Step 2: Create `src/components/brand/ThemeToggle.tsx`**

```tsx
import { useTheme } from "@/hooks/use-theme";
import "./ThemeToggle.css";

const LABELS = { auto: "Auto", light: "Light", dark: "Dark" } as const;

export function ThemeToggle() {
  const { mode, resolved, cycle } = useTheme();

  return (
    <button
      type="button"
      className="theme-toggle"
      data-resolved={resolved}
      aria-label={`Color theme: ${mode}. Click to change.`}
      onClick={cycle}
    >
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
      </svg>
      <span className="theme-label">{LABELS[mode]}</span>
    </button>
  );
}
```

- [ ] **Step 3: Create `src/components/brand/ThemeToggle.css`**

```css
.theme-toggle {
  position: fixed;
  top: var(--space-4);
  right: var(--space-4);
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-muted);
  transition: border-color 0.15s ease, color 0.15s ease;
}
.theme-toggle:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.theme-toggle .icon-sun,
.theme-toggle .icon-moon {
  display: none;
}
.theme-toggle[data-resolved="light"] .icon-sun,
.theme-toggle[data-resolved="dark"] .icon-moon {
  display: block;
}

@media (max-width: 720px) {
  .theme-toggle .theme-label {
    display: none;
  }
}
```

- [ ] **Step 4: Wire it into `App.tsx` temporarily to verify**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";

function App() {
  return (
    <>
      <ThemeToggle />
      <p>Brand Kit — scaffold OK</p>
    </>
  );
}

export default App;
```

- [ ] **Step 5: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 6: Manual check**

Run `npm run dev`, open the page. Click the toggle in the top-right corner: label cycles Auto → Light → Dark → Auto, the icon swaps between sun/moon, and the page background/text colors change accordingly. Reload the page after picking "Dark" — confirm it stays dark (persisted via `localStorage`) with no flash of the wrong theme.

- [ ] **Step 7: Commit**

```bash
git add src/hooks src/components/brand/ThemeToggle.tsx src/components/brand/ThemeToggle.css src/App.tsx
git commit -m "Add theme hook and ThemeToggle component"
```

---

### Task 5: Copy-to-clipboard hook and CopyButton component

**Files:**
- Create: `src/hooks/use-copy-to-clipboard.ts`, `src/components/brand/CopyButton.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the project scaffold.
- Produces: `useCopyToClipboard(resetDelayMs?: number)` returning `{ copied: boolean, copy: (text: string) => Promise<void> }` from `@/hooks/use-copy-to-clipboard`, used directly by Task 9's swatches. `CopyButton` component (props: `text: string`, `className?: string`, `children: ReactNode`) from `./components/brand/CopyButton`, used by Task 7's `Hero`.

- [ ] **Step 1: Create `src/hooks/use-copy-to-clipboard.ts`**

```ts
import { useCallback, useRef, useState } from "react";

export function useCopyToClipboard(resetDelayMs = 900) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* clipboard unavailable, still show feedback */
      }
      setCopied(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), resetDelayMs);
    },
    [resetDelayMs]
  );

  return { copied, copy };
}
```

- [ ] **Step 2: Create `src/components/brand/CopyButton.tsx`**

```tsx
import { type ReactNode } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

interface CopyButtonProps {
  text: string;
  className?: string;
  children: ReactNode;
}

export function CopyButton({ text, className, children }: CopyButtonProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button type="button" className={className} onClick={() => copy(text)}>
      {copied ? "Copied" : children}
    </button>
  );
}
```

- [ ] **Step 3: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors (files aren't wired into `App.tsx` yet — Task 7 does that).

- [ ] **Step 4: Commit**

```bash
git add src/hooks/use-copy-to-clipboard.ts src/components/brand/CopyButton.tsx
git commit -m "Add copy-to-clipboard hook and CopyButton component"
```

---

### Task 6: DoDont shared component

**Files:**
- Create: `src/components/brand/DoDont.tsx`, `src/components/brand/DoDont.css`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the project scaffold.
- Produces: `DoDont` component (props: `doItems: string[]`, `dontItems: string[]`) from `./components/brand/DoDont`, used by Task 8 (`LogoSection`) and Task 12 (`VoiceSection`) — the original markup repeats this exact two-column do/don't structure in both places.

- [ ] **Step 1: Create `src/components/brand/DoDont.tsx`**

```tsx
import "./DoDont.css";

interface DoDontProps {
  doItems: string[];
  dontItems: string[];
}

export function DoDont({ doItems, dontItems }: DoDontProps) {
  return (
    <div className="dodont">
      <div className="do">
        <h4>Do</h4>
        <ul>
          {doItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="dont">
        <h4>Don't</h4>
        <ul>
          {dontItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/DoDont.css`**

```css
.dodont {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-6);
  margin-bottom: var(--space-10);
}
.dodont h4 {
  font-size: var(--text-sm);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: var(--space-3);
}
.dodont .do h4 {
  color: var(--success-700);
}
.dodont .dont h4 {
  color: var(--error-700);
}
.dodont ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.dodont li {
  font-size: var(--text-sm);
  padding-left: var(--space-4);
  position: relative;
  color: var(--color-text);
}
.dodont li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.55em;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.dodont .do li::before {
  background: var(--cerulean-600);
}
.dodont .dont li::before {
  background: var(--error-600);
}
```

- [ ] **Step 3: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/brand/DoDont.tsx src/components/brand/DoDont.css
git commit -m "Add shared DoDont component"
```

---

### Task 7: Hero component

**Files:**
- Create: `src/components/brand/Hero.tsx`, `src/components/brand/Hero.css`

**Interfaces:**
- Consumes: `CopyButton` from Task 5 (`./components/brand/CopyButton`).
- Produces: `Hero` component (no props) from `./components/brand/Hero`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/components/brand/Hero.tsx`**

```tsx
import { CopyButton } from "./CopyButton";
import "./Hero.css";

export function Hero() {
  return (
    <header className="hero container">
      <p className="eyebrow">Brand kit</p>
      <h1 className="wordmark">Winton Gee</h1>
      <p className="tagline">Precise tools for daily life.</p>
      <p className="essence">
        Calm, precise software for daily life, built with engineering rigor
        and the cool confidence of cerulean and slate. This page is the
        source of truth for color, type, spacing, and voice across every
        project.
      </p>

      <div className="audience-strip">
        <a className="chip" href="#colors">
          <strong>For humans</strong> — browse the kit below
        </a>
        <a className="chip" href="/llms.txt">
          <strong>For agents</strong> — /llms.txt
        </a>
        <a className="chip" href="/brand.json">
          <strong>Full spec</strong> — /brand.json
        </a>
      </div>

      <div className="curl-box">
        <span>
          <span className="prompt">$</span> curl https://brand.wintongee.com/llms.txt
        </span>
        <CopyButton text="curl https://brand.wintongee.com/llms.txt">Copy</CopyButton>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/Hero.css`**

`.chip` lives in `src/index.css` (Task 2) since it's shared with `LogoSection` (Task 8); it isn't repeated here.

```css
header.hero {
  padding-block: var(--space-16) var(--space-12);
  border-bottom: 1px solid var(--color-border);
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.wordmark {
  font-size: clamp(2.5rem, 6vw, var(--text-5xl));
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-top: var(--space-3);
}

.tagline {
  font-size: var(--text-xl);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  margin-top: var(--space-3);
  max-width: 38ch;
}

.essence {
  margin-top: var(--space-6);
  max-width: 60ch;
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-text);
}

.audience-strip {
  margin-top: var(--space-8);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}

.curl-box {
  margin-top: var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--slate-900);
  color: var(--slate-100);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  max-width: fit-content;
}
.curl-box .prompt {
  color: var(--cerulean-400);
}
.curl-box button {
  background: transparent;
  border: 1px solid var(--slate-700);
  color: var(--slate-200);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.curl-box button:hover {
  border-color: var(--cerulean-400);
  color: var(--cerulean-400);
}

@media (max-width: 720px) {
  header.hero {
    padding-block: var(--space-10) var(--space-8);
  }
}
```

- [ ] **Step 3: Wire it into `App.tsx` temporarily to verify**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
    </>
  );
}

export default App;
```

- [ ] **Step 4: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 5: Manual check**

Run `npm run dev`. Confirm the hero renders (wordmark, tagline, essence paragraph, three chips, dark curl box). Click the curl box's "Copy" button — it swaps to "Copied" for under a second, then reverts.

- [ ] **Step 6: Commit**

```bash
git add src/components/brand/Hero.tsx src/components/brand/Hero.css src/App.tsx
git commit -m "Add Hero component"
```

---

### Task 8: LogoSection component

**Files:**
- Create: `src/components/brand/LogoSection.tsx`, `src/components/brand/LogoSection.css`

**Interfaces:**
- Consumes: `Card` from Task 3 (`@/components/ui/card`), `DoDont` from Task 6 (`./DoDont`), `.chip` class from Task 2 (`src/index.css`).
- Produces: `LogoSection` component (no props) from `./components/brand/LogoSection`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/components/brand/LogoSection.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { DoDont } from "./DoDont";
import "./LogoSection.css";

const DOWNLOADS = [
  { href: "/logo-mark.png", label: "Mark, cerulean — PNG" },
  { href: "/logo-mark-dark.png", label: "Mark, whisper — PNG" },
  { href: "/logo-mark-mint.png", label: "Mark, mint — PNG" },
  { href: "/logo-mark-skyblue.png", label: "Mark, sky — PNG" },
  { href: "/logo-mark-slate.png", label: "Mark, slate — PNG" },
];

export function LogoSection() {
  return (
    <section id="logo" className="section container">
      <div className="section-head">
        <h2>Logo</h2>
        <p>
          An icon-only mark — a fingerprint/swirl built from rounded line
          segments, no wordmark baked in. Pair it live with the "Winton Gee"
          wordmark set in Baloo 2 rather than a combined lockup file.
        </p>
      </div>

      <div className="logo-showcase">
        <div className="logo-tile logo-tile-light">
          <img src="/logo-mark.png" width={64} height={64} alt="Winton Gee mark, cerulean, on light" />
          <span className="logo-tile-label">On light</span>
        </div>
        <div className="logo-tile logo-tile-dark">
          <img src="/logo-mark-dark.png" width={64} height={64} alt="Winton Gee mark, whisper, on dark" />
          <span className="logo-tile-label">On dark</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img src="/logo-mark-mint.png" width={64} height={64} alt="Winton Gee mark, mint accent colorway" />
          <span className="logo-tile-label">Mint accent</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img src="/logo-mark-skyblue.png" width={64} height={64} alt="Winton Gee mark, sky accent colorway" />
          <span className="logo-tile-label">Sky accent</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img src="/logo-mark-slate.png" width={64} height={64} alt="Winton Gee mark, slate accent colorway" />
          <span className="logo-tile-label">Slate accent</span>
        </div>
      </div>

      <div className="logo-rules">
        <Card>
          <h4>Clearspace</h4>
          <p>Keep clear space equal to the mark's height on every side. No text, edge, or other mark enters that space.</p>
        </Card>
        <Card>
          <h4>Minimum size</h4>
          <p>40px. The linework is fine and detailed — below that it degrades into an illegible blur, higher than a typical monogram's minimum.</p>
        </Card>
      </div>

      <DoDont
        doItems={[
          "Use the cerulean mark on white or light (whisper-gray) backgrounds.",
          "Use the whisper mark on cerulean, slate, or photographic dark backgrounds.",
          "Keep the mark at its native 1:1 square aspect ratio.",
        ]}
        dontItems={[
          "Recolor the mark outside the five provided colorways.",
          "Stretch, skew, rotate, or add drop shadows and outlines.",
          "Place the cerulean mark on a background under 4.5:1 contrast.",
        ]}
      />

      <div className="logo-downloads">
        {DOWNLOADS.map((d) => (
          <a key={d.href} className="chip" href={d.href} download>
            {d.label}
          </a>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/LogoSection.css`**

`Card` (Task 3) already renders surface/border/radius/shadow equivalent to the old `.card` class, so these selectors only cover the typography inside it, scoped to `.logo-rules` — safe since `Card` is the only thing that renders `h4`/`p` there.

```css
.logo-showcase {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-8);
}
.logo-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  min-height: 10rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  padding: var(--space-6);
}
.logo-tile-light {
  background: #ffffff;
}
.logo-tile-dark {
  background: var(--slate-900);
  border-color: var(--slate-800);
}
.logo-tile img {
  max-width: 100%;
  height: auto;
}
.logo-tile-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--slate-500);
}
.logo-tile-dark .logo-tile-label {
  color: var(--slate-400);
}

.logo-rules {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-8);
}
.logo-rules h4 {
  font-size: var(--text-base);
  margin-bottom: var(--space-2);
}
.logo-rules p {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.logo-downloads {
  margin-top: var(--space-8);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
```

- [ ] **Step 3: Wire it into `App.tsx` temporarily, wrapped in `<main>`**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 4: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 5: Manual check**

Run `npm run dev`. Confirm five logo tiles render with correct light/dark tile backgrounds, the two rule cards render with shadcn `Card` styling (border, shadow, radius), the do/don't columns render, and the five download chips render with correct `download` links.

- [ ] **Step 6: Commit**

```bash
git add src/components/brand/LogoSection.tsx src/components/brand/LogoSection.css src/App.tsx
git commit -m "Add LogoSection component"
```

---

### Task 9: ColorSection component

**Files:**
- Create: `src/data/colors.ts`, `src/components/brand/ColorSection.tsx`, `src/components/brand/ColorSection.css`

**Interfaces:**
- Consumes: `useCopyToClipboard` from Task 5 (`@/hooks/use-copy-to-clipboard`).
- Produces: `ColorSection` component (no props) from `./components/brand/ColorSection`, used by Task 15's `App.tsx`. `COLOR_SCALES` and `SEMANTIC_ALERTS` data exports from `@/data/colors` (not consumed elsewhere, but kept in a dedicated data file so the exact scale values are easy to audit against `brand.json`).

- [ ] **Step 1: Create `src/data/colors.ts`**

```ts
export interface ColorStep {
  step: string;
  hex: string;
}

export const COLOR_SCALES: Record<string, ColorStep[]> = {
  cerulean: [
    { step: "50", hex: "#F0FAFF" },
    { step: "100", hex: "#DCF2FE" },
    { step: "200", hex: "#BCE2F8" },
    { step: "300", hex: "#94CDEC" },
    { step: "400", hex: "#67B3DA" },
    { step: "500", hex: "#3C98C4" },
    { step: "600", hex: "#007BA7" },
    { step: "700", hex: "#005E81" },
    { step: "800", hex: "#00425C" },
    { step: "900", hex: "#002A3C" },
    { step: "950", hex: "#00121D" },
  ],
  sky: [
    { step: "50", hex: "#F1F9FF" },
    { step: "100", hex: "#DEF1FF" },
    { step: "200", hex: "#BAE2FE" },
    { step: "300", hex: "#92CCF4" },
    { step: "400", hex: "#5FACDF" },
    { step: "500", hex: "#3896D0" },
    { step: "600", hex: "#0079B2" },
    { step: "700", hex: "#005C89" },
    { step: "800", hex: "#004162" },
    { step: "900", hex: "#002940" },
    { step: "950", hex: "#001220" },
  ],
  mint: [
    { step: "50", hex: "#EFFCF3" },
    { step: "100", hex: "#DDF5E3" },
    { step: "200", hex: "#BCE9C9" },
    { step: "300", hex: "#95D6A9" },
    { step: "400", hex: "#6BC289" },
    { step: "500", hex: "#3BA566" },
    { step: "600", hex: "#008849" },
    { step: "700", hex: "#006837" },
    { step: "800", hex: "#004925" },
    { step: "900", hex: "#002F15" },
    { step: "950", hex: "#001507" },
  ],
  slate: [
    { step: "50", hex: "#F3F9FF" },
    { step: "100", hex: "#E3EFFD" },
    { step: "200", hex: "#CCDEF1" },
    { step: "300", hex: "#B2C7DD" },
    { step: "400", hex: "#93ABC5" },
    { step: "500", hex: "#7890AA" },
    { step: "600", hex: "#5A7490" },
    { step: "700", hex: "#43586F" },
    { step: "800", hex: "#2F4154" },
    { step: "900", hex: "#1A2734" },
    { step: "950", hex: "#08111A" },
  ],
};

export interface SemanticAlert {
  key: "success" | "warning" | "error" | "info";
  label: string;
  message: string;
  hex: string;
  bgHex: string;
}

export const SEMANTIC_ALERTS: SemanticAlert[] = [
  { key: "success", label: "Success", message: "Entry saved.", hex: "#008849", bgHex: "#DDF5E3" },
  { key: "warning", label: "Warning", message: "Check the date before saving.", hex: "#A15700", bgHex: "#F5EDE4" },
  { key: "error", label: "Error", message: "The entry could not be saved.", hex: "#C74D38", bgHex: "#F9EBE8" },
  { key: "info", label: "Info", message: "Exports run nightly at 2am.", hex: "#0079B2", bgHex: "#DEF1FF" },
];
```

- [ ] **Step 2: Create `src/components/brand/ColorSection.tsx`**

`Swatch` gets its own `useCopyToClipboard` instance per button, matching the original behavior where each swatch's "Copied" flash is independent of the others.

```tsx
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { COLOR_SCALES, SEMANTIC_ALERTS, type ColorStep } from "@/data/colors";
import "./ColorSection.css";

function Swatch({ scale, step, hex }: { scale: string; step: string; hex: string }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button
      className={`swatch${copied ? " is-copied" : ""}`}
      type="button"
      onClick={() => copy(hex)}
      aria-label={`Copy ${scale}-${step}, ${hex}`}
    >
      <span className="block" style={{ background: hex }} />
      <span className="meta">
        <span className="step">{step}</span>
        <span className="hex">{hex}</span>
      </span>
      <span className="copied-tag">Copied</span>
    </button>
  );
}

function SwatchRow({ scale, steps }: { scale: string; steps: ColorStep[] }) {
  return (
    <div className="swatch-row">
      {steps.map(({ step, hex }) => (
        <Swatch key={step} scale={scale} step={step} hex={hex} />
      ))}
    </div>
  );
}

export function ColorSection() {
  return (
    <section id="colors" className="section container">
      <div className="section-head">
        <h2>Color</h2>
        <p>
          Generated in OKLCH for perceptual uniformity, anchored on five
          fixed hex values from the source guideline document. Click any
          swatch to copy its hex.
        </p>
      </div>

      <div className="scale-block">
        <h3>Cerulean — primary</h3>
        <p className="role">
          Use cerulean-600 (<code>#007BA7</code>, the exact brand anchor) for
          solid buttons and links. Use cerulean-700 for accessible body text
          on white (7.2:1 contrast).
        </p>
        <SwatchRow scale="cerulean" steps={COLOR_SCALES.cerulean} />
      </div>

      <div className="scale-block">
        <h3>Sky — secondary</h3>
        <p className="role">
          Hover states, secondary buttons, info messages. Sky-400 (<code>#5FACDF</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="sky" steps={COLOR_SCALES.sky} />
      </div>

      <div className="scale-block">
        <h3>Mint — success</h3>
        <p className="role">
          Status messages, icons, tags. Mint-400 (<code>#6BC289</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="mint" steps={COLOR_SCALES.mint} />
      </div>

      <div className="scale-block">
        <h3>Slate — neutral</h3>
        <p className="role">
          Cool-tinted neutral for text, borders, and surfaces. Slate-800 (<code>#2F4154</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="slate" steps={COLOR_SCALES.slate} />
      </div>

      <div className="scale-block">
        <h3>Semantic</h3>
        <p className="role">
          Success reuses mint and info reuses sky, per the source
          guideline's own usage table. Warning and error are brand-agnostic
          and unchanged from the prior kit.
        </p>
        <div className="semantic-row">
          {SEMANTIC_ALERTS.map((alert) => (
            <div key={alert.key} className={`alert alert-${alert.key}`}>
              <strong>{alert.label}</strong>
              {alert.message} <code>{alert.hex}</code> on <code>{alert.bgHex}</code>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create `src/components/brand/ColorSection.css`**

```css
.scale-block {
  margin-bottom: var(--space-10);
}
.scale-block h3 {
  font-size: var(--text-lg);
  margin-bottom: var(--space-1);
}
.scale-block .role {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  margin-bottom: var(--space-4);
  max-width: 65ch;
}

.swatch-row {
  display: grid;
  grid-template-columns: repeat(11, minmax(0, 1fr));
  gap: var(--space-2);
}

.swatch {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 0;
  cursor: pointer;
  overflow: hidden;
  background: none;
  font-family: var(--font-mono);
  position: relative;
  text-align: left;
}
.swatch .block {
  display: block;
  height: 3.5rem;
  width: 100%;
}
.swatch .meta {
  padding: var(--space-2) var(--space-2);
  font-size: 0.6875rem;
  line-height: 1.3;
}
.swatch .step {
  display: block;
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}
.swatch .hex {
  display: block;
  color: var(--color-text-muted);
}
.swatch .copied-tag {
  position: absolute;
  inset: 0;
  background: var(--cerulean-600);
  color: #fff;
  display: none;
  align-items: center;
  justify-content: center;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
}
.swatch.is-copied .copied-tag {
  display: flex;
}

.semantic-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
}
.alert {
  border-radius: var(--radius-md);
  padding: var(--space-4);
  font-size: var(--text-sm);
}
.alert strong {
  display: block;
  font-size: var(--text-sm);
  margin-bottom: var(--space-1);
}
.alert code {
  font-size: var(--text-xs);
}
.alert-success {
  background: var(--success-100);
  color: var(--success-700);
}
.alert-warning {
  background: var(--warning-100);
  color: var(--warning-700);
}
.alert-error {
  background: var(--error-100);
  color: var(--error-700);
}
.alert-info {
  background: var(--info-100);
  color: var(--info-700);
}

@media (max-width: 720px) {
  .swatch-row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
```

- [ ] **Step 4: Wire it into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 5: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 6: Manual check**

Run `npm run dev`. Confirm four 11-step color scale rows and four semantic alert boxes render. Click a swatch — it flashes a "Copied" overlay for under a second, and the copied value matches the swatch's hex (paste it somewhere to check). At a narrow viewport (< 720px), confirm swatch rows collapse to 4 columns.

- [ ] **Step 7: Commit**

```bash
git add src/data/colors.ts src/components/brand/ColorSection.tsx src/components/brand/ColorSection.css src/App.tsx
git commit -m "Add ColorSection component"
```

---

### Task 10: TypeSection component

**Files:**
- Create: `src/data/type-scale.ts`, `src/components/brand/TypeSection.tsx`, `src/components/brand/TypeSection.css`

**Interfaces:**
- Consumes: `Card` from Task 3 (`@/components/ui/card`).
- Produces: `TypeSection` component (no props) from `./components/brand/TypeSection`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/data/type-scale.ts`**

```ts
export interface TypeScaleRow {
  name: string;
  px: string;
  sample: string;
}

export const TYPE_SCALE: TypeScaleRow[] = [
  { name: "5xl", px: "4rem / 64px", sample: "Aa" },
  { name: "4xl", px: "3rem / 48px", sample: "Aa" },
  { name: "3xl", px: "2.5rem / 40px", sample: "Aa" },
  { name: "2xl", px: "2rem / 32px", sample: "Aa Bb" },
  { name: "xl", px: "1.5rem / 24px", sample: "Aa Bb Cc" },
  { name: "lg", px: "1.25rem / 20px", sample: "Aa Bb Cc Dd" },
  { name: "base", px: "1rem / 16px", sample: "Aa Bb Cc Dd Ee" },
  { name: "sm", px: "0.875rem / 14px", sample: "Aa Bb Cc Dd Ee" },
  { name: "xs", px: "0.8125rem / 13px", sample: "Aa Bb Cc Dd Ee" },
];
```

- [ ] **Step 2: Create `src/components/brand/TypeSection.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { TYPE_SCALE } from "@/data/type-scale";
import "./TypeSection.css";

export function TypeSection() {
  return (
    <section id="type" className="section container">
      <div className="section-head">
        <h2>Typography</h2>
        <p>
          Baloo 2 carries display type — logo, H1, H2, H3. Inter carries body
          and UI text. JetBrains Mono handles anything code- or
          number-shaped. (Substituted for the source guideline's Neue Kabel
          and Acumin Variable Concept, both Adobe-licensed and not portable
          — see <a href="/brand.json">brand.json</a> for the full rationale.)
        </p>
      </div>

      <div id="type-scale">
        {TYPE_SCALE.map((row) => (
          <div key={row.name} className="type-row">
            <span className="sample" style={{ fontSize: `var(--text-${row.name})` }}>
              {row.sample}
            </span>
            <span className="label">
              --text-{row.name} · {row.px}
            </span>
          </div>
        ))}
      </div>

      <div className="font-cards">
        <Card>
          <p className="name">Display — Baloo 2</p>
          <p className="sample-sans" style={{ fontFamily: "var(--font-display)" }}>
            Aa Bb Cc 123
          </p>
          <p className="weights">400 regular · 500 medium · 600 semibold · 700 bold · 800 extrabold</p>
        </Card>
        <Card>
          <p className="name">Body / UI — Inter</p>
          <p className="sample-sans">Aa Bb Cc 123</p>
          <p className="weights">300 light · 400 regular · 500 medium · 600 semibold</p>
        </Card>
        <Card>
          <p className="name">Mono — JetBrains Mono</p>
          <p className="sample-mono">Aa Bb Cc 123 #007BA7</p>
          <p className="weights">400 regular · 500 medium · 600 semibold</p>
        </Card>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create `src/components/brand/TypeSection.css`**

```css
.type-row {
  display: flex;
  align-items: baseline;
  gap: var(--space-6);
  padding-block: var(--space-4);
  border-top: 1px solid var(--color-border);
}
.type-row:first-of-type {
  border-top: none;
}
.type-row .sample {
  font-weight: var(--weight-bold);
  flex: 1;
  min-width: 0;
}
.type-row .label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
}

.font-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--space-4);
  margin-top: var(--space-8);
}
.font-cards p.name {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: var(--space-2);
}
.font-cards p.sample-sans {
  font-family: var(--font-sans);
  font-size: var(--text-xl);
  font-weight: 700;
}
.font-cards p.sample-mono {
  font-family: var(--font-mono);
  font-size: var(--text-lg);
}
.font-cards p.weights {
  margin-top: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
```

- [ ] **Step 4: Wire it into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 5: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 6: Manual check**

Run `npm run dev`. Confirm nine type-scale rows render at visibly increasing sizes, and three font sample cards render (Baloo 2 display, Inter body, JetBrains Mono).

- [ ] **Step 7: Commit**

```bash
git add src/data/type-scale.ts src/components/brand/TypeSection.tsx src/components/brand/TypeSection.css src/App.tsx
git commit -m "Add TypeSection component"
```

---

### Task 11: SpacingSection component

**Files:**
- Create: `src/data/spacing.ts`, `src/components/brand/SpacingSection.tsx`, `src/components/brand/SpacingSection.css`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the project scaffold.
- Produces: `SpacingSection` component (no props) from `./components/brand/SpacingSection`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/data/spacing.ts`**

```ts
export interface SpaceRow {
  token: number;
  px: number;
}

export const SPACE_SCALE: SpaceRow[] = [
  { token: 1, px: 4 },
  { token: 2, px: 8 },
  { token: 3, px: 12 },
  { token: 4, px: 16 },
  { token: 5, px: 20 },
  { token: 6, px: 24 },
  { token: 8, px: 32 },
  { token: 10, px: 40 },
  { token: 12, px: 48 },
  { token: 16, px: 64 },
  { token: 20, px: 80 },
  { token: 24, px: 96 },
];

export interface RadiusSample {
  key: string;
  label: string;
  radius: string;
}

export const RADIUS_SAMPLES: RadiusSample[] = [
  { key: "sm", label: "sm · 6px", radius: "6px" },
  { key: "md", label: "md · 10px", radius: "10px" },
  { key: "lg", label: "lg · 16px", radius: "16px" },
  { key: "xl", label: "xl · 24px", radius: "24px" },
  { key: "full", label: "full", radius: "9999px" },
];
```

- [ ] **Step 2: Create `src/components/brand/SpacingSection.tsx`**

```tsx
import { SPACE_SCALE, RADIUS_SAMPLES } from "@/data/spacing";
import "./SpacingSection.css";

export function SpacingSection() {
  return (
    <section id="spacing" className="section container">
      <div className="section-head">
        <h2>Spacing &amp; radius</h2>
        <p>4px base grid. Default corner radius is 10px — soft, not sharp, not a pill.</p>
      </div>

      <div className="space-list">
        {SPACE_SCALE.map((row) => (
          <div key={row.token} className="space-row">
            <span className="name">--space-{row.token}</span>
            <span className="bar" style={{ width: `${row.px}px` }} />
            <span className="val">{row.px}px</span>
          </div>
        ))}
      </div>

      <div className="radius-row">
        {RADIUS_SAMPLES.map((sample) => (
          <div key={sample.key} className="radius-sample">
            <div className="box" style={{ borderRadius: sample.radius }} />
            <div className="label">{sample.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create `src/components/brand/SpacingSection.css`**

```css
.space-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.space-row {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}
.space-row .bar {
  background: var(--cerulean-300);
  height: 1rem;
  border-radius: var(--radius-sm);
}
.space-row .name {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  width: 4rem;
}
.space-row .val {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.radius-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-6);
  margin-top: var(--space-6);
}
.radius-sample {
  text-align: center;
}
.radius-sample .box {
  width: 4.5rem;
  height: 4.5rem;
  background: var(--cerulean-200);
  border: 1px solid var(--cerulean-400);
}
.radius-sample .label {
  margin-top: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
```

- [ ] **Step 4: Wire it into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 5: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 6: Manual check**

Run `npm run dev`. Confirm twelve spacing rows render with visibly increasing bar widths, and five radius samples render with visibly increasing corner rounding (last one fully pill-shaped).

- [ ] **Step 7: Commit**

```bash
git add src/data/spacing.ts src/components/brand/SpacingSection.tsx src/components/brand/SpacingSection.css src/App.tsx
git commit -m "Add SpacingSection component"
```

---

### Task 12: VoiceSection component

**Files:**
- Create: `src/components/brand/VoiceSection.tsx`, `src/components/brand/VoiceSection.css`

**Interfaces:**
- Consumes: `Card` from Task 3 (`@/components/ui/card`), `Button` from Task 3 (`@/components/ui/button`), `DoDont` from Task 6 (`./DoDont`).
- Produces: `VoiceSection` component (no props) from `./components/brand/VoiceSection`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/components/brand/VoiceSection.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DoDont } from "./DoDont";
import "./VoiceSection.css";

const TRAITS = [
  { name: "Grounded", description: "The voice stays steady and calm, matching the cerulean palette rather than chasing attention." },
  { name: "Precise", description: "Words state exactly what the software does, with the same rigor as the code behind it." },
  { name: "Plain", description: "Short sentences and common words let any reader, human or LLM agent, apply the voice without interpretation." },
  { name: "Quietly warm", description: "The tone is friendly in a restrained way, like a well-made tool handed over without a sales pitch." },
];

export function VoiceSection() {
  return (
    <section id="voice" className="section container">
      <div className="section-head">
        <h2>Voice &amp; tone</h2>
        <p>
          Written with moonshotai/kimi-k3 via OpenRouter, grounded in what's
          actually true about the projects — not invented marketing.
        </p>
      </div>

      <p className="essence-quote">
        "Calm, precise software for daily life, built with engineering rigor
        and the cool confidence of cerulean and slate."
      </p>

      <div className="trait-grid">
        {TRAITS.map((trait) => (
          <Card key={trait.name}>
            <h4>{trait.name}</h4>
            <p>{trait.description}</p>
          </Card>
        ))}
      </div>

      <DoDont
        doItems={[
          "Say what happened and what to do next.",
          "Use concrete nouns and active verbs.",
          "Keep sentences short and in sentence case.",
          "Let facts and numbers carry the message.",
        ]}
        dontItems={[
          "Use exclamation points, emoji, or words like powerful or seamless.",
          "Blame the user; describe the problem and the fix.",
          "Open with filler like simply, just, or effortlessly.",
          "Use em dashes, corporate jargon, or startup slogans.",
        ]}
      />

      <div className="mock-ui">
        <div className="row">
          <div className="empty-state">No entries yet. Add your first entry to start tracking.</div>
        </div>
        <div className="row">
          <span className="toast">Entry saved.</span>
        </div>
        <div className="row">
          <div className="error-msg">The entry could not be saved. Nothing was lost. Try again.</div>
        </div>
        <div className="row btn-row">
          <Button variant="primary">Add entry</Button>
          <Button variant="secondary">Save invoice</Button>
          <Button variant="ghost">Export CSV</Button>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/VoiceSection.css`**

```css
.essence-quote {
  font-size: var(--text-2xl);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-tight);
  max-width: 26ch;
  color: var(--color-text);
  margin-bottom: var(--space-10);
}

.trait-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-10);
}
.trait-grid h4 {
  font-size: var(--text-base);
  margin-bottom: var(--space-2);
}
.trait-grid p {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.mock-ui {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-md);
}
.mock-ui .row {
  margin-bottom: var(--space-4);
}
.mock-ui .row:last-child {
  margin-bottom: 0;
}
.mock-ui .empty-state {
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-6);
  text-align: center;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.mock-ui .toast {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--success-100);
  color: var(--success-700);
  font-size: var(--text-sm);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
}
.mock-ui .error-msg {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--error-100);
  color: var(--error-700);
  font-size: var(--text-sm);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}
.mock-ui .btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
```

- [ ] **Step 3: Wire it into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";
import { VoiceSection } from "./components/brand/VoiceSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <VoiceSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 4: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 5: Manual check**

Run `npm run dev`. Confirm the essence quote, four trait cards, do/don't columns, and the mock-UI block (empty state, toast, error message, three buttons in primary/secondary/ghost styles) all render correctly.

- [ ] **Step 6: Commit**

```bash
git add src/components/brand/VoiceSection.tsx src/components/brand/VoiceSection.css src/App.tsx
git commit -m "Add VoiceSection component"
```

---

### Task 13: ComponentsSection component

**Files:**
- Create: `src/components/brand/ComponentsSection.tsx`, `src/components/brand/ComponentsSection.css`

**Interfaces:**
- Consumes: `Card` from Task 3 (`@/components/ui/card`), `Button` from Task 3 (`@/components/ui/button`), `Badge` from Task 3 (`@/components/ui/badge`).
- Produces: `ComponentsSection` component (no props) from `./components/brand/ComponentsSection`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/components/brand/ComponentsSection.tsx`**

The demo copy is corrected from the original ("Primitives shipped in global.css") to describe what's actually rendered now — a shadcn-pattern `Card`, not the `.card` CSS class — since this page's job is to state exactly what's true.

```tsx
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import "./ComponentsSection.css";

export function ComponentsSection() {
  return (
    <section id="components" className="section container">
      <div className="section-head">
        <h2>Components</h2>
        <p>Primitives shipped in global.css — buttons, badges, cards. Rendered live, not screenshots.</p>
      </div>

      <div className="component-grid">
        <Card>
          <h4>Buttons</h4>
          <div className="stack">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
        </Card>
        <Card>
          <h4>Badges</h4>
          <div className="stack">
            <Badge>Neutral</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>
        </Card>
        <Card>
          <h4>Card</h4>
          <p className="card-note">
            This box is a shadcn <code>Card</code> — surface color, border,
            radius-lg, shadow-sm, styled from the same brand tokens as
            global.css's <code>.card</code>.
          </p>
        </Card>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/ComponentsSection.css`**

```css
.component-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-6);
}
.component-grid h4 {
  font-size: var(--text-sm);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
  margin-bottom: var(--space-4);
}
.component-grid .card-note {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.stack {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}
```

- [ ] **Step 3: Wire it into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";
import { VoiceSection } from "./components/brand/VoiceSection";
import { ComponentsSection } from "./components/brand/ComponentsSection";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <VoiceSection />
        <ComponentsSection />
      </main>
    </>
  );
}

export default App;
```

- [ ] **Step 4: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 5: Manual check**

Run `npm run dev`. Confirm three cards render: one with primary/secondary/ghost buttons, one with all five badge variants, one with the descriptive card-note text.

- [ ] **Step 6: Commit**

```bash
git add src/components/brand/ComponentsSection.tsx src/components/brand/ComponentsSection.css src/App.tsx
git commit -m "Add ComponentsSection component"
```

---

### Task 14: UsageSection and Footer components

**Files:**
- Create: `src/components/brand/UsageSection.tsx`, `src/components/brand/UsageSection.css`, `src/components/brand/Footer.tsx`, `src/components/brand/Footer.css`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the project scaffold.
- Produces: `UsageSection` and `Footer` components (no props) from `./components/brand/UsageSection` and `./components/brand/Footer`, used by Task 15's `App.tsx`.

- [ ] **Step 1: Create `src/components/brand/UsageSection.tsx`**

```tsx
import "./UsageSection.css";

export function UsageSection() {
  return (
    <section id="usage" className="section container">
      <div className="section-head">
        <h2>Usage</h2>
        <p>Drop this into any new project. No build step, no package to install.</p>
      </div>

      <pre className="code-block">
        <code>
          <span className="cmt">{"<!-- fonts -->"}</span>
          {"\n"}
          {'<link rel="preconnect" href="https://fonts.googleapis.com">'}
          {"\n"}
          {'<link href="'}
          <span className="str">
            https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap
          </span>
          {'" rel="stylesheet">'}
          {"\n\n"}
          <span className="cmt">{"<!-- tokens + reset + primitives -->"}</span>
          {"\n"}
          {'<link rel="stylesheet" href="'}
          <span className="str">https://brand.wintongee.com/global.css</span>
          {'">'}
        </code>
      </pre>

      <p className="usage-note">
        Building with an LLM agent? Point it at <a href="/llms.txt">/llms.txt</a> first — it links to{" "}
        <a href="/brand.json">/brand.json</a> for every token value and the full voice/tone spec.
      </p>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/brand/UsageSection.css`**

`<pre>` already defaults to `white-space: pre`, which is what the original relied on (long lines scroll horizontally via `overflow-x: auto` instead of wrapping) — no override needed.

```css
pre.code-block {
  background: var(--slate-900);
  color: var(--slate-100);
  border-radius: var(--radius-md);
  padding: var(--space-5);
  overflow-x: auto;
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
}
pre.code-block .cmt {
  color: var(--slate-500);
}
pre.code-block .str {
  color: var(--cerulean-400);
}

.usage-note {
  margin-top: var(--space-6);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  max-width: 60ch;
}
```

- [ ] **Step 3: Create `src/components/brand/Footer.tsx`**

```tsx
import "./Footer.css";

export function Footer() {
  return (
    <footer className="site-footer container">
      <span>© 2026 Winton Gee. Last updated 2026-07-23.</span>
      <span>
        <a href="https://wintongee.com">wintongee.com</a> · <a href="/llms.txt">llms.txt</a> ·{" "}
        <a href="/brand.json">brand.json</a> · <a href="/global.css">global.css</a> ·{" "}
        <a href="/logo-mark.png">logo</a>
      </span>
    </footer>
  );
}
```

- [ ] **Step 4: Create `src/components/brand/Footer.css`**

```css
footer.site-footer {
  padding-block: var(--space-10);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-4);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
footer.site-footer a {
  color: var(--color-text-muted);
}
footer.site-footer a:hover {
  color: var(--color-primary);
}
```

- [ ] **Step 5: Wire both into `App.tsx` temporarily**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";
import { VoiceSection } from "./components/brand/VoiceSection";
import { ComponentsSection } from "./components/brand/ComponentsSection";
import { UsageSection } from "./components/brand/UsageSection";
import { Footer } from "./components/brand/Footer";

function App() {
  return (
    <>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <VoiceSection />
        <ComponentsSection />
        <UsageSection />
      </main>
      <Footer />
    </>
  );
}

export default App;
```

- [ ] **Step 6: Verify**

```bash
npm run build
```

Expected: succeeds, no TypeScript errors.

- [ ] **Step 7: Manual check**

Run `npm run dev`. Confirm the usage code block renders with syntax-highlighted comment/string spans and scrolls horizontally instead of wrapping. Confirm the footer renders with working links.

- [ ] **Step 8: Commit**

```bash
git add src/components/brand/UsageSection.tsx src/components/brand/UsageSection.css src/components/brand/Footer.tsx src/components/brand/Footer.css src/App.tsx
git commit -m "Add UsageSection and Footer components"
```

---

### Task 15: Final assembly, deployment repoint, and verification

**Files:**
- Modify: `src/App.tsx` (final version), `wrangler.jsonc`
- Create: `src/App.css`

**Interfaces:**
- Consumes: every component produced in Tasks 4–14.
- Produces: the complete assembled page; a `wrangler.jsonc` pointed at the Vite build output.

- [ ] **Step 1: Create `src/App.css` for the skip-link**

```css
.skip-link {
  position: absolute;
  top: -40px;
  left: var(--space-4);
  background: var(--color-primary);
  color: var(--color-primary-text);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  z-index: 100;
}
.skip-link:focus {
  top: var(--space-4);
}
```

- [ ] **Step 2: Write the final `src/App.tsx`**

```tsx
import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";
import { VoiceSection } from "./components/brand/VoiceSection";
import { ComponentsSection } from "./components/brand/ComponentsSection";
import { UsageSection } from "./components/brand/UsageSection";
import { Footer } from "./components/brand/Footer";
import "./App.css";

function App() {
  return (
    <>
      <a className="skip-link" href="#logo">
        Skip to content
      </a>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <VoiceSection />
        <ComponentsSection />
        <UsageSection />
      </main>
      <Footer />
    </>
  );
}

export default App;
```

- [ ] **Step 3: Repoint `wrangler.jsonc` at the build output**

Read the current file first, then change the `assets.directory` value:

```jsonc
{
  "name": "brand-kit",
  "compatibility_date": "2026-07-23",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  },
  "routes": [
    { "pattern": "brand.wintongee.com", "custom_domain": true }
  ],
  "observability": {
    "enabled": true
  }
}
```

- [ ] **Step 4: Full build verification**

```bash
npm run build
diff public/global.css dist/global.css
diff public/brand.json dist/brand.json
diff public/llms.txt dist/llms.txt
ls dist
```

Expected: build succeeds with no TypeScript errors; both `diff` commands print nothing; `dist/` contains `index.html`, `assets/`, `global.css`, `brand.json`, `llms.txt`, `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `logo-mark*.png`, `og-image.png`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `404.html` — everything that was in `public/` before this migration, byte-identical, plus the new bundled app.

- [ ] **Step 5: Full manual QA pass**

Run `npm run dev` and, in the browser:

1. Confirm all eight sections render in order: Logo, Color, Typography, Spacing & radius, Voice & tone, Components, Usage, and the footer.
2. Click the theme toggle three times — confirm it cycles Auto → Light → Dark → Auto, colors update across the whole page each time, and reloading mid-cycle preserves the choice with no flash of the wrong theme.
3. Click a color swatch — confirm the hex copies and the "Copied" overlay flashes and clears.
4. Click the curl-box "Copy" button — confirm the label swaps to "Copied" and clears.
5. Tab from the very top of the page — confirm the skip-link becomes visible on focus and jumps to the Logo section.
6. Resize the browser under 720px wide — confirm swatch rows collapse to 4 columns and the theme toggle's text label hides (icon stays).
7. Open the browser devtools console — confirm there are no errors or warnings during any of the above.

- [ ] **Step 6: Local Workers preview (no deploy)**

```bash
npx wrangler dev
```

Open the printed local URL and spot-check the page loads correctly when served the same way Cloudflare Workers will serve it in production. Stop the preview with Ctrl+C. Do not run `wrangler deploy` — that publishes to the live `brand.wintongee.com` domain and is a separate, explicitly user-approved step outside this plan.

- [ ] **Step 7: Commit**

```bash
git add src/App.tsx src/App.css wrangler.jsonc
git commit -m "Assemble final App, repoint wrangler.jsonc at dist/"
```
