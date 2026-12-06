import type { NextConfig } from "next";

const rawApi = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").trim();
const backendBase = rawApi.replace(/\/api\/?$/, "").replace(/\/+$/, "");

// Backend /uploads files (absolute URLs built by getMediaUrl in apiClient.ts).
function uploadsPattern() {
  try {
    const u = new URL(backendBase);
    return [
      {
        protocol: u.protocol.replace(":", "") as "http" | "https",
        hostname: u.hostname,
        ...(u.port ? { port: u.port } : {}),
        pathname: "/uploads/**",
      },
    ];
  } catch {
    return [];
  }
}

/**
 * Old service URLs that duplicated a canonical service page → canonical slug.
 * Keep in sync with `serviceAliases` in app/services/[slug]/page.tsx.
 */
const serviceAliasRedirects: Record<string, string> = {
  "app-mobile-development": "mobile-app-development",
  "mobile-development": "mobile-app-development",
  "app-development": "mobile-app-development",
  "native-android-development": "android-development",
  "native-android": "android-development",
  "android-apps": "android-development",
  "cloud-engineering": "api-cloud",
  "cloud-devops": "api-cloud",
  "api-cloud-solutions": "api-cloud",
  "cloud-solutions": "api-cloud",
  "wordpress-development": "wordpress-cms",
  "cms-development": "wordpress-cms",
  "ai-engineering": "ai-automation",
  "machine-learning": "ai-automation",
  "ai-ml": "ai-automation",
  "product-design": "ui-ux-design",
  "ui-ux": "ui-ux-design",
  "software-architecture": "custom-software",
  "custom-software-development": "custom-software",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Only hosts actually rendered through next/image. The old `**` wildcards
    // turned /_next/image into an open image proxy.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.jsdelivr.net" },
      ...uploadsPattern(),
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com https://embed.tawk.to https://*.tawk.to https://tawk.to https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://embed.tawk.to https://*.tawk.to https://tawk.to https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com https://embed.tawk.to https://*.tawk.to https://tawk.to data:; img-src 'self' data: blob: https: http:; media-src 'self' https://embed.tawk.to https://*.tawk.to https://tawk.to data: blob:; connect-src 'self' https: http: ws: wss: https://*.tawk.to wss://*.tawk.to https://embed.tawk.to; frame-src 'self' https://tawk.to https://*.tawk.to https://embed.tawk.to; frame-ancestors 'self'; object-src 'none';",
          },
        ],
      },
      {
        source: "/dashboard",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https: http:; connect-src 'self' https: http: ws: wss:; frame-ancestors 'none'; object-src 'none';",
          },
        ],
      },
      {
        source: "/dashboard/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https: http:; connect-src 'self' https: http: ws: wss:; frame-ancestors 'none'; object-src 'none';",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "programmingbridge.org",
          },
        ],
        destination: "https://www.programmingbridge.org/:path*",
        permanent: true,
      },
      // Duplicate pages (owner-approved) → canonical URL.
      { source: "/projects", destination: "/portfolio", permanent: true },
      { source: "/about", destination: "/about/company", permanent: true },
      ...Object.entries(serviceAliasRedirects).map(([alias, slug]) => ({
        source: `/services/${alias}`,
        destination: `/services/${slug}`,
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${backendBase}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
