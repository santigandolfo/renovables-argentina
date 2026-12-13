/** West, south, east, north. */
export type Bounds = [number, number, number, number];

/** Argentina, mainland and Tierra del Fuego. */
export const ARGENTINA_BOUNDS: Bounds = [-74, -56, -53, -21];

/** Panning limit around Argentina so the map can't be dragged away. */
export const ARGENTINA_MAX_BOUNDS: Bounds = [-77, -59, -50, -18];

export const AMBA_BOUNDS: Bounds = [-59.1, -34.95, -58.2, -34.3];

export const AMBA_MAX_BOUNDS: Bounds = [-59.9, -35.4, -57.6, -33.9];
