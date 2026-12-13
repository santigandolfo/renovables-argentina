"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const LINKS = [
  { href: "/", key: "home" },
  { href: "/mapa", key: "map" },
  { href: "/provincias", key: "provinces" },
  { href: "/evolucion", key: "evolution" },
  { href: "/almacenamiento", key: "storage" },
  { href: "/acerca", key: "about" },
] as const;

export function NavLinks() {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")}>
      <ul className="flex flex-wrap gap-1 text-sm">
        {LINKS.map(({ href, key }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 transition-colors hover:bg-border ${
                  active ? "bg-border font-medium" : "text-muted"
                }`}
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
