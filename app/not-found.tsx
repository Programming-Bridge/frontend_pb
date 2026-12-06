import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for doesn't exist or has moved.",
  // Next adds <meta name="robots" content="noindex"> to 404s itself.
  alternates: { canonical: null },
  openGraph: { url: undefined, title: "Page not found | Programming Bridge" },
};

const destinations = [
  { label: "Home", href: "/", note: "Start from the beginning" },
  { label: "Our work", href: "/portfolio", note: "Web, mobile and AI projects" },
  { label: "Services", href: "/services", note: "What we design and build" },
  { label: "Contact", href: "/contact", note: "Tell us about your project" },
];

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <section aria-labelledby="not-found-title" className="w-full border-b border-border pt-28 pb-16 sm:pt-36 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              404
            </p>
            <h1
              id="not-found-title"
              className="mt-6 max-w-4xl text-4xl font-bold leading-[1.04] text-foreground sm:text-6xl md:text-7xl"
            >
              This page doesn&apos;t exist.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-foreground-muted sm:text-xl">
              The link may be old, or the page may have moved. One of these should get you where you were going.
            </p>

            <nav aria-label="Helpful links" className="mt-12">
              <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
                {destinations.map((d) => (
                  <li key={d.href} className="bg-card">
                    <Link
                      href={d.href}
                      className="group flex h-full min-h-24 items-start justify-between gap-4 p-6 transition-colors hover:bg-card-hover"
                    >
                      <span>
                        <span className="block font-display text-xl font-semibold text-foreground group-hover:text-brand">
                          {d.label}
                        </span>
                        <span className="mt-1 block text-sm text-foreground-muted">{d.note}</span>
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 text-foreground-muted transition-colors group-hover:text-brand"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="mt-10 text-sm text-foreground-muted">
              Still stuck? Email{" "}
              <a
                href="mailto:official@programmingbridge.org"
                className="font-medium text-brand underline underline-offset-2 hover:text-brand-hover"
              >
                official@programmingbridge.org
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
