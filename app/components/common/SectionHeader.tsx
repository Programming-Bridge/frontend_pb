import React from "react";
import { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  badge: string;
  /** Kept for API compatibility; no longer rendered (counters in headings read as auto-generated). */
  subBadge?: string;
  /** Kept for API compatibility; no longer rendered. */
  icon?: LucideIcon;
  title: React.ReactNode;
  description: string;
  className?: string;
  children?: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  align?: "center" | "left";
}

/**
 * Editorial section header: small eyebrow label, large display heading, short lede.
 * `align="left"` renders a split layout (heading left, lede right) on large screens.
 */
export function SectionHeader({
  badge,
  title,
  description,
  className = "",
  children,
  as = "h2",
  align = "center",
}: SectionHeaderProps) {
  const HeadingTag = as;

  const eyebrow = (
    <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
      <span className="h-px w-8 bg-brand" aria-hidden="true" />
      <span>{badge}</span>
    </p>
  );

  if (align === "left") {
    return (
      <div className={`reveal ${className}`}>
        {eyebrow}
        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
          <HeadingTag className="lg:col-span-7 text-3xl font-bold leading-[1.08] text-foreground sm:text-4xl md:text-5xl">
            {title}
          </HeadingTag>
          <p className="lg:col-span-5 text-base leading-relaxed text-foreground-muted sm:text-lg">
            {description}
          </p>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className={`reveal mx-auto max-w-3xl text-center ${className}`}>
      {eyebrow}

      <HeadingTag className="mt-5 text-3xl font-bold leading-[1.1] text-foreground sm:text-4xl md:text-5xl">
        {title}
      </HeadingTag>

      <p className="mt-5 text-base sm:text-lg text-foreground-muted leading-relaxed max-w-2xl mx-auto">
        {description}
      </p>

      {children}
    </div>
  );
}

export default SectionHeader;
