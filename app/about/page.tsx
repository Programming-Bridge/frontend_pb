import { Metadata } from "next";
import { CompanyContent } from "./company/CompanyContent";

export const metadata: Metadata = {
  title: "About Us | Programming Bridge",
  description:
    "Programming Bridge is a small team of engineers and designers building web apps, mobile apps and AI tools for founders and businesses.",
  alternates: { canonical: "/about/company" },
};

export default function AboutPage() {
  return <CompanyContent />;
}
