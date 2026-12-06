import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const steps = [
  {
    title: "Discovery call",
    body: "A 30-minute conversation about your goals, users and budget. You leave with honest advice, even if we're not the right fit.",
  },
  {
    title: "Plan & estimate",
    body: "We break the work into clear milestones with a fixed scope and price for each, so there are no surprises later.",
  },
  {
    title: "Design & build",
    body: "Short two-week sprints. You see working software at the end of every sprint and can change direction early.",
  },
  {
    title: "Launch & support",
    body: "We handle the release, monitor it closely after launch, and stay on for fixes and new features as you grow.",
  },
];

const principles = [
  "You talk directly to the people building your product — no account-manager relay.",
  "You own all code, designs and accounts from day one.",
  "Clear written progress updates, even when the news is a delay.",
];

export function HomeProcess() {
  return (
    <section aria-label="How we work" className="w-full bg-ink py-20 text-ink-foreground sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-accent">
          <span className="h-px w-8 bg-ink-accent" aria-hidden="true" />
          How we work
        </p>

        <div className="mt-5 grid gap-10 lg:grid-cols-12">
          <h2 className="text-3xl font-bold leading-[1.08] sm:text-4xl md:text-5xl lg:col-span-6">
            A simple process, and no surprises along the way.
          </h2>
          <ul className="reveal-stagger space-y-4 lg:col-span-5 lg:col-start-8">
            {principles.map((p) => (
              <li key={p} className="flex gap-3 text-base leading-relaxed text-ink-foreground/75">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-accent-2" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <ol className="reveal-stagger mt-16 grid gap-px overflow-clip rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="bg-ink p-7 sm:p-8">
              <span className="font-display text-4xl font-bold text-ink-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-foreground/70">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col gap-6 border-t border-ink-foreground/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-lg leading-relaxed text-ink-foreground/80">
            Step one is a 30-minute conversation about your goals. No obligation.
          </p>
          <Link
            href="/contact"
            className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-ink-foreground px-7 py-4 text-sm font-semibold text-ink transition-colors hover:bg-ink-accent sm:self-auto"
          >
            Book a discovery call
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HomeProcess;
