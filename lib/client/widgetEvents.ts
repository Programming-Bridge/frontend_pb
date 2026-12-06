/**
 * Tiny, dependency-free bridge between always-loaded UI (Navbar, Footer, privacy
 * page) and widgets that are mounted late by app/components/DeferredWidgets.tsx.
 *
 * Requests made before a widget has mounted are remembered as "pending" flags on
 * `window`; DeferredWidgets also listens for the events and mounts the widgets
 * immediately, and each widget consumes its pending flag when it mounts.
 */

export const OPEN_CHATBOT_EVENT = "open-pb-chatbot";
export const OPEN_CONSENT_EVENT = "pb-open-consent";

type PendingFlags = { __pbChatbotPending?: boolean; __pbConsentPending?: boolean };

function flags(): PendingFlags {
  return window as unknown as PendingFlags;
}

/** Open the site ChatBot panel (works before the ChatBot has been loaded). */
export function openGlobalChatBot() {
  if (typeof window === "undefined") return;
  flags().__pbChatbotPending = true;
  window.dispatchEvent(new CustomEvent(OPEN_CHATBOT_EVENT));
}

/** Re-open the cookie choice (works before the ConsentBanner has been loaded). */
export function openConsentSettings() {
  if (typeof window === "undefined") return;
  flags().__pbConsentPending = true;
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Returns true (once) if the ChatBot was asked to open before it mounted, or since. */
export function takeChatbotPending(): boolean {
  if (typeof window === "undefined") return false;
  const pending = !!flags().__pbChatbotPending;
  flags().__pbChatbotPending = false;
  return pending;
}

/** Returns true (once) if consent settings were requested before the banner mounted, or since. */
export function takeConsentPending(): boolean {
  if (typeof window === "undefined") return false;
  const pending = !!flags().__pbConsentPending;
  flags().__pbConsentPending = false;
  return pending;
}
