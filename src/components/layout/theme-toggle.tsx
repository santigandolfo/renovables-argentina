"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useColorScheme } from "@/lib/use-color-scheme";

/** Switches between light and dark; the choice is remembered and applied before first paint. */
export function ThemeToggle() {
  const t = useTranslations("Theme");
  const scheme = useColorScheme();
  const next = scheme === "dark" ? "light" : "dark";

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t(`switchTo_${next}`)}
      title={t(`switchTo_${next}`)}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          window.localStorage.setItem("tema", next);
        } catch {}
      }}
    >
      {scheme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
