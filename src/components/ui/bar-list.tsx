export interface BarListRow {
  label: string;
  value: number;
  /** Text shown at the right of the label. */
  display: string;
  color: string;
}

/** Plain-HTML horizontal bars; renders on the server with no client JS. */
export function BarList({ rows }: { rows: BarListRow[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span>{row.label}</span>
            <span className="tabular-nums text-muted-foreground">{row.display}</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full"
              style={{ width: `${(row.value / max) * 100}%`, backgroundColor: row.color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
