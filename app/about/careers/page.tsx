import { ArrowDown } from "lucide-react";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { SectionHeader, PageHero } from "@/app/components/common";
import { getCareersServer } from "@/lib/server/api";
import type { Career } from "@/app/services/careerService";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { CareersOpenings } from "./CareersOpenings";

export const revalidate = 300;

const EMPLOYMENT_TYPES: Record<string, string> = {
  "Full-Time": "FULL_TIME",
  "Part-Time": "PART_TIME",
  Contract: "CONTRACTOR",
};

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (heading: string, items?: string[]) =>
  items?.length ? `<p><strong>${heading}</strong></p><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>` : "";

function toJobPosting(c: Career) {
  const location = c.location || "";
  // Fully remote roles only; "Remote / Hybrid" implies an office we have no address for.
  const isRemote = /remote/i.test(location) && !/hybrid|on-?site/i.test(location);
  const employmentType = c.type ? EMPLOYMENT_TYPES[c.type] : undefined;

  return {
    "@type": "JobPosting",
    title: c.title,
    description:
      `<p>${escapeHtml(c.description || "")}</p>` +
      list("Responsibilities", c.responsibilities) +
      list("Requirements", c.requirements),
    ...(c.createdAt ? { datePosted: c.createdAt.slice(0, 10) } : {}),
    ...(employmentType ? { employmentType } : {}),
    ...(isRemote ? { jobLocationType: "TELECOMMUTE" } : {}),
    ...(c.experience ? { experienceRequirements: c.experience } : {}),
    ...(c.skills?.length ? { skills: c.skills.join(", ") } : {}),
    ...(c.slug ? { identifier: { "@type": "PropertyValue", name: SITE_NAME, value: c.slug } } : {}),
    url: `${SITE_URL}/about/careers`,
    directApply: true,
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      sameAs: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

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
  const careersJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about/company` },
          { "@type": "ListItem", position: 3, name: "Careers", item: `${SITE_URL}/about/careers` },
        ],
      },
      ...careers.filter((c) => c.title && c.description).map(toJobPosting),
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(careersJsonLd).replace(/</g, "\\u003c") }}
      />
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
