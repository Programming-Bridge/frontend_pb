"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
  User,
  RefreshCw,
} from "lucide-react";
import type { InquiryPayload } from "@/app/services/inquiryService";
import { testimonials } from "@/app/data/testimonials";
import { SectionWrapper, SectionHeader, TestimonialSlot } from "./common";

/** Project types sent as `projectType` (free string on the API). Matches the services we offer. */
const PROJECT_TYPES = [
  "Web application",
  "Mobile app (iOS & Android)",
  "Native Android",
  "AI & automation",
  "Cloud / APIs / DevOps",
  "WordPress & e-commerce",
  "Product & UI design",
  "Not sure yet",
] as const;

const DEFAULT_PROJECT_TYPE = "Not sure yet";

/** Service page slugs (canonical + aliases from /services/[slug]) mapped to a project type. */
const SERVICE_SLUG_TO_TYPE: Record<string, (typeof PROJECT_TYPES)[number]> = {
  "web-development": "Web application",
  "custom-software": "Web application",
  "custom-software-development": "Web application",
  "software-architecture": "Web application",
  "mobile-app-development": "Mobile app (iOS & Android)",
  "app-mobile-development": "Mobile app (iOS & Android)",
  "mobile-development": "Mobile app (iOS & Android)",
  "app-development": "Mobile app (iOS & Android)",
  "android-development": "Native Android",
  "native-android-development": "Native Android",
  "native-android": "Native Android",
  "android-apps": "Native Android",
  "ai-automation": "AI & automation",
  "ai-engineering": "AI & automation",
  "machine-learning": "AI & automation",
  "ai-ml": "AI & automation",
  "api-cloud": "Cloud / APIs / DevOps",
  "cloud-engineering": "Cloud / APIs / DevOps",
  "cloud-devops": "Cloud / APIs / DevOps",
  "api-cloud-solutions": "Cloud / APIs / DevOps",
  "cloud-solutions": "Cloud / APIs / DevOps",
  "wordpress-cms": "WordPress & e-commerce",
  "wordpress-development": "WordPress & e-commerce",
  "cms-development": "WordPress & e-commerce",
  "ui-ux-design": "Product & UI design",
  "ui-ux": "Product & UI design",
  "product-design": "Product & UI design",
};

const BUDGET_RANGES = [
  "< $1,000",
  "$1,000 - $3,000",
  "$3,000 - $8,000",
  "$8,000+",
  "Flexible / Undecided",
];

const SUCCESS_FALLBACK = "Thanks — we have your message and will reply within one business day.";

const initialFormState: InquiryPayload = {
  name: "",
  email: "",
  phone: "",
  company: "",
  projectType: DEFAULT_PROJECT_TYPE,
  budgetRange: "",
  message: "",
};

/** "dental-clinic-site" -> "dental clinic site" */
function humanizeSlug(value: string) {
  return value.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

function typeForServiceSlug(slug?: string | null) {
  if (!slug) return undefined;
  return SERVICE_SLUG_TO_TYPE[slug.toLowerCase().trim()];
}

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base sm:text-sm text-foreground placeholder:text-foreground-subtle focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none transition-all";

const chipClass =
  "inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors cursor-pointer select-none " +
  "border-border bg-surface text-foreground-muted hover:border-border-hover hover:text-foreground " +
  "peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background " +
  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand";

interface ContactSectionProps {
  isPage?: boolean;
  className?: string;
  /** Optional service slug (e.g. "web-development") to preselect the project type. */
  service?: string;
}

export function ContactSection({ isPage = false, className = "", service }: ContactSectionProps) {
  const [formData, setFormData] = useState<InquiryPayload>(() => ({
    ...initialFormState,
    projectType: typeForServiceSlug(service) ?? DEFAULT_PROJECT_TYPE,
  }));
  const [honeypot, setHoneypot] = useState<string>("");
  const [formLoadedAt] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Prefill from the URL after mount (keeps the section statically renderable):
  // ?service=<slug>, ?project=<slug>, ?subject=<text>, or the /services/<slug> path itself.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const pathMatch = window.location.pathname.match(/^\/services\/([^/]+)/);

    const matchedType =
      typeForServiceSlug(params.get("service")) ?? (service ? undefined : typeForServiceSlug(pathMatch?.[1]));

    const project = params.get("project");
    const subject = params.get("subject");
    let reference = "";
    // Project pages send the real title as `subject`; the slug is only a fallback.
    if (subject) reference = subject.replace(/^\s*case study:\s*/i, "").trim();
    if (!reference && project) reference = humanizeSlug(project);

    if (!matchedType && !reference) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time prefill from the URL after hydration
    setFormData((prev) => ({
      ...prev,
      projectType: matchedType ?? prev.projectType,
      message:
        reference && !prev.message.trim()
          ? `I'm interested in something similar to ${reference}. `
          : prev.message,
    }));
  }, [service]);

  const resetForm = () =>
    setFormData({ ...initialFormState, projectType: typeForServiceSlug(service) ?? DEFAULT_PROJECT_TYPE });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Bot / Spam Protection Check (M-07)
    if (honeypot.trim() !== "") {
      setSuccessMessage(SUCCESS_FALLBACK);
      resetForm();
      return;
    }

    if (Date.now() - formLoadedAt < 600) {
      setSuccessMessage(SUCCESS_FALLBACK);
      return;
    }

    if (!formData.name.trim()) return setErrorMessage("Please enter your name.");
    if (!formData.email.trim() || !formData.email.includes("@"))
      return setErrorMessage("Please provide a valid work email address.");

    // Validate phone number if provided (L-01)
    if (formData.phone && formData.phone.trim().length > 0) {
      const phoneDigits = formData.phone.replace(/\D/g, "");
      if (phoneDigits.length < 7 || /[a-zA-Z]/.test(formData.phone)) {
        return setErrorMessage("Please enter a valid phone number (digits and phone symbols only).");
      }
    }

    if (!formData.message.trim())
      return setErrorMessage("Please describe your project requirements.");

    setLoading(true);
    try {
      // Loaded on submit only, so pages with the form don't ship axios up front.
      const { submitInquiry } = await import("@/app/services/inquiryService");
      const res = await submitInquiry(formData);
      setSuccessMessage(res.message || SUCCESS_FALLBACK);
      resetForm();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to send message. Please email us directly."
      );
    } finally {
      setLoading(false);
    }
  };

  // On /contact the section has an h1, so sub-headings are h2; embedded, they sit under an h2.
  const SubHeading = isPage ? "h2" : "h3";
  const testimonial = testimonials[0];

  return (
    <SectionWrapper
      id="contact"
      variant={isPage ? "background" : "surface"}
      border={isPage ? "none" : "top"}
      py={isPage ? "pt-28 pb-20 sm:pt-36 sm:pb-28" : "py-20 sm:py-28"}
      className={className}
      ariaLabel="Contact and Consultation"
    >
      {/* Header */}
      {isPage ? (
        <div>
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            <span className="h-px w-8 bg-brand" aria-hidden="true" />
            Contact
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.04] text-foreground sm:text-6xl md:text-7xl">
            Tell us about your project.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-foreground-muted sm:text-xl">
            A few lines is enough to start. We&apos;ll read it, ask any questions, and suggest next steps — no sales
            script, no obligation.
          </p>
        </div>
      ) : (
        <SectionHeader
          align="left"
          badge="Contact"
          title="Tell us about your project."
          description="A few lines is enough to start. We'll read it, ask any questions, and suggest next steps — no sales script, no obligation."
        />
      )}

      {/* Form & Info Layout */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Column: trust panel — what happens next, who you'll talk to, direct contact */}
        <div className="lg:col-span-5">
          <SubHeading className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">
            What happens next
          </SubHeading>
          <ol className="mt-5 space-y-6">
            {[
              { title: "We reply within one business day", body: "From a person who builds software, not a sales team." },
              { title: "A short call", body: "We talk through your goals, timeline and budget. We're happy to sign an NDA first." },
              { title: "A written proposal", body: "Clear scope, milestones and a fixed price for each stage." },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="font-display text-sm font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-semibold text-foreground">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 border-t border-border pt-8">
            <SubHeading className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">
              Who you&apos;ll talk to
            </SubHeading>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
              A developer from the team, not a sales rep.
            </p>
          </div>

          {testimonial && <TestimonialSlot testimonial={testimonial} className="mt-10" />}

          <div className="mt-10 space-y-3 border-t border-border pt-8 text-sm">
            <SubHeading className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle">
              Prefer to reach out directly?
            </SubHeading>
            <a
              href="mailto:official@programmingbridge.org"
              className="flex min-h-11 items-center gap-3 text-foreground transition-colors hover:text-brand"
            >
              <Mail className="h-4 w-4 text-foreground-subtle" aria-hidden="true" /> official@programmingbridge.org
            </a>
            <a
              href="https://wa.me/923155831940"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-3 text-foreground transition-colors hover:text-brand"
            >
              <Phone className="h-4 w-4 text-foreground-subtle" aria-hidden="true" /> +92 315 5831940 (WhatsApp)
            </a>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-card-border bg-card p-6 sm:p-8">
            {successMessage ? (
              <div role="status" className="py-12 flex flex-col items-center text-center space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand ">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="font-display text-xl font-bold text-foreground">Message received</p>
                <p className="text-sm text-foreground-muted max-w-md">{successMessage}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessMessage(null);
                    setErrorMessage(null);
                  }}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send another inquiry</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Honeypot Bot Trap (M-07) */}
                <div
                  className="hidden pointer-events-none opacity-0 h-0 w-0 overflow-hidden"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  <label htmlFor="contact-hp-verification">Leave this field blank</label>
                  <input
                    id="contact-hp-verification"
                    type="text"
                    name="_hp_security_check"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-full-name" className="block text-xs font-semibold text-foreground mb-1.5">
                      Full Name <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" aria-hidden="true" />
                      <input
                        id="contact-full-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-work-email" className="block text-xs font-semibold text-foreground mb-1.5">
                      Work Email <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" aria-hidden="true" />
                      <input
                        id="contact-work-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                </div>

                {/* Phone & Company */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-phone-number" className="block text-xs font-semibold text-foreground mb-1.5">
                      Phone / WhatsApp (Optional)
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" aria-hidden="true" />
                      <input
                        id="contact-phone-number"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            phone: e.target.value.replace(/[^\d+()-\s.]/g, ""),
                          })
                        }
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-company-name" className="block text-xs font-semibold text-foreground mb-1.5">
                      Company Name
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" aria-hidden="true" />
                      <input
                        id="contact-company-name"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        placeholder="Your company"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                </div>

                {/* Project type — radio chips */}
                <fieldset>
                  <legend className="block text-xs font-semibold text-foreground mb-2">
                    What do you need?
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((type, i) => (
                      <label key={type} className="relative">
                        <input
                          type="radio"
                          name="projectType"
                          id={`contact-type-${i}`}
                          value={type}
                          checked={formData.projectType === type}
                          onChange={() => setFormData({ ...formData, projectType: type })}
                          className="peer sr-only"
                        />
                        <span className={chipClass}>{type}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Budget — radio chips (optional) */}
                <fieldset>
                  <legend className="block text-xs font-semibold text-foreground mb-2">
                    Estimated budget <span className="font-normal text-foreground-subtle">(optional)</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_RANGES.map((budget, i) => (
                      <label key={budget} className="relative">
                        <input
                          type="radio"
                          name="budgetRange"
                          id={`contact-budget-${i}`}
                          value={budget}
                          checked={formData.budgetRange === budget}
                          onChange={() => setFormData({ ...formData, budgetRange: budget })}
                          className="peer sr-only"
                        />
                        <span className={chipClass}>{budget}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Project Details Message */}
                <div>
                  <label htmlFor="contact-project-details" className="block text-xs font-semibold text-foreground mb-1.5">
                    Project Details & Goals <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-project-details"
                    name="message"
                    required
                    rows={4}
                    placeholder="What are you building, who is it for, and when do you need it?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={`${inputClass} p-3.5 resize-none`}
                  />
                </div>

                {/* Action Buttons */}
                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-foreground py-4 px-6 text-sm font-semibold text-background transition-colors hover:bg-brand hover:text-brand-foreground disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" aria-hidden="true" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <p className="mt-2.5 text-center text-xs text-foreground-subtle">
                    Your details stay private. We never share them.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { ContactSection as InquirySection };
export default ContactSection;
