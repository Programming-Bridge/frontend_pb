"use client";

import { Analytics } from "@vercel/analytics/react";
import { VisitorTracker } from "./VisitorTracker";
import { TawkTo } from "./TawkTo";
import { ChatBot } from "./ChatBot";
import { ConsentBanner } from "./ConsentBanner";
import { GoogleAnalytics } from "./Analytics";

/**
 * Everything that isn't needed for the first paint. Loaded as one lazy chunk by
 * DeferredWidgets after the page is idle or the visitor first interacts.
 */
export default function LateWidgets() {
  return (
    <>
      <VisitorTracker />
      <Analytics />
      <TawkTo />
      <ChatBot />
      <ConsentBanner />
      {/* GA4 loads only after consent; Vercel Analytics is cookieless. */}
      <GoogleAnalytics />
    </>
  );
}
