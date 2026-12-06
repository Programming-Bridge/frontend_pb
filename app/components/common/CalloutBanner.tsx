import Link from "next/link";
import { ArrowUpRight, LucideIcon } from "lucide-react";

interface CalloutBannerProps {
  /** Kept for API compatibility; no longer rendered. */
  icon?: LucideIcon;
  tag?: string;
  title: string;
  description: string;
  buttonText?: string;
  buttonHref?: string;
  className?: string;
}

export function CalloutBanner({
  tag = "Custom Engineering",
  title,
  description,
  buttonText = "Discuss Your Project",
  buttonHref = "/contact",
  className = "",
}: CalloutBannerProps) {
  return (
    <div className={`mt-14 sm:mt-20 rounded-3xl bg-ink px-6 py-10 sm:px-12 sm:py-12 text-ink-foreground ${className}`}>
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-accent">{tag}</p>
          <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">{title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-foreground/70 sm:text-base">{description}</p>
        </div>

        <Link
          href={buttonHref}
          className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-ink-foreground px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-white sm:w-auto"
        >
          <span>{buttonText}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

export default CalloutBanner;
