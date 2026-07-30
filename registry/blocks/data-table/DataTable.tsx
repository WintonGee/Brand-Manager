// A semantic data table with an explicit density switch.
//
// Two constraints collide here and the resolution is the point of this block.
// Dense tables are genuinely better for readers doing quick scans, so density
// is a real feature. But WCAG 2.2 SC 2.5.8 puts a hard 24x24 CSS px floor under
// every pointer target. So "compact" reduces vertical padding and never the hit
// area: interactive cells keep min-h at --target-min even at their tightest.
// Sorting is a <button> inside <th>, so it is keyboard reachable and needs no
// drag (SC 2.5.7 has nothing to catch).
import type { ReactNode } from "react";

export type SortDirection = "ascending" | "descending";

export interface Column<Row> {
  /** Stable key, also used as the React key. */
  key: string;
  header: string;
  /** Cell renderer. Return a string for text, or a node for anything richer. */
  cell: (row: Row) => ReactNode;
  /** Right-align and use tabular figures. Set this for money and counts. */
  numeric?: boolean;
  /** Omit to make the column unsortable. */
  onSort?: () => void;
  /** Current sort state for this column, if it is the sorted one. */
  sort?: SortDirection;
}

export interface DataTableProps<Row> {
  /** Describes the table for screen readers. Required, never decorative. */
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** "comfortable" for analysis, "compact" for scanning. Never below 24px targets. */
  density?: "comfortable" | "compact";
  /** Shown in place of the body when there are no rows. */
  empty?: ReactNode;
}

export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  density = "comfortable",
  empty = "No rows yet.",
}: DataTableProps<Row>) {
  // Padding shrinks with density; the hit-area floor does not.
  const cellPad = density === "compact" ? "px-3 py-1" : "px-4 py-3";

  return (
    // Wide tables scroll inside their own container so the page body never
    // scrolls horizontally.
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <caption className="pb-3 text-brand-text-muted text-sm">{caption}</caption>
        <thead>
          <tr className="border-brand-border border-b">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={col.onSort ? (col.sort ?? "none") : undefined}
                className={`${cellPad} font-semibold text-brand-text text-sm ${
                  col.numeric ? "text-right" : ""
                }`}
              >
                {col.onSort ? (
                  <button
                    type="button"
                    onClick={col.onSort}
                    className="inline-flex min-h-(--target-min) items-center gap-1 rounded-brand-md text-brand-text underline-offset-4 hover:underline"
                  >
                    {col.header}
                    <span aria-hidden="true">
                      {col.sort === "ascending" ? "↑" : col.sort === "descending" ? "↓" : "↕"}
                    </span>
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className={`${cellPad} text-brand-text-muted`} colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr className="border-brand-border/60 border-b" key={rowKey(row)}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`${cellPad} text-brand-text ${
                      col.numeric ? "text-right font-mono tabular-nums" : ""
                    }`}
                  >
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
