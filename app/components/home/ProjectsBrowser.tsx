"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/app/services/projectService";
import { FilterTabs } from "../common";
import { ProjectTile } from "./ProjectTile";
import { YourProjectTile } from "./YourProjectTile";

/** Every project with category filters (the /portfolio grid). */
export function ProjectsBrowser({ projects: all }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    all.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) || 0) + 1));
    return [{ label: "All", count: all.length }, ...[...counts].map(([label, count]) => ({ label, count }))];
  }, [all]);
  const showFilters = categories.length > 2;
  const projects = all.filter((p) => category === "All" || p.category === category);

  return (
    <>
      {showFilters && (
        <FilterTabs
          ariaLabel="Filter projects by category"
          items={categories}
          active={category}
          onChange={setCategory}
          className="border-b border-border"
        />
      )}
      <div className={`${showFilters ? "mt-14" : ""} grid gap-x-8 gap-y-14 md:grid-cols-2`}>
        {projects.map((p, i) => (
          <ProjectTile key={p.slug || p._id || p.id || p.title} project={p} preload={i === 0} />
        ))}
        <YourProjectTile />
      </div>
    </>
  );
}
