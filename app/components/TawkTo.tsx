"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasOptionalConsent, onConsentChange } from "@/lib/consent";

/**
 * Tawk.to live chat, loaded ON DEMAND only.
 *
 * Nothing from tawk.to is fetched on page load. The script is injected the first
 * time the visitor asks for a person (ChatBot → "Talk to a person", which calls
 * `openLiveChat()`), and only if they have granted optional consent
 * (`lib/consent.ts`). Once loaded, the chat window is maximised; Tawk's own
 * launcher bubble stays hidden because our ChatBot is the entry point.
 *
 * Dark-mode styling of the Tawk iframes is handled in CSS (globals.css,
 * "Tawk.to Chat Widget" block), so no polling or DOM observers run here.
 */

interface TawkApi {
  onBeforeLoad?: () => void;
  onLoad?: () => void;
  onChatMinimized?: () => void;
  onChatEnded?: () => void;
  hideWidget?: () => void;
  showWidget?: () => void;
  maximize?: () => void;
  [key: string]: unknown;
}

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
    $_Tawk?: { init?: boolean };
  }
}

/** Fired to request the live chat. */
export const LIVE_CHAT_OPEN_EVENT = "pb-open-live-chat";
/** Fired by TawkTo with `{ status: "opened" | "failed" }`. */
export const LIVE_CHAT_STATUS_EVENT = "pb-live-chat-status";

export type LiveChatStatus = "opened" | "failed";

/**
 * Ask for the live chat. Returns false (and does nothing) if the visitor hasn't
 * granted optional consent — the caller should then offer WhatsApp/email or ask
 * for consent explicitly.
 */
export function openLiveChat(): boolean {
  if (typeof window === "undefined" || !hasOptionalConsent()) return false;
  window.dispatchEvent(new CustomEvent(LIVE_CHAT_OPEN_EVENT));
  return true;
}

const SCRIPT_ID = "tawk-to-script";
const LOAD_TIMEOUT_MS = 12000;

function emitStatus(status: LiveChatStatus) {
  window.dispatchEvent(new CustomEvent(LIVE_CHAT_STATUS_EVENT, { detail: { status } }));
}

function hideLauncher() {
  try {
    window.Tawk_API?.hideWidget?.();
  } catch {}
}

function showAndMaximize() {
  try {
    window.Tawk_API?.showWidget?.();
    window.Tawk_API?.maximize?.();
    emitStatus("opened");
  } catch {
    emitStatus("failed");
  }
}

export function TawkTo() {
  const pathname = usePathname();
  const isExcludedRoute = Boolean(pathname?.startsWith("/dashboard") || pathname?.startsWith("/login"));
  const propertyId = process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID?.trim() || "6a9eabc827a69434428b8879";
  const widgetId = process.env.NEXT_PUBLIC_TAWK_WIDGET_ID?.trim() || "1k1tsu280";

  // Hide the widget if it was loaded earlier and the visitor moves into an excluded area.
  useEffect(() => {
    if (isExcludedRoute) hideLauncher();
  }, [isExcludedRoute]);

  // If consent is withdrawn after the chat was loaded, hide it.
  useEffect(() => onConsentChange((state) => state !== "granted" && hideLauncher()), []);

  useEffect(() => {
    if (isExcludedRoute || !propertyId) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let loaded = typeof window.Tawk_API?.maximize === "function";

    const handleOpen = () => {
      if (!hasOptionalConsent()) {
        emitStatus("failed");
        return;
      }

      // Already loaded: just open it.
      if (loaded || typeof window.Tawk_API?.maximize === "function") {
        loaded = true;
        showAndMaximize();
        return;
      }

      // Script injected but still loading: onLoad below will open it.
      if (document.getElementById(SCRIPT_ID)) return;

      window.Tawk_API = window.Tawk_API || {};
      // Keep Tawk's own launcher bubble from flashing while the script boots.
      window.Tawk_API.onBeforeLoad = hideLauncher;
      window.Tawk_API.onLoad = () => {
        loaded = true;
        if (timeoutId) clearTimeout(timeoutId);
        showAndMaximize();
      };
      window.Tawk_API.onChatMinimized = hideLauncher;
      window.Tawk_API.onChatEnded = hideLauncher;
      window.Tawk_LoadStart = new Date();

      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.async = true;
      script.src = propertyId.startsWith("http") ? propertyId : `https://embed.tawk.to/${propertyId}/${widgetId}`;
      script.charset = "UTF-8";
      script.setAttribute("crossorigin", "*");
      script.onload = () => {
        // Tawk waits for window "load", which has already fired when we inject late.
        if (window.$_Tawk && !window.$_Tawk.init) {
          try {
            window.dispatchEvent(new Event("load"));
          } catch {}
        }
      };
      script.onerror = () => {
        if (timeoutId) clearTimeout(timeoutId);
        script.remove();
        emitStatus("failed");
      };
      document.head.appendChild(script);

      timeoutId = setTimeout(() => {
        if (!loaded) emitStatus("failed");
      }, LOAD_TIMEOUT_MS);
    };

    window.addEventListener(LIVE_CHAT_OPEN_EVENT, handleOpen);
    return () => {
      window.removeEventListener(LIVE_CHAT_OPEN_EVENT, handleOpen);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isExcludedRoute, propertyId, widgetId]);

  return null;
}

export default TawkTo;
