/** West, south, east, north. */
export type Bounds = [number, number, number, number];

/** Where a recenter button returns to: fit bounds or fly to a center/zoom. */
export type MapView =
  { bounds: Bounds; padding: number } | { center: [number, number]; zoom: number };

export const ARGENTINA_VIEW = { center: [-64.5, -38.5], zoom: 3.4 } satisfies MapView;

export const PROVINCES_VIEW = { bounds: [-75, -56, -52, -21], padding: 12 } satisfies MapView;

export const AMBA_VIEW = { bounds: [-59.1, -34.95, -58.2, -34.3], padding: 40 } satisfies MapView;
