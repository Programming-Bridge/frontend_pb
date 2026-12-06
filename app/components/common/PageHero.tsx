import React from "react";

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** CTAs, filters or other content rendered under the lede. */
  children?: React.ReactNode;
  /** Optional right-hand column (e.g. contact details, quick facts). */
  aside?: React.ReactNode;
  className?: string;
}

/**
 * Editorial page header used by every inner page: eyebrow, large left-aligned
 * display heading and a short lede. Clears the fixed navbar.
 */
export function PageHero({ eyebrow, title, description, children, aside, className = "" }: PageHeroProps) {
  return (
    <section aria-label={eyebrow} className={`w-full border-b border-border pt-28 pb-14 sm:pt-36 sm:pb-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="motion-rise inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-8 bg-brand" aria-hidden="true" />
          {eyebrow}
        </p>

        <div className={`mt-6 grid gap-10 ${aside ? "lg:grid-cols-12 lg:items-end" : ""}`}>
          <div className={aside ? "lg:col-span-7" : ""}>
            <h1 style={{ "--d": "90ms" } as React.CSSProperties} className="motion-rise max-w-4xl text-4xl font-bold leading-[1.04] text-foreground sm:text-6xl md:text-7xl">
              {title}
            </h1>
            {description && (
              <p style={{ "--d": "200ms" } as React.CSSProperties} className="motion-rise mt-7 max-w-2xl text-lg leading-relaxed text-foreground-muted sm:text-xl">{description}</p>
            )}
            {children}
          </div>
          {aside && <div className="lg:col-span-4 lg:col-start-9">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export default PageHero;
