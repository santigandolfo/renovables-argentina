import type { ReactNode } from "react";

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
    <header className="max-w-3xl space-y-2">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {description ? <p className="text-muted-foreground">{description}</p> : null}
      {children}
    </header>
  );
}
