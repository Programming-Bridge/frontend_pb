"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Send, ArrowRight, RefreshCw } from "lucide-react";
import { hasOptionalConsent, setConsent } from "@/lib/consent";
import { openLiveChat, LIVE_CHAT_STATUS_EVENT, type LiveChatStatus } from "./TawkTo";
import { MobileCTA } from "./MobileCTA";
import { OPEN_CHATBOT_EVENT, openGlobalChatBot, takeChatbotPending } from "@/lib/client/widgetEvents";

/**
 * A small rule-based assistant (keyword matching, no AI) plus the site's single
 * floating contact cluster: WhatsApp + chat, bottom-right. Also mounts the
 * mobile "Get an estimate" bar so the two never overlap.
 */

const WHATSAPP_NUMBER = "923155831940";
const CONTACT_EMAIL = "official@programmingbridge.org";

type ActionId = "pricing" | "services" | "human" | "consent_live" | "whatsapp";

interface QuickAction {
  label: string;
  action?: ActionId;
  href?: string;
}

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  quickActions?: QuickAction[];
}

const INITIAL_QUICK_ACTIONS: QuickAction[] = [
  { label: "See our work", href: "/portfolio" },
  { label: "Services", action: "services" },
  { label: "Rough pricing", action: "pricing" },
  { label: "Talk to a person", action: "human" },
  { label: "Start a project", href: "/contact" },
];

const DIRECT_CONTACT_ACTIONS: QuickAction[] = [
  { label: "WhatsApp", action: "whatsapp" },
  { label: "Email us", href: `mailto:${CONTACT_EMAIL}` },
  { label: "Contact form", href: "/contact" },
];

const BOT_KNOWLEDGE_BASE: { keywords: string[]; reply: string; quickActions?: QuickAction[] }[] = [
  {
    keywords: ["price", "cost", "quote", "pricing", "budget", "how much", "rate", "estimat"],
    reply:
      "Typical starting points:\n\n• MVP / first version: $300 – $800 (4–8 business days)\n• Full-stack SaaS platform: $1,000 – $2,500 (2–4 weeks)\n• Larger distributed systems: $3,000+ (scoped per project)\n\nFor an exact figure, send a few lines about the project and we'll reply with questions and a written proposal.",
    quickActions: [
      { label: "Start an inquiry", href: "/contact" },
      { label: "Talk to a person", action: "human" },
    ],
  },
  {
    keywords: ["service", "services", "offer", "capabilities", "tech stack", "what do you do", "build"],
    reply:
      "What we build:\n\n1. Web apps and cloud systems (Next.js, React, Node.js, Go)\n2. Mobile apps (Kotlin with Jetpack Compose, Flutter, React Native)\n3. AI features and automation (LLMs, RAG, LangChain, PyTorch, Qdrant)\n4. Cloud infrastructure and DevOps (AWS, Kubernetes, Docker, CI/CD)\n5. WordPress, headless CMS and e-commerce (WordPress, Shopify, Medusa)",
    quickActions: [
      { label: "All services", href: "/services" },
      { label: "See our work", href: "/portfolio" },
    ],
  },
  {
    keywords: ["career", "job", "hiring", "vacanc", "intern", "position"],
    reply: "Open roles are listed on the careers page, with a short form to apply.",
    quickActions: [{ label: "Careers", href: "/about/careers" }],
  },
  {
    keywords: ["person", "human", "agent", "live chat", "someone"],
    reply: "Sure — you can chat live with the team, or use WhatsApp or email.",
    quickActions: [{ label: "Open live chat", action: "human" }, ...DIRECT_CONTACT_ACTIONS],
  },
  {
    keywords: ["contact", "email", "phone", "call", "reach", "talk", "whatsapp", "meet"],
    reply: `You can reach the team directly:\n\n• Email: ${CONTACT_EMAIL}\n• WhatsApp: +92 315 5831940\n\nWe reply within one business day, usually sooner.`,
    quickActions: [
      { label: "WhatsApp", action: "whatsapp" },
      { label: "Contact form", href: "/contact" },
    ],
  },
  {
    keywords: ["hello", "hi", "hey", "assalam", "salam", "good morning", "good evening"],
    reply:
      "Hello! I can answer a few common questions about services, pricing and how we work. For anything else, a person from the team is one tap away.",
    quickActions: INITIAL_QUICK_ACTIONS.slice(0, 4),
  },
];

const WELCOME_TEXT =
  "Hi, this is Programming Bridge. I'm a simple assistant with quick answers about our services, pricing and process.\n\nFor anything else, you can talk to a person from the team.";

const FALLBACK_REPLY =
  "I can only answer a few common questions. The team can help with anything else — send an inquiry or talk to a person.";

function now() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function welcomeMessage(): Message {
  return { id: `welcome-${Date.now()}`, sender: "bot", text: WELCOME_TEXT, timestamp: "", quickActions: INITIAL_QUICK_ACTIONS };
}

/** wa.me link with a pre-filled message naming the page the visitor is on. */
function whatsappHref() {
  let text = "Hi Programming Bridge, I'd like to talk about a project.";
  if (typeof window !== "undefined") {
    const title = (document.title || "").split("|")[0].trim();
    const path = window.location.pathname;
    text = `Hi Programming Bridge, I'm on your ${title ? `"${title}" page (${path})` : `page ${path}`} and I'd like to talk about a project.`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

// Re-exported for existing callers. The implementation lives in a dependency-free
// module so Navbar/Footer don't pull the ChatBot into their chunk.
export { openGlobalChatBot };

export function ChatBot() {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard") || pathname?.startsWith("/login")) {
    return null;
  }
  return <ChatBotWidget />;
}

function ChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPromptBadge, setShowPromptBadge] = useState(false);
  // The tap that opens the mobile menu can also be what loads this widget, so the
  // "drawer opened" event may already have fired: start from the DOM (client-only component).
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    () => typeof document !== "undefined" && document.getElementById("mobile-menu") !== null
  );
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [welcomeMessage()]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const liveChatPendingRef = useRef(false);
  const wasOpenRef = useRef(false);

  const addBotMessage = useCallback((text: string, quickActions?: QuickAction[]) => {
    setMessages((prev) => [
      ...prev,
      { id: `bot-${Date.now()}-${prev.length}`, sender: "bot", text, timestamp: now(), quickActions },
    ]);
  }, []);

  const openPanel = useCallback(() => {
    setIsOpen(true);
    setShowPromptBadge(false);
  }, []);

  const closePanel = useCallback(() => setIsOpen(false), []);

  // Global open event (Navbar drawer, Footer, etc.) and mobile-drawer visibility.
  useEffect(() => {
    const handleDrawer = (e: Event) => {
      setIsDrawerOpen(Boolean((e as CustomEvent<{ open?: boolean }>).detail?.open));
    };
    const handleOpen = () => {
      takeChatbotPending();
      openPanel();
    };
    window.addEventListener(OPEN_CHATBOT_EVENT, handleOpen);
    window.addEventListener("pb-mobile-drawer", handleDrawer);
    (window as Window & { openChatBot?: () => void }).openChatBot = openPanel;
    // The ChatBot mounts late (DeferredWidgets): honour an "open" request made before that.
    const pendingTimer = window.setTimeout(() => {
      if (takeChatbotPending()) openPanel();
    }, 0);
    return () => {
      window.clearTimeout(pendingTimer);
      window.removeEventListener(OPEN_CHATBOT_EVENT, handleOpen);
      window.removeEventListener("pb-mobile-drawer", handleDrawer);
    };
  }, [openPanel]);

  // Live chat (Tawk.to) result after "Talk to a person".
  useEffect(() => {
    const handleStatus = (e: Event) => {
      if (!liveChatPendingRef.current) return;
      liveChatPendingRef.current = false;
      const status = (e as CustomEvent<{ status: LiveChatStatus }>).detail?.status;
      if (status === "opened") {
        setIsOpen(false);
      } else {
        addBotMessage(
          "Live chat didn't load — it may be blocked by your browser or an extension. You can reach the same team on WhatsApp or by email.",
          DIRECT_CONTACT_ACTIONS
        );
      }
    };
    window.addEventListener(LIVE_CHAT_STATUS_EVENT, handleStatus);
    return () => window.removeEventListener(LIVE_CHAT_STATUS_EVENT, handleStatus);
  }, [addBotMessage]);

  // Prompt bubble: once per session, after 20 s, only on screens ≥ 640px (CSS hides it below).
  useEffect(() => {
    if (isOpen) return;
    const SEEN_KEY = "pb_chat_prompt_seen";
    const timer = setTimeout(() => {
      if (window.matchMedia && !window.matchMedia("(min-width: 640px)").matches) return;
      try {
        if (sessionStorage.getItem(SEEN_KEY)) return;
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setShowPromptBadge(true);
    }, 20000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Keep the newest message in view.
  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOpen, isTyping]);

  // Focus management: into the panel on open, back to the launcher on close.
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const t = setTimeout(() => {
        // Avoid popping the on-screen keyboard on touch devices.
        const finePointer = window.matchMedia?.("(pointer: fine)").matches;
        if (finePointer) inputRef.current?.focus();
        else panelRef.current?.focus();
      }, 50);
      return () => clearTimeout(t);
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
  }, [isOpen]);

  // Escape closes the panel.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const openWhatsApp = () => {
    window.open(whatsappHref(), "_blank", "noopener,noreferrer");
  };

  const requestLiveChat = () => {
    if (!hasOptionalConsent()) {
      addBotMessage(
        "Live chat runs on Tawk.to, a third-party service that uses cookies. To use it, allow optional cookies (this also enables analytics). Or reach the same team on WhatsApp or by email — no cookies needed.",
        [{ label: "Allow optional cookies and open chat", action: "consent_live" }, ...DIRECT_CONTACT_ACTIONS]
      );
      return;
    }
    liveChatPendingRef.current = true;
    addBotMessage("Connecting you to the team…");
    if (!openLiveChat()) {
      liveChatPendingRef.current = false;
      addBotMessage("Live chat isn't available right now. You can reach the team on WhatsApp or by email.", DIRECT_CONTACT_ACTIONS);
    }
  };

  const sendUserMessage = (textToSend?: string) => {
    const query = (textToSend ?? inputText).trim();
    if (!query) return;

    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, sender: "user", text: query, timestamp: now() }]);
    if (textToSend === undefined) setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      const lower = query.toLowerCase();
      const matched = BOT_KNOWLEDGE_BASE.find((item) => item.keywords.some((kw) => lower.includes(kw)));
      setIsTyping(false);
      addBotMessage(matched?.reply ?? FALLBACK_REPLY, matched?.quickActions ?? INITIAL_QUICK_ACTIONS);
    }, 500);
  };

  const handleAction = (action?: ActionId) => {
    switch (action) {
      case "whatsapp":
        openWhatsApp();
        return;
      case "human":
        requestLiveChat();
        return;
      case "consent_live":
        // Explicit click on a button that says it grants optional cookies.
        setConsent("granted");
        requestLiveChat();
        return;
      case "pricing":
        sendUserMessage("What does a project usually cost?");
        return;
      case "services":
        sendUserMessage("What services do you offer?");
        return;
    }
  };

  const resetChat = () => setMessages([welcomeMessage()]);

  const chipClass =
    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer";

  return (
    <>
      <MobileCTA suppressed={isOpen || isDrawerOpen} />

      <div
        className={`pointer-events-none fixed right-4 z-40 flex flex-col items-end bottom-[calc(1rem+env(safe-area-inset-bottom))] ${
          isDrawerOpen ? "hidden" : ""
        }`}
      >
        {/* Prompt bubble (≥ 640px only) */}
        {!isOpen && showPromptBadge && (
          <div className="pointer-events-auto relative mb-3 hidden sm:block">
            <button
              type="button"
              onClick={openPanel}
              className="flex max-w-[260px] flex-col items-start rounded-2xl border border-border bg-card px-4 py-3 pr-8 text-left shadow-lg shadow-black/5 transition-colors hover:border-border-hover cursor-pointer"
            >
              <span className="text-sm font-semibold text-foreground">Questions about a project?</span>
              <span className="mt-0.5 text-sm text-foreground-muted">Get quick answers or talk to the team.</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPromptBadge(false)}
              className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer group"
              aria-label="Dismiss"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-foreground-muted group-hover:text-foreground">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        )}

        {/* Chat panel */}
        {isOpen && (
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-labelledby="pb-chat-title"
            id="pb-chat-panel"
            className="pointer-events-auto mb-3 flex h-[min(540px,calc(100dvh-10rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-black/10 outline-none sm:w-[380px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <div>
                <p id="pb-chat-title" className="font-display text-sm font-semibold text-foreground">
                  Quick answers
                </p>
                <p className="text-xs text-foreground-muted">Automated assistant · a person is one tap away</p>
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Restart conversation"
                  title="Restart conversation"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label="Close chat"
                  title="Close chat"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label="Conversation"
              className="flex-1 space-y-4 overflow-y-auto p-4"
            >
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "rounded-tr-md bg-foreground text-background"
                        : "rounded-tl-md border border-border bg-surface text-foreground"
                    }`}
                  >
                    <span className="sr-only">{msg.sender === "user" ? "You: " : "Assistant: "}</span>
                    <div className="whitespace-pre-line break-words">
                      {msg.text.split("\n\n").map((paragraph, idx) => (
                        <p key={idx} className={idx > 0 ? "mt-2" : ""}>
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {msg.quickActions && msg.quickActions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                        {msg.quickActions.map((qa) =>
                          qa.href ? (
                            qa.href.startsWith("/") ? (
                              <Link
                                key={qa.label}
                                href={qa.href}
                                onClick={closePanel}
                                className={`${chipClass} border-border bg-card text-foreground hover:border-brand hover:text-brand`}
                              >
                                <span>{qa.label}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            ) : (
                              <a
                                key={qa.label}
                                href={qa.href}
                                className={`${chipClass} border-border bg-card text-foreground hover:border-brand hover:text-brand`}
                              >
                                {qa.label}
                              </a>
                            )
                          ) : (
                            <button
                              key={qa.label}
                              type="button"
                              onClick={() => handleAction(qa.action)}
                              className={
                                qa.action === "consent_live"
                                  ? `${chipClass} border-brand bg-brand text-brand-foreground hover:bg-brand-hover`
                                  : `${chipClass} border-border bg-card text-foreground hover:border-brand hover:text-brand`
                              }
                            >
                              {qa.label}
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                  {msg.timestamp && (
                    <span className="mt-1 px-1 text-xs text-foreground-subtle">{msg.timestamp}</span>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1 self-start rounded-2xl border border-border bg-surface px-3 py-2.5" aria-label="Assistant is typing">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground-subtle" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground-subtle [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground-subtle [animation-delay:0.4s]" />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendUserMessage();
              }}
              className="border-t border-border bg-surface p-3"
            >
              <label htmlFor="pb-chat-input" className="sr-only">
                Ask a question
              </label>
              <div className="flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 transition-colors focus-within:border-brand">
                <input
                  id="pb-chat-input"
                  ref={inputRef}
                  type="text"
                  autoComplete="off"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about services, pricing…"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base text-foreground placeholder:text-foreground-subtle focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-1 flex items-center justify-between px-1">
                <span className="text-xs text-foreground-subtle">Answers are automated.</span>
                <button
                  type="button"
                  onClick={requestLiveChat}
                  className="min-h-11 px-2 text-xs font-semibold text-foreground underline-offset-4 transition-colors hover:text-brand hover:underline cursor-pointer"
                >
                  Talk to a person
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Floating contact cluster: WhatsApp + chat, one group */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-lg shadow-black/10">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            onClick={(e) => {
              // Build the pre-filled message at click time so it names the current page.
              e.currentTarget.href = whatsappHref();
            }}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp (opens in a new tab)"
            title="WhatsApp"
            className="flex h-12 w-12 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-hover hover:text-brand"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
          <button
            ref={launcherRef}
            type="button"
            onClick={() => (isOpen ? closePanel() : openPanel())}
            aria-label={isOpen ? "Close chat" : "Open chat: quick answers or talk to the team"}
            aria-expanded={isOpen}
            aria-controls={isOpen ? "pb-chat-panel" : undefined}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-brand-foreground transition-colors hover:bg-brand-hover active:scale-95 cursor-pointer"
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <MessageSquare className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </>
  );
}

export default ChatBot;
