import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { PageHero, SectionHeader } from "@/app/components/common";
import { HomeProcess, HomeCTA } from "@/app/components/home";

const principles = [
  {
    title: "Experienced people do the work",
    body: "The engineers you meet on the first call are the ones who build your product. Nothing gets handed off to someone you've never spoken to.",
  },
  {
    title: "Code that's easy to live with",
    body: "Typed, tested and documented, so that your next developer — ours or yours — can pick it up without a rewrite.",
  },
  {
    title: "Everything belongs to you",
    body: "Repositories, designs, cloud accounts and documentation are in your name from the start. No lock-in, no hostage situations.",
  },
  {
    title: "Honest updates",
    body: "Regular demos and written progress notes. If something slips, you hear about it from us first, along with the plan to fix it.",
  },
];

const links = [
  { label: "Meet the team", body: "The people behind the work.", href: "/about/team" },
  { label: "See our work", body: "Projects we've designed and shipped.", href: "/portfolio" },
  { label: "Work with us", body: "Open roles and internships.", href: "/about/careers" },
];

export function CompanyContent() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow="About us"
        title={
          <>
            A small studio that cares <span className="text-foreground-subtle">how things are built.</span>
          </>
        }
        description="Programming Bridge is a team of engineers and designers working with founders and businesses around the world. We build web apps, mobile apps and AI tools — and we stay around after launch."
      />

      {/* Story */}
      <section aria-labelledby="story-heading" className="w-full border-b border-border py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <h2
              id="story-heading"
              className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand"
            >
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              Why we started
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-foreground-muted lg:col-span-8 sm:text-xl">
            <p className="font-display text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
              We kept meeting businesses that had paid for software they couldn&apos;t use, couldn&apos;t change, or
              couldn&apos;t even get the source code for.
            </p>
            <p>
              Big agencies passed their projects to junior developers they never met. Freelancers disappeared halfway
              through. The code that did get delivered fell apart the moment more people started using it.
            </p>
            <p>
              We started Programming Bridge to be the team we wished those clients had found: people who explain things
              plainly, build carefully, hand over everything, and pick up the phone when something breaks.
            </p>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section aria-label="What we believe" className="w-full border-b border-border bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="left"
            badge="What we believe"
            title="Four promises we make to every client."
            description="These aren't values on a poster. They're how we decide what to do when a project gets hard."
          />
          <div className="reveal-stagger mt-14 grid gap-x-12 sm:grid-cols-2">
            {principles.map((p, i) => (
              <div key={p.title} className="border-t border-border py-8">
                <span className="font-display text-sm font-semibold text-foreground-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-2xl font-semibold text-foreground">{p.title}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-foreground-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeProcess />

      {/* Onward links */}
      <section aria-labelledby="more-about-heading" className="w-full border-b border-border">
        <h2 id="more-about-heading" className="sr-only">
          More about us
        </h2>
        <div className="reveal-stagger mx-auto grid max-w-7xl divide-y divide-border px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="group flex items-start justify-between gap-6 py-10 md:px-8 md:first:pl-0">
              <div>
                <h3 className="text-2xl font-semibold text-foreground transition-colors group-hover:text-brand">{l.label}</h3>
                <p className="mt-2 text-sm text-foreground-muted">{l.body}</p>
              </div>
              <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-foreground-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <HomeCTA standalone />
      </main>
      <Footer />
    </div>
  );
}

export default CompanyContent;
