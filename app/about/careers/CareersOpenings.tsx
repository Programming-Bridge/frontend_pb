"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader, FilterTabs } from "@/app/components/common";
import { CareersSkeleton } from "@/app/components/skeletons/CareersSkeleton";
import type { Career } from "@/app/services/careerService";
import { fetchPublicList } from "@/lib/client/publicApi";

// Loaded the first time someone opens an application.
const JobApplyModal = dynamic(() => import("@/app/components/JobApplyModal").then((m) => m.JobApplyModal), {
  ssr: false,
});

/** Open roles with department filter, open application and the apply form. `initialCareers` is fetched on the server. */
export function CareersOpenings({ initialCareers }: { initialCareers: Career[] }) {
  const hasInitial = initialCareers.length > 0;
  const [fetched, setFetched] = useState<Career[] | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [modalRequested, setModalRequested] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);
  const [selectedRoleForApply, setSelectedRoleForApply] = useState<Career | null>(null);

  const handleOpenApplyModal = (job?: Career) => {
    setSelectedRoleForApply(job || null);
    setModalRequested(true);
    setIsApplyModalOpen(true);
  };

  // Only when the server had no roles to give (e.g. the API was down while the page was generated).
  useEffect(() => {
    if (hasInitial) return;
    let isMounted = true;
    fetchPublicList<Career>("/careers").then((data) => {
      if (isMounted) setFetched(data.filter((c) => c.isActive !== false && c.isOpen !== false));
    });
    return () => {
      isMounted = false;
    };
  }, [hasInitial]);

  const loading = !hasInitial && fetched === null;
  const careers = useMemo(() => (hasInitial ? initialCareers : fetched ?? []), [hasInitial, initialCareers, fetched]);

  const departments = useMemo(() => {
    const set = new Set<string>(["All"]);
    careers.forEach((c) => {
      if (c.department) set.add(c.department);
    });
    return Array.from(set);
  }, [careers]);

  const filteredCareers = useMemo(() => {
    if (selectedDepartment === "All") return careers;
    return careers.filter((c) => c.department === selectedDepartment);
  }, [careers, selectedDepartment]);

  const departmentTabs = departments.map((dept) => ({
    label: dept,
    count: dept === "All" ? careers.length : careers.filter((c) => c.department === dept).length,
  }));

  return (
    <>
      {/* Open positions */}
      <section id="openings" aria-label="Open roles" className="w-full border-b border-border bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="left"
            badge="Open roles"
            title="Current openings."
            description="Roles are full-time, remote or hybrid. Interviews are a conversation about real work you've done — no whiteboard puzzles."
          >
            {departments.length > 1 && (
              <FilterTabs
                className="mt-10 border-b border-border"
                ariaLabel="Filter roles by department"
                items={departmentTabs}
                active={selectedDepartment}
                onChange={setSelectedDepartment}
              />
            )}
          </SectionHeader>

          <div className="mt-10">
            {loading ? (
              <CareersSkeleton />
            ) : filteredCareers.length === 0 ? (
              <p className="border-t border-border py-12 text-sm text-foreground-muted">
                No open roles in this department right now. You can still send us an open application below.
              </p>
            ) : (
              <ul className="border-t border-border">
                {filteredCareers.map((job: Career, idx: number) => (
                  <li key={job._id || job.id || idx} className="border-b border-border">
                    <button
                      type="button"
                      onClick={() => handleOpenApplyModal(job)}
                      className="group grid w-full cursor-pointer gap-4 py-8 text-left md:grid-cols-12 md:items-start md:gap-8"
                    >
                      <div className="md:col-span-5">
                        <h3 className="text-xl font-semibold text-foreground transition-colors group-hover:text-brand sm:text-2xl">
                          {job.title}
                          {job.badge && (
                            <span className="ml-3 align-middle text-xs font-semibold uppercase tracking-wider text-brand">
                              {job.badge}
                            </span>
                          )}
                        </h3>
                        <p className="mt-2 text-sm text-foreground-muted">
                          {[job.department, job.location || "Remote", job.type || "Full-time", job.experience]
                            .filter(Boolean)
                            .join("  ·  ")}
                        </p>
                        {job.salaryRange && (
                          <p className="mt-1 text-sm font-medium text-foreground">{job.salaryRange}</p>
                        )}
                      </div>

                      <div className="md:col-span-6">
                        <p className="text-sm leading-relaxed text-foreground-muted sm:text-base">{job.description}</p>
                        {job.skills && job.skills.length > 0 && (
                          <p className="mt-3 text-sm text-foreground-subtle">{job.skills.join("  ·  ")}</p>
                        )}
                      </div>

                      <span className="hidden md:col-span-1 md:flex md:justify-end">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-hover text-foreground transition-all group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand md:hidden">
                        Apply for this role <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Open application */}
      <section aria-label="Open application" className="w-full bg-ink py-20 text-ink-foreground sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-accent">
              <span className="h-px w-8 bg-ink-accent" aria-hidden="true" />
              Open application
            </p>
            <h2 className="mt-5 text-3xl font-bold leading-[1.08] sm:text-4xl md:text-5xl">
              Don&apos;t see your role?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-foreground/70">
              We&apos;re always glad to hear from full-stack, mobile and AI engineers. Send your CV and GitHub profile —
              a technical lead reads every application, and we aim to reply within 48 hours.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() =>
                handleOpenApplyModal({
                  title: "Open Engineering Application",
                  department: "General Engineering",
                  experience: "Mid-Senior / Lead",
                } as Career)
              }
              className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-ink-foreground px-7 py-4 text-sm font-semibold text-ink transition-colors hover:bg-white"
            >
              Send an open application
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
            <a
              href="mailto:careers@programmingbridge.org?subject=Engineering%20Career%20Inquiry%20-%20Programming%20Bridge"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-4 text-sm font-semibold text-ink-foreground transition-colors hover:border-white/60"
            >
              Email the hiring team
            </a>
          </div>
        </div>
      </section>

      {modalRequested && (
        <JobApplyModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          selectedRole={selectedRoleForApply}
          allRoles={careers}
        />
      )}
    </>
  );
}
