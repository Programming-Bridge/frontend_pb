import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Apply",
  description:
    "Apply to Programming Bridge. Tell us a little about yourself and attach your CV. Every application is read by a person.",
  path: "/about/careers/apply",
  noindex: true,
});

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
