"use client";

import dynamic from "next/dynamic";
import type { MappedBess } from "./bess-map";

const BessMap = dynamic(() => import("./bess-map"), {
  ssr: false,
  loading: () => <div className="h-full" />,
});

export function BessMapLoader({ projects }: { projects: MappedBess[] }) {
  return <BessMap projects={projects} />;
}
