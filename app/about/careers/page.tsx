import { ArrowDown } from "lucide-react";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { SectionHeader, PageHero } from "@/app/components/common";
import { getCareersServer } from "@/lib/server/api";
import { CareersOpenings } from "./CareersOpenings";

export const revalidate = 300;

const perks = [
  {
    title: "Remote and flexible",
    description: "Work from wherever you do your best work, with hours that leave room for focused time.",
  },
  {
    title: "Fair pay",
    description: "Competitive salaries and annual bonuses, with equity for senior engineers.",
  },
  {
    title: "Learning and equipment budget",
    description: "$2,500 a year for hardware, tools, courses and conference tickets.",
  },
  {
    title: "Time off and health",
    description: "Health allowance, generous paid leave and a clear path to grow in your role.",
  },
];

export default async function CareersPage() {
  const careers = await getCareersServer();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow="Careers"
        title="Come build good software with us."
        description="We're a small team of engineers and designers. We care about clean work, honest communication and shipping things people actually use."
      >
        <div className="mt-9">
          <a
            href="#openings"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background transition-colors hover:bg-brand"
          >
            {careers.length > 0 ? `See ${careers.length} open role${careers.length === 1 ? "" : "s"}` : "See open roles"}
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </PageHero>

      {/* Perks */}
      <section aria-label="Why join us" className="w-full border-b border-border py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="left"
            badge="Working here"
            title="What you can expect."
            description="Room to do your best work, the tools to do it, and people who'll give you straight feedback."
          />

          <div className="mt-14 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            {perks.map((perk) => (
              <div key={perk.title} className="border-t border-border py-7">
                <h3 className="text-lg font-semibold text-foreground">{perk.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{perk.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CareersOpenings initialCareers={careers} />
      </main>

      <Footer />
    </div>
  );
}
