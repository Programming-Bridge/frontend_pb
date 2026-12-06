"use client";

import { ArrowUp } from "lucide-react";
import { openGlobalChatBot } from "@/lib/client/widgetEvents";

/** The only interactive bits of the (server-rendered) Footer. */
export function FooterChatButton() {
  return (
    <button
      type="button"
      onClick={openGlobalChatBot}
      className="cursor-pointer text-ink-foreground/80 transition-colors hover:text-ink-accent"
    >
      Chat with us
    </button>
  );
}

export function BackToTopButton() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-ink-foreground"
    >
      Back to top <ArrowUp className="h-3.5 w-3.5" />
    </button>
  );
}
