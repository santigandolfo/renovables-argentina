import Link from "next/link";
import { useTranslations } from "next-intl";
import { LogoMark } from "@/components/brand/logo-mark";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const t = useTranslations("Metadata");
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <LogoMark size={28} />
          {t("title")}
        </Link>
        <NavLinks className="hidden md:block" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
