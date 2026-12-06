import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface EngagementModel {
  title: string;
  goodFor: string;
  points: string[];
}

// Drawn from commitments already made on the site (HomeProcess, StatsStrip,
// CompanyContent, HomeServices). No prices: the owner has not published any.
const models: EngagementModel[] = [
  {
    title: "Fixed-scope project",
    goodFor: "Startups launching a first product, and businesses with a clear project in mind.",
    points: [
      "The work is split into milestones, each scoped and priced before it starts.",
      "A demo of working software every two weeks, so you can change direction early.",
      "Code, designs and accounts are yours from day one.",
    ],
  },
  {
    title: "Extension of your team",
    goodFor: "Companies that already have a product or developers and need more hands.",
    points: [
      "Our designers and engineers plug into the team you already have.",
      "You talk directly to the people doing the work, with no account-manager relay.",
      "Typed, tested and documented code your developers can pick up without a rewrite.",
    ],
  },
  {
    title: "Ongoing support",
    goodFor: "Products that are live and need to stay fast, secure and improving.",
    points: [
      "We monitor your product closely after launch.",
      "Fixes, updates and new features as you grow.",
      "Clear written progress updates, even when the news is a delay.",
    ],
  },
];

interface EngagementModelsProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Where each "Discuss this option" link goes. */
  href?: string;
}

/** "How we work together": three ways to engage, as hairline-divided columns. Server component. */
export function EngagementModels({
  id = "engagement",
  eyebrow = "Working together",
  title = "How we work together.",
  description = "Three ways to work with us. On a short first call we'll help you pick the one that fits your project.",
  href = "/contact",
}: EngagementModelsProps) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} aria-labelledby={headingId} className="w-full border-b border-border py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-8 bg-brand" aria-hidden="true" />
          {eyebrow}
        </p>
        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2
            id={headingId}
            className="text-3xl font-bold leading-[1.08] text-foreground sm:text-4xl md:text-5xl lg:col-span-7"
          >
            {title}
          </h2>
          <p className="text-base leading-relaxed text-foreground-muted sm:text-lg lg:col-span-5">{description}</p>
        </div>

        <ol className="reveal-stagger mt-14 grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {models.map((m, i) => (
            <li key={m.title} className="flex flex-col py-10 md:px-8 md:first:pl-0 md:last:pr-0">
              <span className="font-display text-sm font-semibold text-foreground-subtle">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-2xl font-semibold text-foreground">{m.title}</h3>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">Good for</p>
              <p className="mt-2 text-base leading-relaxed text-foreground">{m.goodFor}</p>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">How it works</p>
              <ul className="mt-3 space-y-3">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-3 text-sm leading-relaxed text-foreground-muted">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={href}
                className="group mt-8 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-foreground transition-colors hover:text-brand md:mt-auto md:pt-8"
              >
                Discuss this option
                <span className="sr-only">: {m.title}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default EngagementModels;
