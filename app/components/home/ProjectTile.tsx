import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/app/services/projectService";
import { projectImage, projectMeta, projectName, projectTagline, slugify } from "@/lib/projects";
import { ProjectImage } from "./ProjectImage";

interface ProjectTileProps {
  project: Project;
  className?: string;
  /** Set on the first tile of a page so the LCP image is preloaded, never lazy-loaded. */
  preload?: boolean;
  /** Load immediately (no lazy-loading) without a preload hint. */
  eager?: boolean;
  sizes?: string;
  /** Smaller heading for compact grids (related projects). */
  compact?: boolean;
}

/** Large image-led project card linking to the project's case-study page. */
export function ProjectTile({
  project: p,
  className = "",
  preload = false,
  eager = false,
  // Two columns inside max-w-7xl, minus page padding and the column gap.
  sizes = "(min-width: 1280px) 592px, (min-width: 768px) calc(50vw - 2.5rem), calc(100vw - 2rem)",
  compact = false,
}: ProjectTileProps) {
  const name = projectName(p);
  const slug = p.slug || slugify(name);
  const meta = projectMeta(p);

  return (
    <Link href={`/portfolio/${slug}`} className={`group block ${className}`}>
      <div className="reveal-img relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
        <ProjectImage
          src={projectImage(p)}
          alt={p.title}
          sizes={sizes}
          preload={preload}
          eager={eager}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-background text-foreground opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      {meta.length > 0 && (
        <p className="mt-5 text-xs font-medium uppercase tracking-wider text-foreground-subtle">{meta.join("  ·  ")}</p>
      )}
      <h3
        className={`${meta.length ? "mt-2" : "mt-5"} font-semibold text-foreground transition-colors group-hover:text-brand ${
          compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
        }`}
      >
        {name}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground-muted sm:text-base">
        {p.shortDescription || projectTagline(p) || p.description}
      </p>
      {!compact && p.technologies && p.technologies.length > 0 && (
        <p className="mt-3 text-xs text-foreground-subtle">{p.technologies.slice(0, 4).join("  ·  ")}</p>
      )}
    </Link>
  );
}

export default ProjectTile;
