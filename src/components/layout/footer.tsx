import { useFormatter, useTranslations } from "next-intl";
import { REPO_URL } from "@/lib/constants";
import { meta } from "@/lib/data";

export function Footer() {
  const t = useTranslations("Footer");
  const format = useFormatter();

  return (
    <footer className="border-t border-border bg-card text-sm text-muted-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-6">
        <p>{t("data")}</p>
        <p>
          {t("updated", {
            date: format.dateTime(new Date(meta.generatedAt), {
              dateStyle: "long",
              timeZone: "America/Argentina/Buenos_Aires",
            }),
          })}
          {" · "}
          <a className="underline hover:text-foreground" href={REPO_URL}>
            {t("repo")}
          </a>
        </p>
      </div>
    </footer>
  );
}
