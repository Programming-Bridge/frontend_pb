import type { Metadata } from "next";

export const SITE_URL = "https://www.programmingbridge.org";
export const SITE_NAME = "Programming Bridge";

/**
 * Per-page metadata with canonical, Open Graph and Twitter set consistently.
 * `title` is the plain page title; " | Programming Bridge" is appended here
 * (as an absolute title, so it also works under nested layouts that set their
 * own title, where the root template would not apply).
 * Next replaces (not merges) a parent's `openGraph`/`twitter`, so the shared
 * fields and the generated share image (app/opengraph-image.tsx) are repeated.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Programming Bridge | Web, Mobile & AI Software Studio",
};

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}
