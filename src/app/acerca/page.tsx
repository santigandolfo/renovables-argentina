import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { API_ENDPOINTS, apiDescription, apiUrl } from "@/lib/api";
import { REPO_URL } from "@/lib/constants";
import { bess, curatedGeneration, meta, officialCapacity } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return pageMetadata({ title: t("title"), description: t("description"), path: "/acerca" });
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
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("intro")} />

      <Section title={t("sourcesTitle")} description={t("sourcesText")}>
        <div className="grid gap-6 md:grid-cols-2">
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("methodologyTitle")}>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            <li>{t("methodology1")}</li>
            <li>{t("methodology2")}</li>
            <li>{t("methodology3")}</li>
            <li>{t("methodology4")}</li>
            <li>{t("methodology5")}</li>
            <li>{t("methodology6")}</li>
          </ul>
        </Section>

        <Section title={t("apiTitle")} description={t("apiText")}>
          <ul className="space-y-2 text-sm">
            {API_ENDPOINTS.map((e) => (
              <li key={e.id}>
                <a className="font-mono underline hover:text-primary" href={apiUrl(e.path)}>
                  {e.path}
                </a>
                <span className="text-muted-foreground"> — {apiDescription(e.id)}</span>
              </li>
            ))}
            <li>
              <a className="font-mono underline hover:text-primary" href="/llms.txt">
                /llms.txt
              </a>
            </li>
          </ul>
        </Section>
      </div>

      <Section title={t("contributeTitle")} description={t("contributeText")}>
        <a className="text-sm underline hover:text-primary" href={REPO_URL}>
          {t("repo")}
        </a>
      </Section>
    </div>
  );
}
