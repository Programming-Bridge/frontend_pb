"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { setConsent } from "@/lib/consent";
import { useConsent } from "./Analytics";
import { OPEN_CONSENT_EVENT, openConsentSettings, takeConsentPending } from "@/lib/client/widgetEvents";

/** Re-open the cookie choice (e.g. from the privacy page). Lives in lib/client/widgetEvents. */
export { openConsentSettings };

/**
 * Small, non-blocking cookie choice card. Bottom-left on desktop (the chat
 * button sits bottom-right); a bottom sheet with side margins on mobile.
 * Two equal-weight choices; nothing optional loads until "Accept".
 */
export function ConsentBanner() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const descId = useId();
  const firstButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Consent lives in localStorage, so only decide visibility on the client.
    // The banner mounts late (DeferredWidgets): a "Cookie settings" click made before
    // that is kept as a pending flag and honoured here.
    const id = requestAnimationFrame(() => {
      setMounted(true);
      if (takeConsentPending()) setReopened(true);
    });
    const open = () => {
      takeConsentPending();
      setReopened(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener(OPEN_CONSENT_EVENT, open);
    };
  }, []);

  useEffect(() => {
    // When opened on request, move focus into the card.
    if (reopened) firstButtonRef.current?.focus();
  }, [reopened]);

  if (!mounted || (consent !== null && !reopened)) return null;

  const choose = (state: "granted" | "denied") => {
    setConsent(state);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="fixed inset-x-3 z-50 rounded-2xl border border-border bg-card p-5 text-foreground shadow-2xl sm:inset-x-auto sm:left-5 sm:bottom-5 sm:max-w-sm"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <p id={titleId} className="font-display text-base font-semibold">
        Cookies and analytics
      </p>
      <p id={descId} className="mt-2 text-sm leading-relaxed text-foreground-muted">
        We&apos;d like to use Google Analytics to understand how the site is used. It only loads if you accept.{" "}
        <Link href="/privacy" className="font-medium text-brand underline underline-offset-2 hover:text-brand-hover">
          Privacy notice
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          ref={firstButtonRef}
          type="button"
          onClick={() => choose("granted")}
          className="min-h-11 cursor-pointer rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-border-hover hover:bg-surface-hover"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="min-h-11 cursor-pointer rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-border-hover hover:bg-surface-hover"
        >
          Only necessary
        </button>
      </div>
    </div>
  );
}

export default ConsentBanner;
