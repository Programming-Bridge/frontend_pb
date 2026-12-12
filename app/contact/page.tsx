import { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { ContactSection } from "../components/ContactSection";
import { Footer } from "../components/Footer";

export const metadata: Metadata = pageMetadata({
  title: "Start a Software Project",
  description:
    "Tell us about your web, mobile, or AI project. An engineer replies within one business day with questions, scope advice, and clear next steps.",
  path: "/contact",
});

const contactJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://www.programmingbridge.org/contact#webpage",
      "url": "https://www.programmingbridge.org/contact",
      "name": "Start a Software Project | Programming Bridge",
      "description":
        "Tell us about your web, mobile, or AI project. An engineer replies within one business day with questions, scope advice, and clear next steps.",
      "isPartOf": { "@id": "https://www.programmingbridge.org/#website" },
      "mainEntity": {
        "@type": "Organization",
        "@id": "https://www.programmingbridge.org/#organization",
        "name": "Programming Bridge",
        "url": "https://www.programmingbridge.org",
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "Technical Sales & Consultation",
          "email": "official@programmingbridge.org",
          "telephone": "+92-315-5831940",
          "availableLanguage": ["English", "Urdu"]
        }
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://www.programmingbridge.org"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Contact",
          "item": "https://www.programmingbridge.org/contact"
        }
      ]
    }
  ]
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactJsonLd),
        }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
      <ContactSection isPage={true} />
      </main>
      <Footer />
    </div>
  );
}
