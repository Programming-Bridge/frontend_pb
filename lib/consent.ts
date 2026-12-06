/**
 * Shared cookie/analytics consent state.
 *
 * - "granted": optional third parties (GA4, Tawk.to) may load.
 * - "denied": only strictly necessary features run.
 * - null: the visitor hasn't chosen yet (treat as denied; show the banner).
 *
 * The consent banner writes the choice; analytics/chat loaders read it and
 * subscribe to changes via `onConsentChange`.
 */
export type ConsentState = "granted" | "denied" | null;

const STORAGE_KEY = "pb_consent_v1";
const EVENT = "pb-consent-change";

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function hasOptionalConsent(): boolean {
  return getConsent() === "granted";
}

export function setConsent(state: Exclude<ConsentState, null>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, state);
  } catch {}
  window.dispatchEvent(new CustomEvent<ConsentState>(EVENT, { detail: state }));
}

/** Subscribe to consent changes. Returns an unsubscribe function. */
export function onConsentChange(cb: (state: ConsentState) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => cb((e as CustomEvent<ConsentState>).detail ?? getConsent());
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
