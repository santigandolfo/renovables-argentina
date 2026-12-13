/** West, south, east, north. */
export type Bounds = [number, number, number, number];

/** Where a recenter button returns to: fit these bounds with some padding. */
export interface MapView {
  bounds: Bounds;
  padding: number;
}

/** Whole country including Tierra del Fuego; shared by the plants and provinces maps. */
export const ARGENTINA_VIEW = { bounds: [-75, -56, -52, -21], padding: 12 } satisfies MapView;

export const AMBA_VIEW = { bounds: [-59.1, -34.95, -58.2, -34.3], padding: 40 } satisfies MapView;
