// A KPI row for dashboard screens.
//
// The 9-item ceiling is a real constraint, not a style preference: working
// memory caps how many figures a reader can hold at once, and dashboards past
// roughly 5-9 metrics per screen stop being scanned and start being ignored.
// Rather than document that and hope, this block throws in development when
// given more, and renders the first nine in production so a bad prop can never
// blank a live page.
export interface Stat {
  label: string;
  /** Pre-formatted for display. Format money as integer cents upstream. */
  value: string;
  /** Optional secondary line, e.g. a comparison or period. */
  hint?: string;
}

export interface StatRowProps {
  /** 1 to 9 items. More than 9 is a design error. */
  items: Stat[];
  /** Accessible name for the group. */
  label: string;
}

export const MAX_STATS = 9;

export function StatRow({ items, label }: StatRowProps) {
  if (items.length > MAX_STATS && process.env.NODE_ENV !== "production") {
    throw new Error(
      `StatRow received ${items.length} items. The ceiling is ${MAX_STATS}: past ~9 metrics on one screen readers stop scanning. Split this into sections or move detail behind progressive disclosure.`,
    );
  }
  const shown = items.slice(0, MAX_STATS);

  return (
    // Most important metric first: left-to-right readers scan in an F pattern
    // and spend the most time upper-left, so order matters more than placement.
    <section aria-label={label} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((stat) => (
        <div className="card flex flex-col gap-1" key={stat.label}>
          <p className="text-brand-text-muted text-sm">{stat.label}</p>
          <p className="font-mono font-semibold text-2xl text-brand-text tabular-nums">
            {stat.value}
          </p>
          {stat.hint ? <p className="text-brand-text-muted text-sm">{stat.hint}</p> : null}
        </div>
      ))}
    </section>
  );
}
