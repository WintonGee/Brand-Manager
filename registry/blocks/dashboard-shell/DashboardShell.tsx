// Sidebar + sticky topbar + content shell.
//
// The important line in this file is the --scroll-offset override on the scroll
// container. A sticky topbar is the textbook way to violate WCAG 2.2 SC 2.4.11
// (Focus Not Obscured): tab to something near the top of a scrolled region and
// the browser scrolls it exactly under the sticky bar, where it is invisible but
// still focused. The brand stylesheet reads --scroll-offset for
// scroll-padding/scroll-margin; a shell with its own sticky header MUST set it
// to that header's height or it silently breaks keyboard users on every page it
// wraps.
import { useId, useState, type ReactNode } from "react";

export interface NavItem {
  label: string;
  href: string;
  /** Marks the current page for aria-current. */
  current?: boolean;
}

export interface DashboardShellProps {
  /** Product or section name shown in the topbar. */
  title: string;
  nav: NavItem[];
  children: ReactNode;
  /** Optional actions rendered at the right of the topbar. */
  actions?: ReactNode;
}

/** Topbar height. Also fed to --scroll-offset so focus is never hidden under it. */
const TOPBAR_HEIGHT = "3.5rem";

export function DashboardShell({ title, nav, children, actions }: DashboardShellProps) {
  const [open, setOpen] = useState(false);
  const navId = useId();

  return (
    <div
      className="min-h-dvh bg-brand-bg"
      // SC 2.4.11: reserve the topbar's height so a focused element scrolled
      // into view lands below it rather than under it.
      style={{ "--scroll-offset": TOPBAR_HEIGHT } as React.CSSProperties}
    >
      <header
        className="sticky top-0 z-(--z-sticky) flex items-center gap-4 border-brand-border border-b bg-brand-surface px-4"
        style={{ height: TOPBAR_HEIGHT }}
      >
        {/* A real button, not a div: it must be focusable and Enter/Space must
            activate it without extra handlers. min-w/min-h meet SC 2.5.8. */}
        <button
          type="button"
          className="btn btn-ghost min-h-(--target-min-comfortable) min-w-(--target-min-comfortable) lg:hidden"
          aria-expanded={open}
          aria-controls={navId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close navigation" : "Open navigation"}</span>
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        </button>

        <p className="font-display font-semibold text-brand-text text-lg tracking-brand-tight">
          {title}
        </p>

        {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
      </header>

      <div className="flex">
        {/* Named landmark: a page may hold several navs, and an unnamed one is
            unusable when a screen reader lists them. */}
        <nav
          id={navId}
          aria-label="Sections"
          className={`${
            open ? "block" : "hidden"
          } w-full shrink-0 border-brand-border border-b bg-brand-surface p-4 lg:block lg:w-64 lg:border-r lg:border-b-0`}
        >
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className="flex min-h-(--target-min-comfortable) items-center rounded-brand-md px-3 text-brand-text no-underline aria-[current=page]:bg-brand-primary aria-[current=page]:text-brand-primary-text hover:bg-brand-border/40"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
