"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { getConsent, onConsentChange } from "@/lib/consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-QCYK4XDQQN";

/** Reactive consent value: null on the server and before the visitor chooses. */
export function useConsent() {
  return useSyncExternalStore(onConsentChange, getConsent, () => null);
}

/**
 * Google Analytics 4, loaded only after the visitor accepts optional cookies
 * (see ConsentBanner). Loads lazily so it never competes with page content.
 * If consent is withdrawn later, GA is switched off for the rest of the visit.
 */
export function GoogleAnalytics() {
  const consent = useConsent();
  const granted = consent === "granted";

  useEffect(() => {
    if (!GA_ID) return;
    // GA's documented opt-out flag; honoured by gtag.js on every hit.
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = !granted;
  }, [granted]);

  if (!GA_ID || !granted) return null;

  return (
    <>
      <Script strategy="lazyOnload" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <Script
        id="google-analytics-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `,
        }}
      />
    </>
  );
}

export default GoogleAnalytics;
