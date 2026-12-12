import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { PageHero } from "../components/common";
import { HomeWork, HomeCTA } from "../components/home";
import { Footer } from "../components/Footer";
import { getProjectsServer } from "@/lib/server/api";

export const revalidate = 300;

const DESCRIPTION =
  "Explore web platforms, iOS and Android mobile apps, and AI tools we have designed, built, and launched for startups and growing businesses.";

export const metadata: Metadata = pageMetadata({
  title: "Web, Mobile & AI Portfolio",
  description: DESCRIPTION,
  path: "/portfolio",
});

const portfolioJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": "https://www.programmingbridge.org/portfolio#webpage",
      "url": "https://www.programmingbridge.org/portfolio",
      "name": "Web, Mobile & AI Portfolio | Programming Bridge",
      "description": DESCRIPTION,
      "isPartOf": { "@id": "https://www.programmingbridge.org/#website" },
      "about": { "@id": "https://www.programmingbridge.org/#organization" },
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://www.programmingbridge.org"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Portfolio",
          "item": "https://www.programmingbridge.org/portfolio"
        }
      ]
    }
  ]
};

export default async function PortfolioPage() {
  const projects = await getProjectsServer();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(portfolioJsonLd),
        }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow="Our work"
        title={
          <>
            Products we&apos;ve designed, <span className="text-foreground-subtle">built and launched.</span>
          </>
        }
        description="A selection of client projects. Some work is under NDA and can't be shown here — ask us for examples closer to what you need."
        className="border-b-0"
      />
      <HomeWork variant="page" initialProjects={projects} />
      <HomeCTA standalone />
      </main>
      <Footer />
    </div>
  );
}
