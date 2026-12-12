import type { MetadataRoute } from "next";
import { getProjectsServer } from "@/lib/server/api";

export const revalidate = 3600;

// Update this timestamp only when static route content or metadata changes significantly.
const SITE_LAST_MODIFIED = new Date("2026-12-12T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.programmingbridge.org";

  // Canonical pages only: /projects and /about duplicate /portfolio and /about/company.
  const routes = [
    "",
    "/services",
    "/portfolio",
    "/about/company",
    "/about/team",
    "/about/careers",
    "/contact",
    "/services/web-development",
    "/services/mobile-app-development",
    "/services/android-development",
    "/services/api-cloud",
    "/services/wordpress-cms",
    "/services/ai-automation",
    "/services/ui-ux-design",
    "/services/custom-software",
  ];

  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: SITE_LAST_MODIFIED,
  }));

  const projects = await getProjectsServer();
  const projectPages: MetadataRoute.Sitemap = projects
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${baseUrl}/portfolio/${p.slug}`,
      lastModified: p.createdAt && !Number.isNaN(Date.parse(p.createdAt)) ? new Date(p.createdAt) : SITE_LAST_MODIFIED,
    }));

  return [...pages, ...projectPages];
}
