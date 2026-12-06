import type { Metadata } from "next";
import { Navbar } from "./components/Navbar";
import { HomeHero, ProofStrip, HomeWork, HomeServices, HomeProcess, HomeCTA, MarqueeBand } from "./components/home";
import { TechStackSection } from "./components/TechStackSection";
import { InquirySection } from "./components/ContactSection";
import { Footer } from "./components/Footer";
import { getProjectsServer, getServicesServer, getTechStackServer } from "@/lib/server/api";
import { FAQ, EngagementModels } from "./components/sections";
import { generalFaqs } from "./data/faqs";
import { OG_IMAGE } from "@/lib/seo";

export const revalidate = 300;

const HOME_TITLE = "Programming Bridge | Web, Mobile & AI Software Studio";
const HOME_DESCRIPTION =
  "We design and build web apps, mobile apps and AI tools for startups and growing businesses — and stay on after launch.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Programming Bridge",
    title: HOME_TITLE,
    description: "Web apps, mobile apps and AI tools for startups and growing businesses.",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION, images: [OG_IMAGE.url] },
};

export default async function Home() {
  const [projects, services, stack] = await Promise.all([
    getProjectsServer(),
    getServicesServer(),
    getTechStackServer(),
  ]);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <HomeHero />
      <ProofStrip projects={projects} />
      <HomeWork initialProjects={projects} />
      <HomeServices initialServices={services} />
      <MarqueeBand />
      <HomeProcess />
      <EngagementModels />
      <FAQ items={generalFaqs} withJsonLd />
      <TechStackSection stack={stack} />
      <HomeCTA href="#contact" />
      <InquirySection />
      </main>
      <Footer />
    </div>
  );
}
