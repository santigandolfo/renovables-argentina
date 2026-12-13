import Link from "next/link";
import { useTranslations } from "next-intl";
import { NavLinks } from "./nav-links";

export function Header() {
  const t = useTranslations("Metadata");
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          <span aria-hidden="true">⚡ </span>
          {t("title")}
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
