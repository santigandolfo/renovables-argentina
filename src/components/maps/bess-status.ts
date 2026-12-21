import type { BessProject } from "@/lib/data/schemas";

/** Marker color by project status. */
export const BESS_STATUS_COLOR: Record<BessProject["status"], string> = {
  operating: "#0d9488",
  imminent: "#f59e0b",
  planned: "#94a3b8",
};

export const STATUS_RANK: Record<BessProject["status"], number> = {
  planned: 0,
  imminent: 1,
  operating: 2,
};
