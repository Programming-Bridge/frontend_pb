"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

const HIDDEN_ROUTES = ["/contact", "/dashboard", "/login"];

interface MobileCTAProps {
  /** Hide while something else owns the bottom of the screen (open chat panel, mobile menu). */
  suppressed?: boolean;
}

function isInView(el: Element | null) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

/**
 * Slim "Get an estimate" bar for phones (< 768px).
 *
 * - Appears once the visitor has scrolled past the hero (~70% of the viewport).
 * - Hides while the contact form (#contact) or the footer is on screen.
 * - Not shown on /contact, /dashboard or /login.
 * - Sits to the LEFT of the floating chat cluster (ChatBot reserves the right edge),
 *   and respects the iOS safe-area inset.
 * Mounted inside ChatBot's floating layer.
 */
export function MobileCTA({ suppressed = false }: MobileCTAProps) {
  const pathname = usePathname() || "/";
  const hiddenRoute = HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  const [visible, setVisible] = useState(false);
  const [hasContactOnPage, setHasContactOnPage] = useState(false);

  useEffect(() => {
    if (hiddenRoute) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const contact = document.getElementById("contact");
      const footer = document.querySelector("footer");
      setHasContactOnPage(Boolean(contact));
      const pastHero = window.scrollY > window.innerHeight * 0.7;
      setVisible(pastHero && !isInView(contact) && !isInView(footer));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [hiddenRoute, pathname]);

  if (hiddenRoute) return null;

  const show = visible && !suppressed;
  const href = hasContactOnPage ? "#contact" : "/contact";

  return (
    <div
      className={`pointer-events-none fixed left-4 right-[8.5rem] z-40 md:hidden bottom-[calc(1rem+env(safe-area-inset-bottom))] transition-[opacity,transform] duration-200 ${
        show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      aria-hidden={!show}
    >
      <Link
        href={href}
        tabIndex={show ? 0 : -1}
        onClick={(e) => {
          if (href !== "#contact") return;
          const el = document.getElementById("contact");
          if (!el) return;
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          // Move focus to the first field so keyboard and screen-reader users land in the form.
          window.setTimeout(() => {
            el.querySelector<HTMLInputElement>("input:not([tabindex='-1']), textarea")?.focus({ preventScroll: true });
          }, 450);
        }}
        className={`flex h-[3.625rem] w-full items-center justify-between gap-2 rounded-full bg-foreground pl-5 pr-4 text-sm font-semibold text-background shadow-lg shadow-black/10 transition-colors hover:bg-brand hover:text-brand-foreground ${
          show ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <span>Get an estimate</span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default MobileCTA;
