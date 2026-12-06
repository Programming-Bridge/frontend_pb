import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Faq } from "@/app/data/faqs";

export interface FAQProps {
  items: Faq[];
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Section id (also used to build the heading id). */
  id?: string;
  /** Emit FAQPage JSON-LD for exactly the questions rendered here. Use once per page. */
  withJsonLd?: boolean;
  /** Small link under the intro. Pass `false` to hide it. */
  cta?: { label: string; href: string } | false;
}

/**
 * FAQ accordion built on native <details>/<summary>: works without JavaScript,
 * is keyboard accessible by default, and keeps every answer in the HTML for search engines.
 * Server component.
 */
export function FAQ({
  items,
  eyebrow = "FAQ",
  title = "Questions we often hear.",
  description = "Straight answers about ownership, pricing and how we work. If yours isn't here, just ask.",
  id = "faq",
  withJsonLd = false,
  cta = { label: "Ask us a question", href: "/contact" },
}: FAQProps) {
  if (!items.length) return null;

  const headingId = `${id}-heading`;

  const jsonLd = withJsonLd
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <section id={id} aria-labelledby={headingId} className="w-full border-b border-border py-20 sm:py-28">
      {jsonLd && (
        <script
          type="application/ld+json"
          // Escape "<" so answer text can never close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            <span className="h-px w-8 bg-brand" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 id={headingId} className="mt-5 text-3xl font-bold leading-[1.08] text-foreground sm:text-4xl">
            {title}
          </h2>
          {description && <p className="mt-5 text-base leading-relaxed text-foreground-muted">{description}</p>}
          {cta && (
            <Link
              href={cta.href}
              className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-border-hover px-6 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
            >
              {cta.label}
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>

        <div className="reveal-stagger border-t border-border lg:col-span-8">
          {items.map((f) => (
            <details key={f.question} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left text-lg font-semibold text-foreground transition-colors hover:text-brand sm:text-xl [&::-webkit-details-marker]:hidden">
                <span>{f.question}</span>
                {/* +/− indicator: the vertical bar folds away when open */}
                <span
                  aria-hidden="true"
                  className="relative mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center text-foreground-subtle group-open:text-brand"
                >
                  <span className="absolute h-0.5 w-4 rounded-full bg-current" />
                  <span className="absolute h-4 w-0.5 rounded-full bg-current transition-transform duration-200 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pr-10 text-base leading-relaxed text-foreground-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
