import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.programmingbridge.org";
  const disallow = ["/dashboard", "/dashboard/*", "/login", "/about/careers/apply", "/api/*"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      // Explicit search-citability access for major search and AI answer crawlers.
      {
        userAgent: ["Googlebot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Applebot"],
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
