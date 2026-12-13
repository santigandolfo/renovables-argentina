import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/section";
import { REPO_URL } from "@/lib/constants";
import { bess, curatedGeneration, meta, officialCapacity } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("title") };
}

const sourceGroups = [
  { id: "fuentes-datos-abiertos", titleKey: "sourcesOpen", sources: meta.sources },
  { id: "fuentes-potencia", titleKey: "sourcesCapacity", sources: officialCapacity.sources },
  { id: "fuentes-generacion", titleKey: "sourcesGeneration", sources: curatedGeneration.sources },
  { id: "fuentes-almacenamiento", titleKey: "sourcesStorage", sources: bess.sources },
] as const;

export default async function AboutPage() {
  const t = await getTranslations("About");
  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("intro")}</p>
      </header>

      <Section title={t("sourcesTitle")} description={t("sourcesText")}>
        <div className="space-y-5">
          {sourceGroups.map((group) => (
            <div key={group.id} id={group.id}>
              <h3 className="text-sm font-semibold">{t(group.titleKey)}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {group.sources.map((s) => (
                  <li key={s.id}>
                    <a className="underline hover:text-primary" href={s.url}>
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
        <a className="text-sm underline hover:text-primary" href={REPO_URL}>
          {t("repo")}
        </a>
      </Section>
    </div>
  );
}
