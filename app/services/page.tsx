import { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { PageHero } from "../components/common";
import { HomeServices, HomeProcess, HomeCTA, MarqueeBand } from "../components/home";
import { TechStackSection } from "../components/TechStackSection";
import { StatsStrip } from "../components/StatsStrip";
import { Footer } from "../components/Footer";
import { FAQ, EngagementModels } from "../components/sections";
import { generalFaqs } from "../data/faqs";
import { getServicesServer, getTechStackServer } from "@/lib/server/api";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Web applications, iOS and Android apps, AI and automation, cloud and APIs, and product design — from one team, from first sketch to launch and beyond.",
  path: "/services",
});

export default async function ServicesPage() {
  const [services, stack] = await Promise.all([getServicesServer(), getTechStackServer()]);
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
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
      <HomeServices showHeader={false} limit={12} initialServices={services} />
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
