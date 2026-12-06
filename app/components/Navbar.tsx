"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import logoImg from "@/public/logo.png";
import { DEFAULT_NAV_ITEMS, type NavItem } from "@/app/data/navItems";
import { fetchPublicList } from "@/lib/client/publicApi";
import { ThemeToggle } from "./ThemeToggle";
import { openGlobalChatBot } from "@/lib/client/widgetEvents";
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Layers,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Home,
  FolderGit2,
  Mail,
  Info,
  Briefcase,
  Sparkles,
  MessageSquare,
} from "lucide-react";

/**
 * Same storage keys as app/services/authService.ts. Read directly so public pages
 * don't load the axios-based auth service (or Redux) just to show the admin links.
 */
const TOKEN_KEY = "pb_token";
const USER_KEY = "pb_user";

interface StoredUser {
  role?: string;
}

function readStoredAuth(): { token: string; user: StoredUser } | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    const user = JSON.parse(raw) as StoredUser | null;
    return user ? { token, user } : null;
  } catch {
    return null;
  }
}

/** API nav items, fetched once per page load (shared across client navigations). */
let navItemsCache: NavItem[] | null = null;
let navItemsRequest: Promise<NavItem[]> | null = null;

function loadNavItems(): Promise<NavItem[]> {
  if (navItemsCache) return Promise.resolve(navItemsCache);
  navItemsRequest ??= fetchPublicList<NavItem>("/navbar").then((items) => {
    navItemsCache = items;
    return items;
  });
  return navItemsRequest;
}

/** Runs `cb` once the page is idle after load, so the nav refresh never competes with first paint. */
function whenIdle(cb: () => void): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  let idleId: number | null = null;
  const timer = window.setTimeout(() => {
    if (w.requestIdleCallback) idleId = w.requestIdleCallback(cb, { timeout: 3000 });
    else cb();
  }, 2500);
  return () => {
    window.clearTimeout(timer);
    if (idleId !== null) w.cancelIdleCallback?.(idleId);
  };
}

export function Navbar() {
  const router = useRouter();
  const [apiNavItems, setApiNavItems] = useState<NavItem[]>(() => navItemsCache ?? []);
  // Static items render on the server and until the API answers, so SSR HTML always has real links.
  const navItems = apiNavItems.length > 0 ? apiNavItems : DEFAULT_NAV_ITEMS;
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const isAuthenticated = currentUser !== null;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [pastHero, setPastHero] = useState(false);
  const [hideOnScroll, setHideOnScroll] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerWasOpenRef = useRef(false);

  const formatRole = (role?: string) => {
    if (!role) return "Admin";
    const r = role.toLowerCase();
    if (r === "superadmin" || r === "super_admin") return "Super Admin";
    if (r === "admin") return "Admin";
    if (r === "editor") return "Editor";
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const getNavItemIcon = (label: string, href: string) => {
    const normLabel = (label || "").toLowerCase();
    const normHref = (href || "").toLowerCase();

    if (normLabel.includes("home") || normHref === "/") return Home;
    if (
      normLabel.includes("portfolio") ||
      normLabel.includes("port") ||
      normLabel.includes("project") ||
      normHref.includes("project") ||
      normHref.includes("portfolio")
    )
      return FolderGit2;
    if (normLabel.includes("service") || normHref.includes("service")) return Layers;
    if (
      normLabel.includes("about") ||
      normLabel.includes("company") ||
      normLabel.includes("team") ||
      normHref.includes("about")
    )
      return Info;
    if (
      normLabel.includes("contact") ||
      normLabel.includes("touch") ||
      normHref.includes("contact")
    )
      return Mail;
    if (
      normLabel.includes("career") ||
      normLabel.includes("job") ||
      normHref.includes("career")
    )
      return Briefcase;

    return Sparkles;
  };

  const handleDropdownEnter = (id: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveDropdown(id);
  };

  const handleDropdownLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  // Sync auth state on mount
  useEffect(() => {
    // localStorage is client-only, so the admin links appear after hydration.
    const frame = window.requestAnimationFrame(() => setCurrentUser(readStoredAuth()?.user ?? null));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleLogout = async () => {
    setCurrentUser(null);
    setMobileMenuOpen(false);
    // Loaded on click only: keeps the axios-based auth service off public pages.
    const { logout } = await import("@/app/services/authService");
    logout();
    router.push("/login");
  };

  // Refresh the nav from the API after the page is idle (static items are used until then).
  useEffect(() => {
    let isMounted = true;
    const cancelIdle = whenIdle(() => {
      loadNavItems().then((items) => {
        if (isMounted && items.length > 0) setApiNavItems(items);
      });
    });

    return () => {
      isMounted = false;
      cancelIdle();
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  // "Start a project" fills with brand green once the hero has scrolled away (~60vh).
  // The bar also slides away while scrolling down and returns on any upward scroll.
  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setPastHero(y > window.innerHeight * 0.6);
      if (Math.abs(y - lastY) > 6) {
        // Never slide away while a keyboard user is inside the bar.
        const hasFocus = !!document.activeElement?.closest("header")?.matches(":has(:focus-visible)");
        setHideOnScroll(y > lastY && y > 160 && !hasFocus);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Desktop dropdowns: Escape closes and returns focus to the trigger.
  useEffect(() => {
    if (!activeDropdown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = document.getElementById(`nav-trigger-${activeDropdown}`);
      setActiveDropdown(null);
      trigger?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDropdown]);

  // Mobile drawer as a modal dialog: scroll lock, focus trap, Escape, focus return.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("pb-mobile-drawer", { detail: { open: mobileMenuOpen } }));

    if (!mobileMenuOpen) {
      if (drawerWasOpenRef.current) {
        drawerWasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }
    drawerWasOpenRef.current = true;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((el) => el.offsetParent !== null);

    const focusTimer = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLElement>("[data-drawer-close]")?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active ? drawerRef.current?.contains(active) : false;
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const getItemHref = (item: NavItem) => {
    return item.path || item.href || item.url || item.link || "#";
  };

  const getItemLabel = (item: NavItem) => {
    return item.label || item.name || item.title || "Link";
  };

  return (
    <>
      <header
        onFocusCapture={() => setHideOnScroll(false)}
        className={`fixed top-0 inset-x-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md transition-[transform,background-color] duration-300 ease-out ${
          hideOnScroll && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand / Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-bold tracking-tight text-foreground transition-colors hover:text-brand"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs ring-1 ring-border/50 transition-all group-hover:shadow-md group-hover:ring-brand/40">
              <Image
                src={logoImg}
                alt=""
                width={40}
                height={40}
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                priority
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-sm font-extrabold leading-none text-foreground transition-colors group-hover:text-brand">
                Programming
              </span>
              <span className="text-xs font-bold leading-none text-brand mt-0.5">
                Bridge
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {navItems.map((item, idx) => {
                const label = getItemLabel(item);
                const href = getItemHref(item);
                const hasDropdown = item.hasDropDown && item.dropDown && item.dropDown.length > 0;
                const itemId = item._id || item.id || `nav-${idx}`;

                if (hasDropdown) {
                  const isOpen = activeDropdown === String(itemId);
                  return (
                    <div
                      key={itemId}
                      className="relative"
                      onMouseEnter={() => handleDropdownEnter(String(itemId))}
                      onMouseLeave={handleDropdownLeave}
                    >
                      <button
                        type="button"
                        id={`nav-trigger-${itemId}`}
                        onClick={() => setActiveDropdown(isOpen ? null : String(itemId))}
                        className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer"
                        aria-expanded={isOpen}
                        aria-controls={`nav-menu-${itemId}`}
                      >
                        <span>{label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180 text-brand" : ""
                            }`}
                        />
                      </button>

                      {/* Dropdown Menu with contiguous hover buffer */}
                      {isOpen && (
                        <div id={`nav-menu-${itemId}`} className="absolute left-0 top-full pt-2 w-56 z-50">
                          <div className="rounded-xl border border-border bg-card p-1.5 shadow-xl">
                            {item.dropDown?.map((subItem, sIdx) => (
                              <Link
                                key={sIdx}
                                href={subItem.path || subItem.href || "#"}
                                onClick={() => setActiveDropdown(null)}
                                className="block rounded-lg px-3 py-2 text-xs font-medium text-foreground-muted transition-colors hover:bg-surface-hover hover:text-brand"
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={itemId}
                    href={href}
                    className="rounded-lg px-3.5 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                  >
                    {label}
                  </Link>
                );
              })}

            {/* If authenticated, show dynamic Dashboard link */}
            {isAuthenticated && (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-lg bg-brand/10 border border-brand/20 px-3 py-1.5 text-xs font-bold text-brand hover:bg-brand hover:text-brand-foreground transition-all shadow-xs ml-1"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard</span>
                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </Link>
            )}
          </nav>

          {/* Right Side Actions: ThemeToggle + CTA / Admin Status */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            {/* Authenticated Admin Controls vs Guest CTA */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-hover transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-brand" />
                  <span className="max-w-[100px] truncate">{formatRole(currentUser?.role)}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                  aria-label="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/contact"
                className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 sm:inline-flex ${
                  pastHero
                    ? "bg-brand text-brand-foreground hover:bg-brand-hover"
                    : "bg-foreground text-background hover:bg-brand hover:text-brand-foreground"
                }`}
              >
                <span>Start a project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-brand/40 hover:bg-surface-hover md:hidden cursor-pointer"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuOpen ? "mobile-menu" : undefined}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Portal-Mounted Mobile Off-Canvas Sidebar Drawer */}
        {mobileMenuOpen && createPortal(
          <div className="fixed inset-0 z-[9999] md:hidden">
            {/* Fullscreen Dimming Overlay */}
            <div
              className="drawer-overlay fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Solid Opaque Slide-In Sidebar Panel */}
            <div
              ref={drawerRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="drawer-panel fixed inset-y-0 right-0 z-[10000] flex h-[100dvh] w-[86vw] max-w-[340px] flex-col border-l border-border shadow-2xl overflow-hidden bg-background text-foreground"
            >
              {/* Sidebar Top Header */}
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4.5 bg-background">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="group flex items-center gap-2.5 font-bold tracking-tight text-foreground"
                >
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs ring-1 ring-border/50">
                    <Image
                      src={logoImg}
                      alt=""
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="text-xs font-extrabold leading-none text-foreground">
                      Programming
                    </span>
                    <span className="text-[10px] font-bold leading-none text-brand mt-0.5">
                      Bridge
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  data-drawer-close
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-hover hover:border-brand/40 transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Nav List Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-2 bg-background">
                {/* If Authenticated: Display Admin Dashboard Button at Top of Mobile Menu */}
                {isAuthenticated && (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm font-bold text-brand shadow-sm hover:bg-brand hover:text-brand-foreground transition-all mb-3"
                  >
                    <span className="flex items-center gap-2.5">
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </span>
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  </Link>
                )}

                <nav aria-label="Main" className="flex flex-col gap-2">
                  {navItems.map((item, idx) => {
                    const label = getItemLabel(item);
                    const href = getItemHref(item);
                    const hasDropdown = item.hasDropDown && item.dropDown && item.dropDown.length > 0;
                    const itemId = item._id || item.id || `mobile-nav-${idx}`;
                    const isExpanded = mobileExpanded === String(itemId);
                    const ItemIcon = getNavItemIcon(label, href);

                    return (
                      <div key={itemId} className="flex flex-col">
                        {hasDropdown ? (
                          <div className="rounded-2xl border border-border bg-surface overflow-hidden">
                            <button
                              onClick={() => setMobileExpanded(isExpanded ? null : String(itemId))}
                              className={`flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold transition-colors cursor-pointer ${isExpanded
                                  ? "bg-brand/10 text-brand"
                                  : "text-foreground hover:bg-surface-hover hover:text-brand"
                                }`}
                              aria-expanded={isExpanded}
                            >
                              <span className="flex items-center gap-2.5">
                                <ItemIcon className="h-4 w-4 text-brand shrink-0" />
                                <span>{label}</span>
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? "rotate-180 text-brand" : "text-foreground-muted"
                                  }`}
                              />
                            </button>

                            {/* Subnavbar Accordion Inside Sidebar */}
                            {isExpanded && (
                              <div className="drawer-accordion border-t border-border bg-card px-2.5 py-2.5 flex flex-col gap-1">
                                {/* Main Category Link */}
                                <Link
                                  href={href}
                                  onClick={() => {
                                    setMobileMenuOpen(false);
                                    setMobileExpanded(null);
                                  }}
                                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold text-brand bg-brand/10 hover:bg-brand/15 transition-colors"
                                >
                                  <span>Overview ({label})</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>

                                {item.dropDown?.map((subItem, sIdx) => (
                                  <Link
                                    key={sIdx}
                                    href={subItem.path || subItem.href || "#"}
                                    onClick={() => {
                                      setMobileMenuOpen(false);
                                      setMobileExpanded(null);
                                    }}
                                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-foreground-muted hover:text-brand hover:bg-surface transition-colors"
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full bg-brand/40" />
                                    <span>{subItem.label}</span>
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <Link
                            href={href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3.5 text-sm font-bold text-foreground hover:bg-surface-hover hover:text-brand hover:border-brand/40 transition-colors"
                          >
                            <span className="flex items-center gap-2.5">
                              <ItemIcon className="h-4 w-4 text-brand shrink-0" />
                              <span>{label}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 text-foreground-muted" />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </nav>

                {/* Mobile Menu Direct Actions */}
                <div className="pt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openGlobalChatBot();
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground hover:border-brand/40 hover:text-brand active:scale-[0.98] transition-all text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <MessageSquare className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                      <span>Questions? Chat with us</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
                  </button>

                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3.5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover active:scale-[0.98] transition-all text-center cursor-pointer"
                  >
                    <span>Start a project</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Sidebar Bottom Sticky Footer */}
              <div className="border-t border-border p-4 space-y-3 bg-surface shrink-0">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-foreground-muted">Theme</span>
                  <ThemeToggle />
                </div>

                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    <span>Log Out ({formatRole(currentUser?.role)})</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )}
      </header>
      <div className="h-16 w-full shrink-0" aria-hidden="true" />
    </>
  );
}

export default Navbar;

