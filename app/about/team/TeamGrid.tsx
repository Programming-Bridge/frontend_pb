"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { FilterTabs } from "@/app/components/common";
import { TeamSkeleton } from "@/app/components/skeletons/TeamSkeleton";
import type { TeamMember } from "@/app/services/teamService";
import { fetchPublicList } from "@/lib/client/publicApi";
import { isOptimizableRemote } from "@/lib/projects";
import { normalizeTeam } from "@/lib/team";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Photo filling its (relative, sized) parent; initials when there is none or it fails to load. */
function TeamPhoto({ member, priority }: { member: TeamMember; priority: boolean }) {
  const [failed, setFailed] = useState(false);

  if (!member.avatar || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="font-display text-5xl font-semibold text-foreground-subtle">{initials(member.name)}</span>
      </div>
    );
  }

  return (
    <Image
      src={member.avatar}
      alt={member.name}
      fill
      sizes="(min-width: 1280px) 280px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, calc(100vw - 2rem)"
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      unoptimized={!isOptimizableRemote(member.avatar)}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
    />
  );
}

/** Team grid with department filter. `initialMembers` is fetched on the server. */
export function TeamGrid({ initialMembers }: { initialMembers: TeamMember[] }) {
  const hasInitial = initialMembers.length > 0;
  const [fetched, setFetched] = useState<TeamMember[] | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");

  // Only when the API was down while the page was generated: there are no bundled profiles.
  useEffect(() => {
    if (hasInitial) return;
    let isMounted = true;
    fetchPublicList<TeamMember>("/team").then((data) => {
      if (isMounted) setFetched(normalizeTeam(data));
    });
    return () => {
      isMounted = false;
    };
  }, [hasInitial]);

  const loading = !hasInitial && fetched === null;
  const teamMembers = useMemo(() => (hasInitial ? initialMembers : fetched ?? []), [hasInitial, initialMembers, fetched]);

  const departments = useMemo(() => {
    const set = new Set<string>(["All"]);
    teamMembers.forEach((m) => {
      if (m.department) set.add(m.department);
    });
    return Array.from(set);
  }, [teamMembers]);

  const filteredMembers = useMemo(() => {
    if (selectedDepartment === "All") return teamMembers;
    return teamMembers.filter((m) => m.department === selectedDepartment);
  }, [teamMembers, selectedDepartment]);

  const departmentTabs = departments.map((dept) => ({
    label: dept,
    count: dept === "All" ? teamMembers.length : teamMembers.filter((m) => m.department === dept).length,
  }));

  return (
    <>
      {departments.length > 1 && (
        <FilterTabs
          className="mb-12 border-b border-border"
          ariaLabel="Filter team by department"
          items={departmentTabs}
          active={selectedDepartment}
          onChange={setSelectedDepartment}
        />
      )}

      {loading ? (
        <TeamSkeleton />
      ) : teamMembers.length === 0 ? (
        <div className="border-t border-border pt-10">
          <p className="max-w-xl text-lg leading-relaxed text-foreground-muted">
            Team profiles aren&apos;t available right now. You can still{" "}
            <Link href="/contact" className="font-semibold text-foreground underline underline-offset-4 hover:text-brand">
              get in touch
            </Link>{" "}
            and you&apos;ll hear back from the people who would work on your project.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {filteredMembers.map((member, idx) => (
            <article key={member._id || idx} className="group">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-surface">
                <TeamPhoto member={member} priority={idx === 0} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-foreground">{member.name}</h3>
              <p className="mt-1 text-sm text-foreground-muted">
                {member.role}
                {member.experience && <span className="text-foreground-subtle"> · {member.experience}</span>}
              </p>
              {member.bio && (
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-foreground-muted">{member.bio}</p>
              )}

              {(member.socialLinks?.github || member.socialLinks?.linkedin || member.socialLinks?.email) && (
                <div className="mt-4 flex items-center gap-4 text-foreground-subtle">
                  {member.socialLinks?.linkedin && (
                    <a
                      href={member.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on LinkedIn`}
                      className="transition-colors hover:text-brand"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </a>
                  )}
                  {member.socialLinks?.github && (
                    <a
                      href={member.socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on GitHub`}
                      className="transition-colors hover:text-foreground"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                      </svg>
                    </a>
                  )}
                  {member.socialLinks?.email && (
                    <a
                      href={`mailto:${member.socialLinks.email}`}
                      aria-label={`Email ${member.name}`}
                      className="transition-colors hover:text-brand"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
