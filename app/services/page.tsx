import { Metadata } from "next";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { PageHero } from "../components/common";
import { HomeServices, HomeProcess, HomeCTA, MarqueeBand } from "../components/home";
import { TechStackSection } from "../components/TechStackSection";
import { StatsStrip } from "../components/StatsStrip";
import { Footer } from "../components/Footer";
import { FAQ, EngagementModels } from "../components/sections";
import { generalFaqs } from "../data/faqs";
import { fallbackServices } from "@/lib/fallbackServices";
import { getServicesServer, getTechStackServer } from "@/lib/server/api";

export const revalidate = 300;

const DESCRIPTION =
  "Web applications, iOS and Android apps, AI and automation, cloud and APIs, and product design — from one team, from first sketch to launch and beyond.";

export const metadata: Metadata = pageMetadata({
  title: "Software, Mobile & AI Services",
  description: DESCRIPTION,
  path: "/services",
});

const servicesJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/services#webpage`,
      url: `${SITE_URL}/services`,
      name: "Software, Mobile & AI Services | Programming Bridge",
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      ],
    },
    {
      "@type": "ItemList",
      itemListElement: fallbackServices.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.title,
        url: `${SITE_URL}${s.link}`,
      })),
    },
  ],
};

export default async function ServicesPage() {
  const [apiServices, stack] = await Promise.all([getServicesServer(), getTechStackServer()]);
  const existingLinks = new Set(apiServices.map((s) => s.link).filter(Boolean));
  const mergedServices = [
    ...apiServices,
    ...fallbackServices.filter((f) => f.link && !existingLinks.has(f.link)),
  ];

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow="Services"
        title={
          <>
            Everything you need to launch, <span className="text-foreground-subtle">in one team.</span>
          </>
        }
        description="Pick one service or bring us the whole product. Either way you work directly with the designers and engineers doing the work."
        className="border-b-0"
      />
      <HomeServices showHeader={false} limit={12} initialServices={mergedServices} />
      <MarqueeBand />
      <StatsStrip />
      <HomeProcess />
      <EngagementModels />
      <FAQ items={generalFaqs} withJsonLd />
      <TechStackSection stack={stack} />
      <HomeCTA standalone />
      </main>
      <Footer />
    </div>
  );
}
