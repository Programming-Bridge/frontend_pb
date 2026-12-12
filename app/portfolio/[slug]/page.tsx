import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { SectionHeader } from "@/app/components/common";
import { ProjectImage, ProjectTile } from "@/app/components/home";
import { getProjectBySlug, getProjectsServer } from "@/lib/server/api";
import { reachableUrls } from "@/lib/server/links";
import {
  cloudinaryShareUrl,
  isCloudinary,
  liveUrl,
  projectImage,
  projectName,
  projectTagline,
  relatedProjects,
  repoUrl,
} from "@/lib/projects";
import type { Project } from "@/app/services/projectService";

export const revalidate = 300;
export const dynamicParams = true;

const SITE_URL = "https://www.programmingbridge.org";

export async function generateStaticParams() {
  const projects = await getProjectsServer();
  return projects.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }));
}

function summary(p: Project): string {
  const base = (p.shortDescription || projectTagline(p) || p.description || "").replace(/\s+/g, " ").trim();
  let text = base;
  if (text.length < 120) {
    const tech = p.technologies?.slice(0, 4).join(", ");
    const extra = tech
      ? ` Built by Programming Bridge${p.category ? ` (${p.category})` : ""} using ${tech}.`
      : ` Designed and engineered by Programming Bridge${p.category ? ` — ${p.category}` : ""}.`;
    text = text ? `${text.replace(/[.!?]+$/, "")}.${extra}` : extra.trim();
  }
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text;
}

/** Keeps the rendered "<title> | Programming Bridge" within 30–60 characters. */
function buildProjectTitle(p: Project): string {
  const name = projectName(p);
  const tagline = projectTagline(p);
  const MAX_PART = 39; // 39 + " | Programming Bridge" (21) = 60
  if (tagline) {
    const combined = `${name} – ${tagline}`;
    if (combined.length <= MAX_PART) return combined;
  }
  const withCaseStudy = `${name} Case Study`;
  if (withCaseStudy.length <= MAX_PART) return withCaseStudy;
  if (name.length <= MAX_PART) return name;
  return name.slice(0, MAX_PART).replace(/\s+\S*$/, "") || name.slice(0, MAX_PART);
}

/** Share image. Cloudinary images are cropped to 1200×630; other sources keep their own (unknown) size. */
function shareImage(p: Project): { url: string; width?: number; height?: number } {
  const src = projectImage(p);
  return isCloudinary(src) ? { url: cloudinaryShareUrl(src), width: 1200, height: 630 } : { url: src };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found", robots: { index: false } };
  }

  const seoTitle = buildProjectTitle(project);
  const description = summary(project);
  const url = `/portfolio/${project.slug}`;

  return {
    title: { absolute: `${seoTitle} | Programming Bridge` },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Programming Bridge",
      title: `${seoTitle} | Programming Bridge`,
      description,
      images: [{ ...shareImage(project), alt: project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | Programming Bridge`,
      description,
      images: [shareImage(project).url],
    },
  };
}

/** Renders the stored description: blank-line separated paragraphs, "Heading:" lines as subheadings, "Label: text" with a bold label. */
function Description({ text }: { text: string }) {
  const blocks = text
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        if (block.endsWith(":") && block.length <= 60) {
          return (
            <h3 key={i} className="pt-6 text-xl font-semibold text-foreground first:pt-0 sm:text-2xl">
              {block.slice(0, -1)}
            </h3>
          );
        }
        const labelled = block.match(/^([^:.]{2,60}):\s+(.+)$/);
        if (labelled) {
          return (
            <p key={i} className="text-base leading-relaxed text-foreground-muted sm:text-lg">
              <strong className="font-semibold text-foreground">{labelled[1]}:</strong> {labelled[2]}
            </p>
          );
        }
        return (
          <p key={i} className="text-base leading-relaxed text-foreground-muted sm:text-lg">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjectsServer()]);
  if (!project) notFound();

  const name = projectName(project);
  const tagline = projectTagline(project);
  // Buttons are shown only for links that respond (dead repos and staging sites are hidden).
  const [live, repo] = await reachableUrls([liveUrl(project), repoUrl(project)]);
  const related = relatedProjects(projects, project, 3);
  const pageUrl = `${SITE_URL}/portfolio/${project.slug}`;
  const image = shareImage(project).url;

  const meta: { label: string; value: string }[] = [];
  if (project.client) meta.push({ label: "Client", value: project.client });
  if (project.category) meta.push({ label: "Category", value: project.category });
  if (project.status && project.status !== "Completed") meta.push({ label: "Status", value: project.status });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/portfolio` },
          { "@type": "ListItem", position: 3, name, item: pageUrl },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#work`,
        name: project.title,
        headline: name,
        description: summary(project),
        url: pageUrl,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        image: image.startsWith("http") ? image : `${SITE_URL}${image}`,
        ...(project.category ? { genre: project.category } : {}),
        ...(project.technologies?.length ? { keywords: project.technologies.join(", ") } : {}),
        creator: { "@id": `${SITE_URL}/#organization`, "@type": "Organization", name: "Programming Bridge" },
        ...(live ? { sameAs: live } : {}),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <article>
          <header className="w-full pt-28 pb-12 sm:pt-36 sm:pb-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-2 text-sm text-foreground-subtle">
                  <li>
                    <Link href="/" className="hover:text-foreground">Home</Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link href="/portfolio" className="hover:text-foreground">Work</Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-foreground-muted">{name}</li>
                </ol>
              </nav>

              {project.category && (
                <p className="mt-10 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                  <span className="h-px w-8 bg-brand" aria-hidden="true" />
                  {project.category}
                </p>
              )}

              <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-8">
                  <h1 className="text-4xl font-bold leading-[1.04] text-foreground sm:text-6xl md:text-7xl">{name}</h1>
                  {tagline && (
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground-muted sm:text-xl">{tagline}</p>
                  )}
                </div>
                {(live || repo) && (
                  <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
                    {live && (
                      <a
                        href={live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background transition-colors hover:bg-brand hover:text-brand-foreground"
                      >
                        View live project
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                    {repo && (
                      <a
                        href={repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-border-hover px-7 py-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                      >
                        Source on GitHub
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {meta.length > 0 && (
                <dl className="mt-12 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
                  {meta.map((m) => (
                    <div key={m.label}>
                      <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">{m.label}</dt>
                      <dd className="mt-2 text-base text-foreground">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-surface">
              <ProjectImage
                src={projectImage(project)}
                alt={project.title}
                sizes="(min-width: 1280px) 1216px, 100vw"
                preload
              />
            </div>
          </div>

          <section aria-label="About the project" className="w-full border-b border-border py-16 sm:py-24">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
              <aside className="lg:col-span-4">
                {project.technologies && project.technologies.length > 0 && (
                  <div className="border-t border-border pt-5">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">Tools used</h2>
                    <p className="mt-3 text-base leading-relaxed text-foreground-muted">
                      {project.technologies.join("  ·  ")}
                    </p>
                  </div>
                )}
              </aside>
              <div className="lg:col-span-8">
                <h2 className="sr-only">About the project</h2>
                <Description text={project.description || project.shortDescription || ""} />
              </div>
            </div>
          </section>
        </article>

        <section aria-label="Need something similar?" className="w-full border-b border-border py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8">
            <div className="lg:col-span-8">
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                <span className="h-px w-8 bg-brand" aria-hidden="true" />
                Let&apos;s talk
              </p>
              <h2 className="mt-5 text-3xl font-bold leading-[1.08] text-foreground sm:text-5xl">
                Need something similar?
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground-muted sm:text-lg">
                Tell us what you have in mind and we&apos;ll explain how we&apos;d approach it for you.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href={`/contact?project=${encodeURIComponent(project.slug || slug)}&subject=${encodeURIComponent(name)}`}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
              >
                Start a similar project
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section aria-label="Related projects" className="w-full border-b border-border py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeader
                align="left"
                badge="More work"
                title="Related projects."
                description={`Other ${project.category ? project.category.toLowerCase() + " " : ""}projects we've built.`}
              />
              <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
                {related.map((p) => (
                  <ProjectTile key={p.slug} project={p} compact sizes="(min-width: 768px) 33vw, 100vw" />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
