import type { Metadata } from "next";

const SOCIAL_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Renovables Argentina",
};

/** Per-page metadata with canonical URL and the Open Graph / Twitter fields that pages override. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(title ? { title } : {}),
      description,
      url: path,
      siteName: "Renovables Argentina",
      type: "website",
      locale: "es_AR",
      images: [SOCIAL_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [SOCIAL_IMAGE.url] },
  };
}
