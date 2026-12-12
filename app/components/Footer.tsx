import Link from "next/link";
import Image from "next/image";
import logoImg from "@/public/logo.png";
import { BackToTopButton, FooterChatButton } from "./FooterActions";

const columns = [
  {
    title: "Services",
    links: [
      { label: "Web applications", href: "/services/web-development" },
      { label: "iOS & Android apps", href: "/services/mobile-app-development" },
      { label: "Native Android", href: "/services/android-development" },
      { label: "AI & automation", href: "/services/ai-automation" },
      { label: "Cloud & APIs", href: "/services/api-cloud" },
      { label: "WordPress & CMS", href: "/services/wordpress-cms" },
      { label: "Product & UI design", href: "/services/ui-ux-design" },
      { label: "Custom software", href: "/services/custom-software" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about/company" },
      { label: "Our work", href: "/portfolio" },
      { label: "Team", href: "/about/team" },
      { label: "Careers", href: "/about/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/139694030/" },
  { label: "GitHub", href: "https://github.com/Programming-Bridge" },
];

export function Footer() {
  return (
    <footer className="w-full bg-ink text-ink-foreground">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 sm:pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand + contact */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3" aria-label="Programming Bridge home">
              <Image src={logoImg} alt="" width={40} height={40} className="h-10 w-10 rounded-lg" />
              <span className="font-display text-lg font-semibold">Programming Bridge</span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-foreground/65">
              A software studio designing and building web apps, mobile apps and AI tools for founders and growing
              businesses.
            </p>

            <div className="mt-8 space-y-2 text-sm">
              <a href="mailto:official@programmingbridge.org" className="block text-ink-foreground hover:text-ink-accent">
                official@programmingbridge.org
              </a>
              <a
                href="https://wa.me/923155831940"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-ink-foreground/80 hover:text-ink-accent"
              >
                +92 315 5831940 · WhatsApp
              </a>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-foreground/65">{col.title}</h2>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-ink-foreground/80 transition-colors hover:text-ink-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-foreground/65">Follow</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {socials.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-foreground/80 transition-colors hover:text-ink-accent"
                  >
                    {s.label} ↗
                  </a>
                </li>
              ))}
              <li>
                <FooterChatButton />
              </li>
            </ul>
          </div>
        </div>

        {/* Large wordmark: purely decorative, so it is drawn as SVG rather than page text. */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="reveal pointer-events-none mt-20 block h-[8vw] w-full select-none overflow-visible font-display text-[8vw] font-bold tracking-tight text-ink-foreground/[0.06] lg:h-[7rem] lg:text-[7rem]"
        >
          <text x="0" y="50%" dominantBaseline="central" fill="currentColor">
            Programming Bridge
          </text>
        </svg>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 pr-36 text-xs text-ink-foreground/65 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>© {new Date().getFullYear()} Programming Bridge. All rights reserved.</p>
            <Link href="/privacy" className="transition-colors hover:text-ink-foreground">
              Privacy
            </Link>
          </div>
          <BackToTopButton />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
