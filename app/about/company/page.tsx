import { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CompanyContent } from "./CompanyContent";

const description =
  "Programming Bridge is a small team of engineers and designers building web apps, mobile apps and AI tools for founders and businesses. Learn how we work.";

export const metadata: Metadata = pageMetadata({ title: "About Us", description, path: "/about/company" });

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": "https://www.programmingbridge.org/about/company#webpage",
      url: "https://www.programmingbridge.org/about/company",
      name: "About Us | Programming Bridge",
      description,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.programmingbridge.org" },
        { "@type": "ListItem", position: 2, name: "About", item: "https://www.programmingbridge.org/about/company" },
      ],
    },
  ],
};

export default function CompanyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
      <CompanyContent />
    </>
  );
}
