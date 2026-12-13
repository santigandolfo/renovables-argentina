"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Fixed-height chart container with an accessible name. Charts render only on the
 * client (the prerendered shell holds a placeholder), since Recharts uses random ids.
 */
export function ChartFrame({
  label,
  height = 320,
  children,
}: {
  label: string;
  height?: number;
  children: ReactNode;
}) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <div role="img" aria-label={label} style={{ height }} className="w-full">
      {mounted ? children : <div className="size-full animate-pulse rounded-lg bg-border/50" />}
    </div>
  );
}
