"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { OPEN_CHATBOT_EVENT, OPEN_CONSENT_EVENT } from "@/lib/client/widgetEvents";

const LateWidgets = dynamic(() => import("./LateWidgets"), { ssr: false });

/** Pause after `load` before asking for idle time. */
const AFTER_LOAD_MS = 1500;
/** Fallback delay when the browser has no requestIdleCallback (Safari). */
const IDLE_FALLBACK_MS = 2500;
/** Upper bound for requestIdleCallback. */
const IDLE_TIMEOUT_MS = 3000;

const INTERACTION_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll", "wheel"] as const;

/**
 * Mounts the non-critical widgets (ChatBot + WhatsApp cluster + mobile CTA, cookie
 * banner, visit tracking, analytics, Tawk loader) after the first paint: on the
 * first interaction, when the browser is idle after `load`, or immediately when
 * something asks for the chat / cookie settings. Requests made before the widgets
 * exist are not lost: see lib/client/widgetEvents.ts.
 */
export function DeferredWidgets() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    let idleId: number | null = null;
    let timerId: number | null = null;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => setReady(true);

    const scheduleIdle = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(mount, { timeout: IDLE_TIMEOUT_MS });
      else timerId = window.setTimeout(mount, IDLE_FALLBACK_MS);
    };

    // Wait for `load` so the widgets never compete with the page's own resources.
    const afterLoad = () => {
      timerId = window.setTimeout(scheduleIdle, AFTER_LOAD_MS);
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    const opts: AddEventListenerOptions = { passive: true, once: true };
    INTERACTION_EVENTS.forEach((e) => window.addEventListener(e, mount, opts));
    window.addEventListener(OPEN_CHATBOT_EVENT, mount);
    window.addEventListener(OPEN_CONSENT_EVENT, mount);

    return () => {
      window.removeEventListener("load", afterLoad);
      if (idleId !== null) w.cancelIdleCallback?.(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
      INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, mount));
      window.removeEventListener(OPEN_CHATBOT_EVENT, mount);
      window.removeEventListener(OPEN_CONSENT_EVENT, mount);
    };
  }, [ready]);

  return ready ? <LateWidgets /> : null;
}

export default DeferredWidgets;
