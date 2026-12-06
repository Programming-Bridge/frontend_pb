import type React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";

const capabilities = [
  { label: "Web applications", href: "/services/web-development" },
  { label: "iOS & Android apps", href: "/services/mobile-app-development" },
  { label: "AI & automation", href: "/services/ai-automation" },
  { label: "Product & UI design", href: "/services/ui-ux-design" },
];

export function HomeHero() {
  return (
    <section aria-label="Introduction" className="relative w-full border-b border-border pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p style={{ "--d": "0ms" } as React.CSSProperties} className="motion-rise inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground-muted">
          <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
          Software studio · Web, mobile &amp; AI
        </p>

        <h1 style={{ "--d": "90ms" } as React.CSSProperties} className="motion-rise mt-8 max-w-5xl text-[2.5rem] font-bold leading-[1.04] text-foreground sm:text-6xl md:text-7xl lg:text-[5.5rem]">
          We design and build software{" "}
          <span className="relative text-brand sm:whitespace-nowrap">
            people enjoy using
            <svg
              aria-hidden="true"
              viewBox="0 0 300 12"
              preserveAspectRatio="none"
              className="motion-draw absolute -bottom-2 left-0 hidden h-3 w-full text-brand-cyan sm:block"
            >
              <path d="M2 9 C 80 2, 220 2, 298 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
          .
        </h1>

        <div style={{ "--d": "220ms" } as React.CSSProperties} className="motion-rise mt-12 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="text-lg leading-relaxed text-foreground-muted sm:text-xl">
              Programming Bridge is a small team of engineers and designers. We help startups and growing
              businesses turn an idea into a working product, then stay on to keep it fast, secure and
              improving.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background transition-colors hover:bg-brand"
              >
                Start a project
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="#work"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-border-hover px-7 py-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
              >
                See our work
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">What we do</p>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {capabilities.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className="group flex items-center justify-between py-4 text-base font-medium text-foreground transition-colors hover:text-brand sm:text-lg"
                  >
                    <span>{c.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-foreground-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeHero;
