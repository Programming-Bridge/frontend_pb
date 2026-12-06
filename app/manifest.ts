import type { MetadataRoute } from "next";

// The single web app manifest (served at /manifest.webmanifest and linked
// automatically). public/manifest.json is a stale duplicate and is no longer linked.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Programming Bridge",
    short_name: "Programming Bridge",
    description:
      "We design and build web apps, mobile apps and AI tools for startups and growing businesses — and stay on after launch.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F4",
    theme_color: "#0B7A47",
    icons: [
      // Both source files are 1024×1024 PNGs; declare their real size.
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
