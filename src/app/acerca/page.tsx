import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/section";
import { REPO_URL } from "@/lib/constants";
import { meta, officialCapacity } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("title") };
}

export default async function AboutPage() {
  const t = await getTranslations("About");
  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("intro")}</p>
      </header>

      <Section title={t("sourcesTitle")} description={t("sourcesText")}>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {officialCapacity.sources.map((s) => (
            <li key={s.id}>
              <a className="underline hover:text-accent" href={s.url}>
                {t("officialSource")}: {s.name}
              </a>
            </li>
          ))}
          {meta.sources.map((s) => (
            <li key={s.id}>
              <a className="underline hover:text-accent" href={s.url}>
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("methodologyTitle")}>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>{t("methodology1")}</li>
          <li>{t("methodology2")}</li>
          <li>{t("methodology3")}</li>
          <li>{t("methodology4")}</li>
        </ul>
      </Section>

      <Section title={t("contributeTitle")} description={t("contributeText")}>
        <a className="text-sm underline hover:text-accent" href={REPO_URL}>
          {t("repo")}
        </a>
      </Section>
    </div>
  );
}
