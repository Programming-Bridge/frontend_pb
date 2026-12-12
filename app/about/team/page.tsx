import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { ContactSection } from "@/app/components/ContactSection";
import { PageHero } from "@/app/components/common";
import { getTeamServer } from "@/lib/server/api";
import { SITE_URL } from "@/lib/seo";
import { TeamGrid } from "./TeamGrid";

export const revalidate = 300;

const teamJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${SITE_URL}/about/team#webpage`,
      url: `${SITE_URL}/about/team`,
      name: "Engineering & Design Team | Programming Bridge",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about/company` },
        { "@type": "ListItem", position: 3, name: "Team", item: `${SITE_URL}/about/team` },
      ],
    },
  ],
};

export default async function TeamPage() {
  const members = await getTeamServer();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(teamJsonLd) }} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow="Our team"
        title="The people who'll build your product."
        description="When you work with us, these are the people on your calls, in your chat and writing your code. No hand-offs to a team you never meet."
      />

      <section aria-label="Team members" className="w-full border-b border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Keeps the heading order h1 → h2 → h3 (member names). */}
          <h2 className="sr-only">Team members</h2>
          <TeamGrid initialMembers={members} />
        </div>
      </section>

      <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
