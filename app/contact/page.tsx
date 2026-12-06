import { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "../components/Navbar";
import { ContactSection } from "../components/ContactSection";
import { Footer } from "../components/Footer";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Tell us about your project. We reply within one business day with questions and next steps — no obligation.",
  path: "/contact",
});

const contactJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://www.programmingbridge.org/contact#webpage",
      "url": "https://www.programmingbridge.org/contact",
      "name": "Contact | Programming Bridge",
      "description":
        "Tell us about your project. We reply within one business day with questions and next steps — no obligation.",
      "mainEntity": {
        "@type": "Organization",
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
