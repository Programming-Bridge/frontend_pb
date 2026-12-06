import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Dashed placeholder tile inviting a new project; same footprint as a project image. */
export function YourProjectTile({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <Link
        href="/contact"
        className="group flex aspect-[4/3] flex-col items-start justify-end rounded-2xl border border-dashed border-border-hover p-8 transition-colors hover:border-brand sm:p-10"
      >
        <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">
          <span className="h-px w-8 bg-border-hover" aria-hidden="true" />
          Next up
        </p>
        <h3 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Your project here.</h3>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground-muted sm:text-base">
          Tell us what you&apos;re planning and we&apos;ll come back with how we would build it.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 border-b border-foreground pb-1 text-sm font-semibold text-foreground transition-colors group-hover:border-brand group-hover:text-brand">
          Start a project
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}
