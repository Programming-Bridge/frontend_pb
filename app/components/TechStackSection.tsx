"use client";

import { useState, useMemo } from "react";
import { Pause, Play } from "lucide-react";
import type { TechChipItem, TechStackByDomain } from "@/lib/server/api";
import { SectionWrapper, SectionHeader, FilterTabs } from "./common";

type StackDomain = "all" | "software" | "mobile" | "ai-ml";

interface Track {
  id: string;
  /** Unique items; the component renders them twice for a seamless loop. */
  items: TechChipItem[];
  direction: "animate-marquee-left" | "animate-marquee-right";
}

const reversed = (list: TechChipItem[]) => list.slice().reverse();

/**
 * Track classes:
 * - pause on hover / keyboard focus inside the marquee region (group = marquee wrapper);
 * - with prefers-reduced-motion the track stops, wraps onto several lines and drops
 *   the duplicate copy, so every technology is still visible and nothing looks cut off.
 * `!` is needed because the marquee classes in globals.css are unlayered.
 */
const trackClass =
  "gap-3 sm:gap-4 group-hover:[animation-play-state:paused]! group-focus-within:[animation-play-state:paused]! " +
  "motion-reduce:animate-none! motion-reduce:w-auto! motion-reduce:flex-wrap";

function TechChip({ item, duplicate }: { item: TechChipItem; duplicate: boolean }) {
  return (
    <li
      aria-hidden={duplicate ? "true" : undefined}
      className={`inline-flex min-w-[160px] shrink-0 items-center gap-3 rounded-full border border-border bg-card px-4 py-2 transition-colors duration-200 hover:border-border-hover sm:min-w-[180px] ${
        duplicate ? "motion-reduce:hidden" : ""
      }`}
    >
      {/* Small third-party SVG logos from a CDN; next/image adds nothing here. The name is shown as text, so the logo is decorative. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.svgUrl}
        alt=""
        width={20}
        height={20}
        loading="lazy"
        decoding="async"
        onError={(e) => {
          // Fall back to a local icon if the CDN logo fails.
          const target = e.currentTarget;
          target.onerror = null;
          target.src = "/icons/openai.svg";
        }}
        className={`mx-1 h-5 w-5 shrink-0 object-contain ${item.invertInDark ? "dark:invert" : ""}`}
      />
      <span className="flex min-w-0 flex-col text-left">
        <span className="truncate text-sm font-semibold text-foreground">{item.name}</span>
        <span className="truncate text-xs font-medium text-foreground-subtle">
          {item.label}
        </span>
      </span>
    </li>
  );
}

/** `stack` comes from getTechStackServer(), which already applies the bundled fallbacks. */
export function TechStackSection({ stack }: { stack: TechStackByDomain }) {
  const [activeDomain, setActiveDomain] = useState<StackDomain>("all");
  const [paused, setPaused] = useState(false);
  const { software: softwareItems, mobile: mobileItems, aiMl: aiMlItems } = stack;

  const totalAllCount = softwareItems.length + aiMlItems.length + mobileItems.length;

  const tracks = useMemo<Track[]>(() => {
    if (activeDomain === "software") {
      return [
        { id: "web-1", items: softwareItems, direction: "animate-marquee-left" },
        { id: "web-2", items: reversed(softwareItems), direction: "animate-marquee-right" },
      ];
    }
    if (activeDomain === "mobile") {
      return [
        { id: "mob-1", items: mobileItems, direction: "animate-marquee-left" },
        { id: "mob-2", items: reversed(mobileItems), direction: "animate-marquee-right" },
      ];
    }
    if (activeDomain === "ai-ml") {
      return [
        { id: "ai-1", items: aiMlItems, direction: "animate-marquee-left" },
        { id: "ai-2", items: reversed(aiMlItems), direction: "animate-marquee-right" },
      ];
    }
    return [
      { id: "all-web", items: softwareItems, direction: "animate-marquee-left" },
      { id: "all-ai", items: aiMlItems, direction: "animate-marquee-right" },
      { id: "all-mobile", items: mobileItems, direction: "animate-marquee-left" },
    ];
  }, [activeDomain, softwareItems, mobileItems, aiMlItems]);

  // In a single-domain view the second row is the same list reversed. Hide it
  // when motion is reduced, so the static view doesn't repeat every logo.
  const isSingleDomain = activeDomain !== "all";

  const domainTabs: { id: StackDomain; label: string; count: number }[] = [
    { id: "all", label: "All", count: totalAllCount },
    { id: "software", label: "Web & cloud", count: softwareItems.length },
    { id: "mobile", label: "Mobile", count: mobileItems.length },
    { id: "ai-ml", label: "AI & data", count: aiMlItems.length },
  ];

  return (
    <SectionWrapper id="tech-stack" variant="surface" border="bottom" py="py-20 sm:py-28" ariaLabel="Technology Stack">
      <SectionHeader
        align="left"
        badge="Tools we use"
        title="Proven, well-supported technology."
        description="We pick tools with large communities and long track records, so your product is easy to hire for and maintain long after launch."
      >
        <div className="mt-10 flex items-end justify-between gap-4 border-b border-border">
          <FilterTabs
            className="min-w-0"
            ariaLabel="Filter technologies"
            items={domainTabs.map((t) => ({ label: t.label, count: t.count }))}
            active={domainTabs.find((t) => t.id === activeDomain)?.label ?? "All"}
            onChange={(label) => {
              const tab = domainTabs.find((t) => t.label === label);
              if (tab) setActiveDomain(tab.id);
            }}
          />
          <button
            type="button"
            aria-pressed={paused}
            aria-controls="tech-stack-marquee"
            onClick={() => setPaused((p) => !p)}
            className={`mb-2 inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors motion-reduce:hidden ${
              paused
                ? "border-foreground bg-foreground text-background"
                : "border-border-hover text-foreground hover:border-foreground"
            }`}
          >
            {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
            Pause
          </button>
        </div>
      </SectionHeader>

      {/* Marquee tracks */}
      <div id="tech-stack-marquee" className="group relative mt-10 w-full overflow-hidden sm:mt-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface via-surface/80 to-transparent motion-reduce:hidden sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface via-surface/80 to-transparent motion-reduce:hidden sm:w-28"
        />

        <div className="space-y-3">
          {tracks.map((track, trackIdx) => {
            const unique = Math.max(1, track.items.length);
            const hideWhenStatic = isSingleDomain && trackIdx > 0;
            return (
              <div
                key={track.id}
                aria-hidden={hideWhenStatic ? "true" : undefined}
                className={`overflow-hidden py-1 ${hideWhenStatic ? "motion-reduce:hidden" : ""}`}
              >
                <ul
                  aria-label={hideWhenStatic ? undefined : "Technologies"}
                  className={`${track.direction} ${trackClass}`}
                  style={{
                    animationDuration: `${unique * 2}s`,
                    animationPlayState: paused ? "paused" : undefined,
                  }}
                >
                  {[...track.items, ...track.items].map((item, idx) => (
                    <TechChip
                      key={`${track.id}-${item.id}-${idx}`}
                      item={item}
                      duplicate={hideWhenStatic || idx >= unique}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}

export default TechStackSection;
