import type { MetadataRoute } from "next";
import { getProjectsServer } from "@/lib/server/api";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.programmingbridge.org";
  const lastModified = new Date();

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
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route.startsWith("/services") ? 0.9 : 0.8,
  }));

  const projects = await getProjectsServer();
  const projectPages: MetadataRoute.Sitemap = projects
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${baseUrl}/portfolio/${p.slug}`,
      lastModified: p.createdAt && !Number.isNaN(Date.parse(p.createdAt)) ? new Date(p.createdAt) : lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...pages, ...projectPages];
}
