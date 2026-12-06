import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

interface HomeCTAProps {
  /** Where the main button goes: "#contact" when a form follows on the page, otherwise the contact page. */
  href?: string;
  /** Standalone use (no form below) gets full bottom padding and a divider. */
  standalone?: boolean;
}

export function HomeCTA({ href = "/contact", standalone = false }: HomeCTAProps) {
  return (
    <section
      aria-labelledby="home-cta-heading"
      className={`w-full ${standalone ? "border-b border-border py-20 sm:py-28" : "pt-20 pb-6 sm:pt-28 sm:pb-10"}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              Let&apos;s talk
            </p>
            <h2 id="home-cta-heading" className="mt-5 text-4xl font-bold leading-[1.02] text-foreground sm:text-6xl md:text-7xl">
              Have an idea? <br className="hidden sm:block" />
              <span className="text-foreground-subtle">Let&apos;s build it together.</span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <Link
              href={href}
              className="group flex items-center justify-between gap-4 rounded-full bg-brand py-3 pl-7 pr-3 text-base font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
            >
              Tell us about your project
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-foreground text-brand transition-transform group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
            <div className="mt-6 text-sm text-foreground-muted">
              <a href="mailto:official@programmingbridge.org" className="flex min-h-11 items-center gap-2 hover:text-foreground">
                <Mail className="h-4 w-4" aria-hidden="true" /> official@programmingbridge.org
              </a>
              <a href="tel:+923155831940" className="flex min-h-11 items-center gap-2 hover:text-foreground">
                <Phone className="h-4 w-4" aria-hidden="true" /> +92 315 5831940
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCTA;
