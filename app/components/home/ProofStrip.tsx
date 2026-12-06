import Link from "next/link";
import type { Project } from "@/app/services/projectService";
import { isPlaceholderProject, projectName } from "@/lib/projects";

interface ProofStripProps {
  projects: Project[];
  /** Maximum number of names shown. */
  limit?: number;
}

/**
 * Hairline row of real project names under the hero. Server-renderable; wraps on
 * small screens. Placeholder entries (demo links) are left out.
 */
export function ProofStrip({ projects, limit = 8 }: ProofStripProps) {
  const seen = new Set<string>();
  const items = projects
    .filter((p) => !isPlaceholderProject(p))
    .map((p) => ({ name: projectName(p), slug: p.slug }))
    .filter((p) => p.name && !seen.has(p.name) && seen.add(p.name))
    .slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section aria-label="Recent work" className="w-full border-b border-border py-8 sm:py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-baseline lg:gap-10 lg:px-8">
        <p className="inline-flex shrink-0 items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-8 bg-brand" aria-hidden="true" />
          Recent work
        </p>
        <ul className="flex flex-wrap items-baseline gap-x-3 gap-y-2 font-display text-lg font-semibold text-foreground-subtle sm:text-xl">
          {items.map((item, i) => (
            <li key={item.name} className="inline-flex items-baseline gap-3">
              {item.slug ? (
                <Link href={`/portfolio/${item.slug}`} className="transition-colors hover:text-foreground">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
              {i < items.length - 1 && (
                <span aria-hidden="true" className="text-border-hover">
                  ·
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ProofStrip;
