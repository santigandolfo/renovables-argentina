"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/", key: "home" },
  { href: "/mapa", key: "map" },
  { href: "/provincias", key: "provinces" },
  { href: "/evolucion", key: "evolution" },
  { href: "/almacenamiento", key: "storage" },
  { href: "/acerca", key: "about" },
] as const;

export function NavLinks({
  className,
  orientation = "horizontal",
  onNavigate,
}: {
  className?: string;
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}) {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className={cn("flex gap-1 text-sm", orientation === "vertical" && "flex-col text-base")}>
        {NAV_LINKS.map(({ href, key }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-md px-3 py-1.5 transition-colors hover:bg-accent",
                  orientation === "vertical" && "py-2.5",
                  active ? "bg-accent font-medium" : "text-muted-foreground",
                )}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
