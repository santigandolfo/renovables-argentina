import type { ReactNode } from "react";
import { ShareButton } from "./share-button";

/** Page title block shared by every page so headings keep one size and rhythm. */
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <ShareButton />
      </div>
      {description ? <p className="max-w-3xl text-muted-foreground">{description}</p> : null}
      {children}
    </header>
  );
}
