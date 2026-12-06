import { pageMetadata } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { PageHero } from "../components/common";
import { CookieSettingsButton } from "./CookieSettingsButton";

// DRAFT: written from what the code does as of 2026-12-06. Programming Bridge
// must review it (and fill in the marked gaps) before it is treated as final.
export const metadata = pageMetadata({
  // Remove once the owner has completed and approved the draft (and re-add /privacy to app/sitemap.ts).
  noindex: true,
  title: "Privacy",
  description:
    "What information the Programming Bridge website collects, why, who handles it and how to contact us about it.",
  path: "/privacy",
});

const EMAIL = "official@programmingbridge.org";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-border py-10 first:border-t-0 first:pt-0">
      <h2 id={id} className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-base leading-relaxed text-foreground-muted [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

function OwnerNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-foreground">
      <strong>To be completed by Programming Bridge:</strong> {children}
    </p>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <PageHero
          eyebrow="Privacy"
          title="How this website handles your information."
          description="A plain description of what the site collects, why, and who handles it."
        />

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <div
              role="note"
              className="mb-12 rounded-2xl border-2 border-brand bg-brand-tint p-5 text-base text-foreground"
            >
              <p className="font-semibold">Draft — to be reviewed by Programming Bridge before publishing.</p>
              <p className="mt-1 text-sm text-foreground-muted">
                This text describes how the website currently works. It has not yet been reviewed or approved.
              </p>
            </div>

            <Section id="who" title="Who we are">
              <p>
                This website is run by Programming Bridge, a software studio. For any question about your information,
                or to ask us to show, correct or delete it, email{" "}
                <a href={`mailto:${EMAIL}`} className="font-medium text-brand underline underline-offset-2">
                  {EMAIL}
                </a>
                .
              </p>
            </Section>

            <Section id="inquiries" title="When you send a project inquiry">
              <p>
                The contact form asks for your <strong>name</strong>, <strong>email</strong>, optionally your{" "}
                <strong>phone / WhatsApp number</strong> and <strong>company</strong>, the <strong>type of project</strong>,
                a <strong>budget range</strong> and your <strong>message</strong>.
              </p>
              <p>
                These details are saved in our database and emailed to our team so we can reply. Our team can see them
                in the site&apos;s admin dashboard.
              </p>
            </Section>

            <Section id="applications" title="When you apply for a job">
              <p>
                The application form asks for your <strong>full name</strong>, <strong>email</strong>,{" "}
                <strong>phone</strong>, the <strong>role</strong>, your <strong>years of experience</strong>, links to
                your <strong>portfolio, GitHub or LinkedIn</strong>, a <strong>cover letter</strong>, and your{" "}
                <strong>CV</strong> (as an uploaded file or a link).
              </p>
              <p>
                Uploaded CV files are stored with our file-hosting provider, Cloudinary. The application is saved in
                our database and emailed to our team with a link to the CV.
              </p>
            </Section>

            <Section id="visits" title="Visit logs">
              <p>Each time a page is opened, the site sends a short record of the visit to our server. It includes:</p>
              <ul>
                <li>the page address and the page you came from (the referrer);</li>
                <li>your screen size and browser language;</li>
                <li>
                  a random visitor ID that is created on your first visit and kept in your browser&apos;s local storage
                  (<code>pb_visitor_uid</code>).
                </li>
              </ul>
              <p>
                Our server also records your <strong>IP address</strong> and your browser&apos;s user-agent string
                (from which it works out your browser, operating system and device type). It looks up an{" "}
                <strong>approximate location</strong> (country, region, city, time zone and internet provider) for the
                IP address using the ip-api.com service. For each visitor we keep the most recent 50 page visits.
              </p>
              <p>We use these logs to see how many people visit, which pages they read and where they come from.</p>
            </Section>

            <Section id="analytics" title="Analytics">
              <p>
                <strong>Google Analytics</strong> only loads if you choose &ldquo;Accept&rdquo; in the cookie notice.
                If you do, Google receives information about your visit and sets its own cookies. If you choose
                &ldquo;Only necessary&rdquo;, it is not loaded.
              </p>
              <p>
                <strong>Vercel Web Analytics</strong> counts page views in aggregate. It does not set cookies.
              </p>
              <CookieSettingsButton />
            </Section>

            <Section id="chat" title="Chat">
              <p>
                The chat assistant in the corner of the page answers with pre-written replies inside your browser.
                It remembers, for the current browser session only, that it has already shown you its greeting.
              </p>
              <p>
                If you switch to <strong>live chat</strong>, the chat is provided by <strong>Tawk.to</strong>. Its
                widget is loaded from Tawk.to, and anything you type in the live chat is handled by Tawk.to and
                visible to our team.
              </p>
            </Section>

            <Section id="storage" title="What is stored in your browser">
              <ul>
                <li>
                  <strong>Theme</strong> (light, dark or system) — <code>theme</code>, <code>pb_theme_auto_v1</code>.
                </li>
                <li>
                  <strong>Your cookie choice</strong> — <code>pb_consent_v1</code>.
                </li>
                <li>
                  <strong>Visitor ID</strong> for visit logs — <code>pb_visitor_uid</code>.
                </li>
                <li>
                  <strong>Chat greeting shown</strong> (this session only) — <code>pb_chat_prompt_seen</code>.
                </li>
                <li>Cookies set by Google Analytics (only after &ldquo;Accept&rdquo;) and by Tawk.to (live chat).</li>
              </ul>
              <p>You can clear all of these at any time from your browser settings.</p>
            </Section>

            <Section id="providers" title="Services that handle this information">
              <ul>
                <li>Zoho Mail — sends inquiry and application emails to our team.</li>
                <li>Cloudinary — stores uploaded CV files.</li>
                <li>ip-api.com — approximate location lookup for visit logs.</li>
                <li>Google Analytics — only after you accept.</li>
                <li>Vercel Web Analytics — cookieless page-view counts.</li>
                <li>Tawk.to — live chat.</li>
              </ul>
              <OwnerNote>name the hosting providers for the website, the server and the database.</OwnerNote>
            </Section>

            <Section id="retention" title="How long we keep it">
              <OwnerNote>
                state how long inquiries, job applications, CV files and visit logs are kept. The website itself does
                not delete them automatically.
              </OwnerNote>
            </Section>

            <Section id="contact" title="Questions and requests">
              <p>
                To ask what we hold about you, or to have it corrected or deleted, email{" "}
                <a href={`mailto:${EMAIL}`} className="font-medium text-brand underline underline-offset-2">
                  {EMAIL}
                </a>
                .
              </p>
              <p className="text-sm">Draft prepared December 2026.</p>
            </Section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
