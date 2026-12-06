import { cache } from "react";
import type { Project } from "@/app/services/projectService";
import type { ServiceCard } from "@/app/services/serviceCardService";
import type { TeamMember } from "@/app/services/teamService";
import type { Career } from "@/app/services/careerService";
import { sanitizeTechItem } from "@/app/services/techStackService";
import {
  enrichedAiMlStack,
  enrichedMobileStack,
  enrichedTechStack,
  type TechStackItem,
} from "@/app/data/techStackData";
import { normalizeTeam } from "@/lib/team";
import { defaultProjects } from "@/app/data/projectsData";
import { fallbackServices } from "@/lib/fallbackServices";
import { normalizeProjects } from "@/lib/projects";

/**
 * Server-side data layer. Read-only GET requests against the public API, cached
 * with ISR (`revalidate`). Every fetcher falls back to bundled data so pages
 * render even when the API is down.
 */

export const REVALIDATE_SECONDS = 300;

const rawUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").trim().replace(/\/+$/, "");
const API_BASE = rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;

/** Accepts `{ data: T[] }`, a bare array, or `{ data: T }` (same shapes the client services handle). */
function toList<T>(body: unknown): T[] {
  if (Array.isArray(body)) return body as T[];
  if (body && typeof body === "object" && "data" in body) {
    const data = (body as { data: unknown }).data;
    if (Array.isArray(data)) return data as T[];
    if (data && typeof data === "object") return [data as T];
  }
  return [];
}

async function getList<T>(path: string): Promise<T[]> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`GET ${path} failed with ${res.status}`);
  return toList<T>(await res.json());
}

/** Active projects, featured first, each with a unique `slug`. Falls back to bundled projects. */
export const getProjectsServer = cache(async (): Promise<Project[]> => {
  try {
    const list = normalizeProjects(await getList<Project>("/projects"));
    if (list.length) return list;
  } catch (err) {
    // While serving, fail the regeneration so Next keeps the last good page. Falling back here
    // would turn every project that exists only in the database into a cached 404.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.warn("[server api] projects unavailable, using fallback:", err instanceof Error ? err.message : err);
  }
  return normalizeProjects(defaultProjects);
});

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjectsServer();
  return projects.find((p) => p.slug === slug) ?? null;
}

/** Active service cards in admin order. Falls back to the bundled list. */
export const getServicesServer = cache(async (): Promise<ServiceCard[]> => {
  try {
    const list = (await getList<ServiceCard>("/services"))
      .filter((c) => c && c.title && c.isActive !== false)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    if (list.length) return list;
  } catch (err) {
    console.warn("[server api] services unavailable, using fallback:", err instanceof Error ? err.message : err);
  }
  return fallbackServices;
});

/** Team members with unusable links removed. Empty when the API is down (no placeholder people). */
export const getTeamServer = cache(async (): Promise<TeamMember[]> => {
  try {
    return normalizeTeam(await getList<TeamMember>("/team"));
  } catch (err) {
    console.warn("[server api] team unavailable:", err instanceof Error ? err.message : err);
    return [];
  }
});

/** Open roles. Empty when the API is down. */
export const getCareersServer = cache(async (): Promise<Career[]> => {
  try {
    return (await getList<Career>("/careers")).filter((c) => c && c.title && c.isActive !== false && c.isOpen !== false);
  } catch (err) {
    console.warn("[server api] careers unavailable:", err instanceof Error ? err.message : err);
    return [];
  }
});

/** Only what the tech-stack chips render, to keep the page payload small. */
export interface TechChipItem {
  id: string;
  name: string;
  svgUrl: string;
  label: string;
  invertInDark?: boolean;
}

export interface TechStackByDomain {
  software: TechChipItem[];
  mobile: TechChipItem[];
  aiMl: TechChipItem[];
}

/** Technologies per domain; each domain falls back to the bundled list when the API has none. */
export const getTechStackServer = cache(async (): Promise<TechStackByDomain> => {
  let list: TechStackItem[] = [];
  try {
    list = (await getList<TechStackItem>("/tech-stack")).filter((t) => t && t.name && t.isActive !== false);
  } catch (err) {
    console.warn("[server api] tech stack unavailable, using fallback:", err instanceof Error ? err.message : err);
  }
  const pick = (domain: TechStackItem["domain"], fallback: TechStackItem[]): TechChipItem[] => {
    const own = list.filter((t) => t.domain === domain);
    return (own.length ? own : fallback).map((item) => {
      const t = sanitizeTechItem(item);
      return {
        id: t.id || t._id || t.name,
        name: t.name,
        svgUrl: t.svgUrl,
        label: t.badge || t.categoryLabel || t.category,
        ...(t.invertInDark ? { invertInDark: true } : {}),
      };
    });
  };
  return {
    software: pick("software", enrichedTechStack),
    mobile: pick("mobile", enrichedMobileStack),
    aiMl: pick("ai-ml", enrichedAiMlStack),
  };
});
