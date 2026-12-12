import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { ThemeSync } from "./components/ThemeSync";
import { AppPreloader } from "./components/AppPreloader";
import { DeferredWidgets } from "./components/DeferredWidgets";

const inter = Inter({ subsets: ["latin"] });
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-face",
});
const SITE_URL = "https://www.programmingbridge.org";
const DEFAULT_TITLE = "Programming Bridge | Web, Mobile & AI Software Studio";
const DEFAULT_DESCRIPTION =
  "We design and build custom web apps, mobile apps and AI tools for startups and growing businesses — with direct engineering access and ongoing support.";

// "./" resolves to each page's own path (query strings dropped). Pages that
// should point elsewhere override it; not-found.tsx clears it.
// Share image: app/opengraph-image.tsx (1200×630), reused for twitter:image.
// Icons: app/icon.png and app/apple-icon.png (file conventions).
// Manifest: app/manifest.ts (served at /manifest.webmanifest).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Programming Bridge",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Programming Bridge",
  authors: [{ name: "Programming Bridge" }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Programming Bridge",
    locale: "en_US",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

const jsonLdOrgAndWebsite = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.programmingbridge.org/#organization",
      "name": "Programming Bridge",
      "url": "https://www.programmingbridge.org",
      "description": DEFAULT_DESCRIPTION,
      "email": "official@programmingbridge.org",
      "areaServed": "Worldwide",
      "knowsAbout": [
        "Web Application Development",
        "Mobile App Development",
        "Native Android Development",
        "AI & Automation",
        "Cloud & DevOps Infrastructure",
        "WordPress & CMS",
        "Product & UI/UX Design",
        "Custom Software Development",
      ],
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.programmingbridge.org/logo.png",
        "width": 1024,
        "height": 1024,
      },
      "sameAs": [
        "https://github.com/Programming-Bridge",
        "https://www.linkedin.com/company/139694030/"
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "Customer Support",
        "email": "official@programmingbridge.org",
        "telephone": "+92-315-5831940",
        "availableLanguage": ["English", "Urdu"]
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://www.programmingbridge.org/#website",
      "url": "https://www.programmingbridge.org",
      "name": "Programming Bridge",
      "description": DEFAULT_DESCRIPTION,
      "inLanguage": "en-US",
      "publisher": {
        "@id": "https://www.programmingbridge.org/#organization"
      }
    }
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdOrgAndWebsite),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var syncKey = 'pb_theme_auto_v1';
                  var theme = localStorage.getItem('theme');
                  if (localStorage.getItem(syncKey) !== 'active') {
                    localStorage.setItem('theme', 'system');
                    localStorage.setItem(syncKey, 'active');
                    theme = 'system';
                  }
                  var mql = window.matchMedia('(prefers-color-scheme: dark)');
                  var isDark = theme === 'dark' || ((!theme || theme === 'system') && mql.matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.className} ${display.variable} min-h-screen bg-background text-foreground antialiased transition-colors duration-200`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          {/* Skip to Main Content Link (L-03 Accessibility) */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999999] focus:inline-flex focus:items-center focus:gap-2 focus:rounded-xl focus:bg-brand focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-2xl focus:ring-4 focus:ring-brand/30 focus:outline-none transition-all"
          >
            Skip to main content
          </a>

          <ThemeSync />
          <AppPreloader />
          {children}
          {/* ChatBot cluster, cookie banner, visit tracking, analytics (GA4 only after
              consent) and the Tawk loader mount after first paint (idle or first
              interaction). Redux lives in the admin layouts only (app/dashboard, app/login). */}
          <DeferredWidgets />
        </ThemeProvider>
      </body>
    </html>
  );
}