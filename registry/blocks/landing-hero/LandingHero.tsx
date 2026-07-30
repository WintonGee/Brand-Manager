// Above-the-fold hero. The shape is deliberate, not decorative:
// eye-tracking work puts ~80% of attention above the fold with roughly 5-6
// seconds of scanning before a stay/leave decision, and competing calls to
// action measurably cost conversions. So this block enforces the hierarchy
// headline -> subheadline -> one primary action, and accepts at most one
// secondary action.
import type { ReactNode } from "react";

export interface HeroAction {
  label: string;
  href: string;
}

export interface LandingHeroProps {
  /** Benefit-led, not feature-led. Renders as the page's only h1. */
  headline: string;
  /** Adds specificity to the headline. Keep it under ~30 words. */
  subheadline: string;
  /** The single primary action. There is intentionally no way to pass two. */
  primaryAction: HeroAction;
  /** Optional lower-emphasis action. */
  secondaryAction?: HeroAction;
  /** Optional eyebrow above the headline, e.g. a category or status. */
  eyebrow?: string;
  /** Optional supporting visual, rendered after the actions. */
  children?: ReactNode;
}

export function LandingHero({
  headline,
  subheadline,
  primaryAction,
  secondaryAction,
  eyebrow,
  children,
}: LandingHeroProps) {
  return (
    <section
      className="mx-auto flex w-full max-w-(--container-max) flex-col px-6 py-16"
      aria-labelledby="landing-hero-headline"
    >
      {eyebrow ? (
        <p className="mb-3 font-mono text-brand-text-muted text-sm uppercase tracking-brand-caps">
          {eyebrow}
        </p>
      ) : null}

      <h1
        id="landing-hero-headline"
        className="font-display text-brand-fluid-5xl text-brand-text leading-tight tracking-brand-tight"
      >
        {headline}
      </h1>

      <p className="mt-4 max-w-[60ch] text-brand-text-muted text-lg">{subheadline}</p>

      <div className="mt-8 flex flex-wrap gap-4">
        {/* min-h from the brand hit-area token: WCAG 2.2 SC 2.5.8 wants >= 24px,
            and a standalone CTA gets the comfortable 44px. */}
        <a
          className="btn btn-primary min-h-(--target-min-comfortable)"
          href={primaryAction.href}
        >
          {primaryAction.label}
        </a>
        {secondaryAction ? (
          <a
            className="btn btn-secondary min-h-(--target-min-comfortable)"
            href={secondaryAction.href}
          >
            {secondaryAction.label}
          </a>
        ) : null}
      </div>

      {children ? <div className="mt-12">{children}</div> : null}
    </section>
  );
}
