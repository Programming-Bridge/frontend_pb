"use client";

import { openConsentSettings } from "@/lib/client/widgetEvents";
import { useConsent } from "@/app/components/Analytics";

/** Re-opens the cookie choice card and shows the current choice. */
export function CookieSettingsButton() {
  const consent = useConsent();
  const current =
    consent === "granted" ? "Analytics accepted" : consent === "denied" ? "Only necessary" : "Not chosen yet";

  return (
    <div className="mt-6 flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={openConsentSettings}
        className="min-h-11 cursor-pointer rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-border-hover hover:bg-surface-hover"
      >
        Cookie settings
      </button>
      <p className="text-sm text-foreground-muted" aria-live="polite">
        Your current choice: <span className="font-medium text-foreground">{current}</span>
      </p>
    </div>
  );
}
