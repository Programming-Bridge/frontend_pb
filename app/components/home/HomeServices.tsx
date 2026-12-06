import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ServiceCard } from "@/app/services/serviceCardService";
import { fallbackServices } from "@/lib/fallbackServices";
import { SectionHeader } from "../common";

function resolveLink(card: ServiceCard) {
  const link = card.link;
  if (link && !["#", "#services", "/services"].includes(link)) return link;
  const t = card.title.toLowerCase();
  if (t.includes("mobile") || t.includes("app") || t.includes("android") || t.includes("ios")) return "/services/mobile-app-development";
  if (t.includes("ai") || t.includes("machine") || t.includes("data")) return "/services/ai-automation";
  if (t.includes("design") || t.includes("ui")) return "/services/ui-ux-design";
  if (t.includes("cloud") || t.includes("devops") || t.includes("api")) return "/services/api-cloud";
  if (t.includes("wordpress") || t.includes("cms")) return "/services/wordpress-cms";
  if (t.includes("web")) return "/services/web-development";
  return "/services";
}

interface HomeServicesProps {
  /** Hide the section header when the page already has a hero. */
  showHeader?: boolean;
  limit?: number;
  /** From getServicesServer() in lib/server/api.ts; the bundled list is used when missing. */
  initialServices?: ServiceCard[];
}

export function HomeServices({ showHeader = true, limit = 6, initialServices }: HomeServicesProps = {}) {
  const active = (initialServices ?? []).filter((c) => c.isActive !== false);
  const services = (active.length ? active : fallbackServices).slice(0, limit);

  return (
    <section id="services" aria-label="Services" className={`w-full border-b border-border ${showHeader ? "bg-surface py-20 sm:py-28" : "pb-20 sm:pb-28"}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {showHeader && (<SectionHeader
          align="left"
          badge="Services"
          title="One team, from first sketch to launch day."
          description="You don't need to coordinate a designer, a web developer and a mobile developer separately. We handle the whole product, or plug into the team you already have."
        />)}
        {/* Keeps the heading order h1 → h2 → h3 when the visible header is hidden. */}
        {!showHeader && <h2 className="sr-only">Our services</h2>}

        <ol className={`reveal-stagger ${showHeader ? "mt-14" : ""} border-t border-border`}>
          {services.map((s, i) => (
            <li key={s._id || s.id || s.title} className="border-b border-border">
              <Link
                href={resolveLink(s)}
                className="group grid gap-4 py-8 sm:py-10 md:grid-cols-12 md:items-start md:gap-8"
              >
                <span className="font-display text-sm font-semibold text-foreground-subtle md:col-span-1 md:pt-2">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-2xl font-semibold text-foreground transition-colors group-hover:text-brand sm:text-3xl md:col-span-4">
                  {s.title}
                </h3>
                <div className="md:col-span-6">
                  <p className="text-base leading-relaxed text-foreground-muted">{s.description}</p>
                  {s.tags && s.tags.length > 0 && (
                    <p className="mt-4 text-sm text-foreground-subtle">{s.tags.slice(0, 5).join("  ·  ")}</p>
                  )}
                </div>
                <span className="hidden md:col-span-1 md:flex md:justify-end md:pt-1">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-hover text-foreground transition-all group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HomeServices;
