import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { InfoTip } from "./info-tip";

/**
 * Titled card. `info` goes into a tooltip next to the title (use it for explanations and
 * caveats of charts); `description` is visible body text.
 */
export function Section({
  title,
  info,
  description,
  children,
}: {
  title: string;
  info?: ReactNode;
  description?: string;
  children: ReactNode;
}) {
  const t = useTranslations("Common");
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-1.5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {info ? <InfoTip label={t("moreInfo")}>{info}</InfoTip> : null}
      </div>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
