import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { StatsStrip } from "@/app/components/StatsStrip";
import { ContactSection } from "@/app/components/ContactSection";
import { PageHero, SectionHeader } from "@/app/components/common";
import { HomeProcess, HomeCTA, ProjectTile } from "@/app/components/home";
import { getProjectsServer } from "@/lib/server/api";
import { projectsForService } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { FAQ } from "@/app/components/sections";
import { getServiceFaqs } from "@/app/data/faqs";

export const revalidate = 300;

interface Deliverable {
  title: string;
  body: string;
}

interface ServiceConfig {
  slug: string;
  title: string;
  seoTitle: string;
  badge: string;
  description: string;
  goodFor: string;
  deliverables: Deliverable[];
  technologies: string[];
}

const serviceConfigs: Record<string, ServiceConfig> = {
  "web-development": {
    slug: "web-development",
    title: "Web applications",
    seoTitle: "Web Application Development",
    badge: "Web development",
    description:
      "Customer portals, SaaS products, dashboards and marketing sites that load fast, work on every device and are easy for your team to update.",
    goodFor: "Startups launching a first product, and businesses replacing spreadsheets or outdated internal tools.",
    deliverables: [
      { title: "Product & database planning", body: "We map out pages, users and data before writing code, so the build stays on budget." },
      { title: "Front end", body: "Fast, accessible interfaces built with Next.js and React that look right on phones, tablets and desktops." },
      { title: "Back end & APIs", body: "Secure Node.js APIs, logins, payments and admin panels — the parts your users never see but rely on." },
      { title: "Launch & hosting", body: "Automated testing and deployment on AWS or Vercel, with monitoring set up before go-live." },
    ],
    technologies: ["Next.js", "React", "TypeScript", "Node.js", "Express", "PostgreSQL", "MongoDB", "Tailwind CSS"],
  },
  "mobile-app-development": {
    slug: "mobile-app-development",
    title: "iOS & Android apps",
    seoTitle: "iOS & Android App Development",
    badge: "Mobile apps",
    description:
      "One codebase for both app stores with Flutter or React Native — with offline support, push notifications and payments built in.",
    goodFor: "Businesses that need to reach both iPhone and Android users without paying for two separate apps.",
    deliverables: [
      { title: "App design", body: "Screens designed for real thumbs and real phones, following Apple and Google guidelines." },
      { title: "Cross-platform build", body: "A single Flutter or React Native codebase that feels native on both platforms." },
      { title: "Works offline", body: "Data saved on the device and synced when the connection comes back." },
      { title: "Store submission", body: "We prepare listings, screenshots and builds, and handle App Store and Google Play review." },
    ],
    technologies: ["Flutter", "Dart", "React Native", "TypeScript", "Firebase", "SQLite", "Fastlane"],
  },
  "android-development": {
    slug: "android-development",
    title: "Native Android apps",
    seoTitle: "Native Android App Development",
    badge: "Android",
    description:
      "Android apps built natively in Kotlin and Jetpack Compose, for when you need the best performance or deep access to device hardware.",
    goodFor: "Products that rely on sensors, Bluetooth, background tasks or very large Android audiences.",
    deliverables: [
      { title: "Modern Android UI", body: "Interfaces built with Jetpack Compose and Material 3 that adapt to every screen size." },
      { title: "Solid architecture", body: "Clean, testable structure (MVVM/MVI with Hilt) that stays maintainable as features grow." },
      { title: "Device features", body: "Camera, location, sensors, Bluetooth and secure on-device storage." },
      { title: "Play Store release", body: "Signed builds, staged rollouts and crash reporting from day one." },
    ],
    technologies: ["Kotlin", "Jetpack Compose", "Coroutines", "Room DB", "Hilt", "Retrofit", "Material 3"],
  },
  "api-cloud": {
    slug: "api-cloud",
    title: "Cloud, APIs & DevOps",
    seoTitle: "Cloud, APIs & DevOps Engineering",
    badge: "Cloud & APIs",
    description:
      "Reliable back ends, APIs and cloud setups that keep your product running as it grows — and make releasing updates a non-event.",
    goodFor: "Teams whose app is slowing down, going offline, or whose releases are risky and manual.",
    deliverables: [
      { title: "APIs & integrations", body: "Well-documented REST or GraphQL APIs, and connections to the third-party tools you already use." },
      { title: "Cloud setup", body: "AWS infrastructure set up with Docker and Terraform, so it can be rebuilt or scaled on demand." },
      { title: "Automated releases", body: "CI/CD pipelines that test and deploy every change automatically." },
      { title: "Monitoring & security", body: "Alerts, backups, logging and access controls so problems are caught early." },
    ],
    technologies: ["AWS", "Docker", "Kubernetes", "Node.js", "FastAPI", "PostgreSQL", "Redis", "Terraform"],
  },
  "wordpress-cms": {
    slug: "wordpress-cms",
    title: "WordPress & e-commerce",
    seoTitle: "WordPress & WooCommerce Studio",
    badge: "WordPress & CMS",
    description:
      "WordPress and WooCommerce sites that are fast, secure and simple for your team to edit — including headless setups with a Next.js front end.",
    goodFor: "Content-heavy sites and online stores that need to be easy to manage without a developer.",
    deliverables: [
      { title: "Custom themes", body: "Designed for your brand, not a recycled template, and easy to edit in the dashboard." },
      { title: "Custom plugins", body: "Features built specifically for your business when off-the-shelf plugins fall short." },
      { title: "Online stores", body: "WooCommerce set up with payments, shipping and a fast, simple checkout." },
      { title: "Speed & security", body: "Caching, image optimisation, updates and backups to keep the site quick and safe." },
    ],
    technologies: ["WordPress", "PHP", "MySQL", "Next.js", "GraphQL", "WooCommerce", "Tailwind CSS"],
  },
  "ai-automation": {
    slug: "ai-automation",
    title: "AI & automation",
    seoTitle: "AI & Workflow Automation",
    badge: "AI & automation",
    description:
      "Practical AI that saves your team time: assistants that answer from your own documents, smarter search, and automations for repetitive work.",
    goodFor: "Businesses with lots of documents, support tickets or manual data entry.",
    deliverables: [
      { title: "Document assistants", body: "Chat assistants that answer questions using your own files and knowledge base, with sources." },
      { title: "AI in your product", body: "Features like summaries, smart search and recommendations added to your existing app." },
      { title: "Workflow automation", body: "Automating repetitive tasks such as data entry, report generation and email triage." },
      { title: "Data & predictions", body: "Dashboards and machine learning models that help you spot trends and plan ahead." },
    ],
    technologies: ["Python", "OpenAI", "Claude", "FastAPI", "LangChain", "PyTorch", "Qdrant", "Docker"],
  },
  "ui-ux-design": {
    slug: "ui-ux-design",
    title: "Product & UI design",
    seoTitle: "Product & UI/UX Design",
    badge: "Design",
    description:
      "Research, wireframes and polished interfaces in Figma — handed over as a design system your developers can build from directly.",
    goodFor: "New products that need a clear direction, and existing products that users find confusing.",
    deliverables: [
      { title: "Research & wireframes", body: "We talk to your users and sketch the key flows before anything is polished." },
      { title: "Interface design", body: "Clean, on-brand screens for web and mobile, with clickable prototypes to test early." },
      { title: "Design system", body: "Reusable components, colours and type styles so every new screen stays consistent." },
      { title: "Developer handoff", body: "Specs and assets organised so developers build exactly what was designed." },
    ],
    technologies: ["Figma", "Design systems", "Prototyping", "Design tokens", "Tailwind CSS", "Storybook"],
  },
  "custom-software": {
    slug: "custom-software",
    title: "Custom software",
    seoTitle: "Custom Software Development",
    badge: "Custom software",
    description:
      "Software built around the way your business actually works — replacing manual processes, connecting systems, or modernising an old application.",
    goodFor: "Operations that have outgrown off-the-shelf tools, or legacy systems that are hard to change.",
    deliverables: [
      { title: "Process mapping", body: "We learn how your team works today and design software that fits it." },
      { title: "Modernising old systems", body: "Moving legacy applications to a modern, maintainable stack, step by step and without downtime." },
      { title: "Tested & documented", body: "Automated tests and clear documentation so the system can be maintained for years." },
      { title: "Full handover", body: "Source code, documentation and accounts are yours, with training for your team." },
    ],
    technologies: ["TypeScript", "Python", "Go", "Next.js", "Node.js", "PostgreSQL", "Docker", "Kubernetes"],
  },
};

// Aliases mapping alternative slugs to canonical service configurations
const serviceAliases: Record<string, string> = {
  "app-mobile-development": "mobile-app-development",
  "mobile-development": "mobile-app-development",
  "app-development": "mobile-app-development",
  "native-android-development": "android-development",
  "native-android": "android-development",
  "android-apps": "android-development",
  "cloud-engineering": "api-cloud",
  "cloud-devops": "api-cloud",
  "api-cloud-solutions": "api-cloud",
  "cloud-solutions": "api-cloud",
  "wordpress-development": "wordpress-cms",
  "cms-development": "wordpress-cms",
  "ai-engineering": "ai-automation",
  "machine-learning": "ai-automation",
  "ai-ml": "ai-automation",
  "product-design": "ui-ux-design",
  "ui-ux": "ui-ux-design",
  "software-architecture": "custom-software",
  "custom-software-development": "custom-software",
};

/**
 * Resolves a service slug to its canonical configuration, or null if invalid.
 */
function getServiceConfig(rawSlug: string): ServiceConfig | null {
  if (!rawSlug) return null;
  const normalized = rawSlug.toLowerCase().trim();

  if (serviceConfigs[normalized]) {
    return serviceConfigs[normalized];
  }

  const aliasTarget = serviceAliases[normalized];
  if (aliasTarget && serviceConfigs[aliasTarget]) {
    return serviceConfigs[aliasTarget];
  }

  return null;
}

export async function generateStaticParams() {
  // Alias slugs are not pre-rendered: next.config.ts 308-redirects them to the canonical slug.
  return Object.keys(serviceConfigs).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = getServiceConfig(slug);

  if (!config) {
    return {
      title: "Service not found",
      description: "The requested service could not be found.",
    };
  }

  return pageMetadata({ title: config.seoTitle, description: config.description, path: `/services/${config.slug}` });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = getServiceConfig(slug);

  // If slug is not a valid service or alias, trigger HTTP 404 (Fixes C-02)
  if (!config) {
    notFound();
  }

  const relatedWork = projectsForService(await getProjectsServer(), config.slug, 4);

  const serviceUrl = `https://www.programmingbridge.org/services/${config.slug}`;
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${serviceUrl}#service`,
        name: config.seoTitle,
        serviceType: config.badge,
        description: config.description,
        url: serviceUrl,
        provider: {
          "@id": "https://www.programmingbridge.org/#organization",
          "@type": "Organization",
          name: "Programming Bridge",
          url: "https://www.programmingbridge.org",
        },
        areaServed: "Worldwide",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.programmingbridge.org" },
          { "@type": "ListItem", position: 2, name: "Services", item: "https://www.programmingbridge.org/services" },
          {
            "@type": "ListItem",
            position: 3,
            name: config.title,
            item: `https://www.programmingbridge.org/services/${config.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <PageHero
        eyebrow={config.badge}
        title={config.title}
        description={config.description}
        aside={
          <div className="border-t border-border pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">A good fit for</p>
            <p className="mt-3 text-base leading-relaxed text-foreground">{config.goodFor}</p>
          </div>
        }
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            href="#contact"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background transition-colors hover:bg-brand"
          >
            Get an estimate
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center rounded-full border border-border-hover px-7 py-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
          >
            All services
          </Link>
        </div>
      </PageHero>

      <section aria-label="What you get" className="w-full border-b border-border py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="left"
            badge="What you get"
            title="What's included."
            description="Every project is scoped to what you actually need — these are the pieces we most often deliver."
          />
          <div className="reveal-stagger mt-14 grid gap-x-12 sm:grid-cols-2">
            {config.deliverables.map((d, i) => (
              <div key={d.title} className="border-t border-border py-8">
                <span className="font-display text-sm font-semibold text-foreground-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-2xl font-semibold text-foreground">{d.title}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-foreground-muted">{d.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-baseline sm:gap-10">
            <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">Tools we use</p>
            <p className="text-base leading-relaxed text-foreground-muted">{config.technologies.join("  ·  ")}</p>
          </div>
        </div>
      </section>

      {relatedWork.length > 0 && (
        <section aria-label="Related work" className="w-full border-b border-border py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              align="left"
              badge="Related work"
              title="Projects like this."
              description="A few projects from our portfolio that used this kind of work."
            />
            <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {relatedWork.map((p) => (
                <ProjectTile key={p.slug} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <StatsStrip />
      <HomeProcess />
      <FAQ id="service-faq" items={getServiceFaqs(config.slug)} title="Questions about this service." withJsonLd />
      <HomeCTA href="#contact" />
      <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
