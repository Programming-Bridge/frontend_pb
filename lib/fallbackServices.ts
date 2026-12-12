import type { ServiceCard } from "@/app/services/serviceCardService";

/**
 * Shown when the services API is unreachable so service lists never render empty.
 * Plain module (no "use client") so both server and client code can import it.
 */
export const fallbackServices: ServiceCard[] = [
  {
    title: "Web applications",
    description:
      "Customer portals, SaaS products, dashboards and marketing sites — built with Next.js and Node, and fast on every device.",
    tags: ["Next.js", "React", "Node.js", "PostgreSQL"],
    link: "/services/web-development",
  },
  {
    title: "Mobile apps",
    description:
      "Native Android and cross-platform iOS/Android apps with offline support, payments and push notifications.",
    tags: ["Kotlin", "Flutter", "React Native"],
    link: "/services/mobile-app-development",
  },
  {
    title: "AI & automation",
    description:
      "Chat assistants trained on your documents, smart search, and automations that remove repetitive work from your team's day.",
    tags: ["OpenAI", "RAG", "Python"],
    link: "/services/ai-automation",
  },
  {
    title: "Cloud, APIs & DevOps",
    description:
      "Reliable backends and APIs, deployed on AWS with automated testing and releases, so shipping updates is routine.",
    tags: ["AWS", "Docker", "CI/CD"],
    link: "/services/api-cloud",
  },
  {
    title: "Product & UI design",
    description:
      "Research, wireframes and polished interfaces in Figma, handed over as a design system your developers can build from.",
    tags: ["Figma", "Design systems", "Prototyping"],
    link: "/services/ui-ux-design",
  },
  {
    title: "Native Android apps",
    description:
      "Android apps built natively in Kotlin and Jetpack Compose for maximum performance, hardware access and Play Store reliability.",
    tags: ["Kotlin", "Jetpack Compose", "Material 3"],
    link: "/services/android-development",
  },
  {
    title: "WordPress & e-commerce",
    description:
      "Fast, secure WordPress and WooCommerce sites that are easy for your team to edit — including headless Next.js setups.",
    tags: ["WordPress", "WooCommerce", "Next.js"],
    link: "/services/wordpress-cms",
  },
  {
    title: "Custom software",
    description:
      "Bespoke software built around how your business works — replacing manual processes, connecting systems, or modernising legacy apps.",
    tags: ["TypeScript", "Python", "PostgreSQL", "Docker"],
    link: "/services/custom-software",
  },
];
