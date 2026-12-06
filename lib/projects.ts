import type { Project } from "@/app/services/projectService";

/**
 * Shared, framework-free helpers for project data. Used by the server data layer
 * (lib/server/api.ts) and by client components (ProjectTile, HomeWork).
 */

export const FALLBACK_PROJECT_IMAGE = "/projects/webnix_logistics.webp";

const TITLE_SEPARATOR = /\s[–—-]\s/;

/** "Enaam – Skill Prize & Competition Suite" → "Enaam" */
export function projectName(p: Pick<Project, "title">): string {
  return (p.title || "").split(TITLE_SEPARATOR)[0].trim();
}

/** "Enaam – Skill Prize & Competition Suite" → "Skill Prize & Competition Suite" */
export function projectTagline(p: Pick<Project, "title">): string {
  const parts = (p.title || "").split(TITLE_SEPARATOR);
  return parts.length > 1 ? parts.slice(1).join(" – ").trim() : "";
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** A stored slug is used only when it is clean and reasonably short; otherwise the title is slugified. */
function baseSlug(p: Project): string {
  const stored = (p.slug || "").trim().toLowerCase();
  if (stored && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(stored) && stored.length <= 80) return stored;
  return slugify(projectName(p)) || slugify(p.title) || "project";
}

/**
 * Filters inactive projects, orders them (featured first, then admin order) and
 * gives every project a unique, URL-safe `slug`.
 */
export function normalizeProjects(list: Project[]): Project[] {
  const active = (list || []).filter((p) => p && p.title && p.isActive !== false);
  const sorted = [...active].sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || (a.order ?? 99) - (b.order ?? 99)
  );
  const used = new Set<string>();
  return sorted.map((p) => {
    const base = baseSlug(p);
    let slug = base;
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
    used.add(slug);
    return { ...p, slug };
  });
}

export function projectImage(p: Project): string {
  return p.image || p.imageUrl || p.img || FALLBACK_PROJECT_IMAGE;
}

/** Real public URL (http/https, not a placeholder domain) or null. */
export function liveUrl(p: Project): string | null {
  const url = (p.liveLink || p.liveUrl || "").trim();
  if (!/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(url)) return null;
  if (/example\.(com|org|net)/i.test(url)) return null;
  return url;
}

/** GitHub URL only when it points at an actual repository (owner/repo), not github.com itself. */
export function repoUrl(p: Project): string | null {
  const url = (p.gitLink || p.githubUrl || "").trim();
  return /^https?:\/\/(www\.)?github\.com\/[^/\s]+\/[^/\s]+/i.test(url) ? url : null;
}

/** Placeholder entries (demo links on example.com) are ranked last wherever we pick "best" projects. */
export function isPlaceholderProject(p: Project): boolean {
  return /example\.(com|org|net)/i.test(`${p.liveLink || ""} ${p.liveUrl || ""}`);
}

/** Meta line for tiles: "Web Engineering · In Progress" (status hidden when Completed). */
export function projectMeta(p: Project): string[] {
  const meta: string[] = [];
  if (p.category) meta.push(p.category);
  if (p.status && p.status !== "Completed") meta.push(p.status);
  return meta;
}

/** Only the fields a ProjectTile shows, so full case-study texts aren't sent to the browser with the grid. */
export function toTileProject(p: Project): Project {
  const text = p.shortDescription || projectTagline(p) || p.description || "";
  return {
    title: p.title,
    slug: p.slug,
    description: "",
    // Tiles clamp this to two lines.
    shortDescription: text.length > 320 ? `${text.slice(0, 320)}…` : text,
    category: p.category,
    status: p.status,
    image: projectImage(p),
    technologies: p.technologies?.slice(0, 4),
  };
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/;

export function isCloudinary(src: string): boolean {
  return CLOUDINARY_UPLOAD.test(src);
}

/**
 * Inserts an `f_auto,q_auto,w_<width>` transform after `/upload/` (keeps any existing transform after it).
 * Pass format "jpg" for share images, where crawlers may not accept WebP/AVIF.
 */
export function cloudinaryUrl(src: string, width = 1200, format: "auto" | "jpg" = "auto"): string {
  const m = src.match(CLOUDINARY_UPLOAD);
  if (!m) return src;
  return `${m[1]}f_${format},q_auto,c_limit,w_${width}/${m[2]}`;
}

/** 1200×630 JPEG crop of a Cloudinary image for link previews. */
export function cloudinaryShareUrl(src: string): string {
  const m = src.match(CLOUDINARY_UPLOAD);
  return m ? `${m[1]}f_jpg,q_auto,c_fill,w_1200,h_630/${m[2]}` : src;
}

/** Hosts allowed in next.config images.remotePatterns (kept in sync with B2's config). */
export function isOptimizableRemote(src: string): boolean {
  return /^https:\/\/(images\.unsplash\.com|res\.cloudinary\.com)\//.test(src);
}

/* ------------------------------------------------------------------ */
/* Related projects                                                    */
/* ------------------------------------------------------------------ */

function haystack(p: Project) {
  return {
    category: (p.category || "").toLowerCase(),
    text: `${p.title} ${(p.technologies || []).join(" ")}`.toLowerCase(),
  };
}

const isWeb = (c: string) => /\bweb\b|website|cms|wordpress/.test(c);
const isMobile = (c: string) => /mobile|android|ios|\bapps?\b|application/.test(c);
const isAi = (c: string) => /\bai\b|machine learning|\bml\b|artificial/.test(c);

/** Keyword rules mapping a service page slug to matching projects. */
const serviceMatchers: Record<string, (p: Project) => number> = {
  "web-development": (p) => (isWeb(haystack(p).category) ? 1 : 0),
  "mobile-app-development": (p) => (isMobile(haystack(p).category) ? 1 : 0),
  "android-development": (p) => {
    const { category, text } = haystack(p);
    if (!isMobile(category)) return 0;
    return /android|kotlin|jetpack/.test(text) ? 2 : 0;
  },
  "ai-automation": (p) => (isAi(haystack(p).category) ? 1 : 0),
  "wordpress-cms": (p) => {
    const { category, text } = haystack(p);
    if (/wordpress|woocommerce|cms/.test(`${category} ${text}`)) return 2;
    return isWeb(category) ? 1 : 0;
  },
  "api-cloud": (p) => {
    const { category, text } = haystack(p);
    if (/cloud|devops|api|backend/.test(category)) return 2;
    return /\baws\b|docker|kubernetes|terraform|fastapi|express|node\.?js/.test(text) ? 1 : 0;
  },
  "ui-ux-design": (p) => (/design|\bui\b|\bux\b/.test(haystack(p).category) ? 1 : 0),
  "custom-software": (p) => (/software|saas|enterprise|platform/.test(haystack(p).category) ? 1 : 0),
};

/** Projects relevant to a service page, best matches first. Empty when nothing matches. */
export function projectsForService(projects: Project[], serviceSlug: string, max = 4): Project[] {
  const score = serviceMatchers[serviceSlug];
  if (!score) return [];
  const ranked = projects
    .map((p, i) => ({ p, i, s: score(p) }))
    .filter((x) => x.s > 0)
    .sort(
      (a, b) =>
        Number(isPlaceholderProject(a.p)) - Number(isPlaceholderProject(b.p)) || b.s - a.s || a.i - b.i
    )
    .map((x) => x.p);
  return evenCount(ranked, max);
}

/** Other projects in the same category as `project`, up to `max`. */
export function relatedProjects(projects: Project[], project: Project, max = 3): Project[] {
  return projects
    .filter((p) => p.slug !== project.slug && p.category && p.category === project.category)
    .sort((a, b) => Number(isPlaceholderProject(a)) - Number(isPlaceholderProject(b)))
    .slice(0, max);
}

/** Keeps two-column grids tidy: 4, 2 or 1 items. */
function evenCount<T>(list: T[], max: number): T[] {
  if (list.length >= max) return list.slice(0, max);
  if (list.length > 1) return list.slice(0, list.length - (list.length % 2));
  return list;
}
