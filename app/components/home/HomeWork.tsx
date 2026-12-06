import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/app/services/projectService";
import { defaultProjects } from "@/app/data/projectsData";
import { normalizeProjects, toTileProject } from "@/lib/projects";
import { SectionHeader } from "../common";
import { ProjectTile } from "./ProjectTile";
import { ProjectsBrowser } from "./ProjectsBrowser";
import { YourProjectTile } from "./YourProjectTile";

interface HomeWorkProps {
  /** "home": header + four featured projects. "page": every project with category filters. */
  variant?: "home" | "page";
  /** From getProjectsServer() in lib/server/api.ts; the bundled projects are used when missing. */
  initialProjects?: Project[];
}

/** Server component: only the /portfolio filter grid (ProjectsBrowser) is interactive. */
export function HomeWork({ variant = "home", initialProjects }: HomeWorkProps) {
  const all = initialProjects?.length ? initialProjects : normalizeProjects(defaultProjects);

  if (variant === "page") {
    return (
      <section id="work" aria-label="All projects" className="w-full border-b border-border pt-12 pb-20 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Visually hidden (the hero has the h1) to keep h1 → h2 → h3. */}
          <h2 className="sr-only">All projects</h2>
          <ProjectsBrowser projects={all.map(toTileProject)} />
        </div>
      </section>
    );
  }

  const projects = all.slice(0, 4);

  return (
    <section id="work" aria-label="Selected work" className="w-full border-b border-border py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          align="left"
          badge="Selected work"
          title="A few things we've built recently."
          description="Apps and platforms we've designed and shipped for clients — from fitness and community apps to logistics dashboards."
        />

        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {projects.map((p, i) => (
            <ProjectTile
              key={p.slug || p._id || p.id || p.title}
              project={p}
              className={i % 2 === 1 ? "md:mt-20" : ""}
            />
          ))}
          {/* Only fills an empty slot. */}
          {projects.length % 2 === 1 && <YourProjectTile className="md:mt-20" />}
        </div>

        <div className="mt-16 flex justify-center">
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 border-b border-foreground pb-1 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
          >
            View all projects
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HomeWork;
