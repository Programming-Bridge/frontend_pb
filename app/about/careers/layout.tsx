import { pageMetadata } from "@/lib/seo";

const description =
  "Careers at Programming Bridge. Join a focused team of engineers and designers building web apps, mobile apps, and AI tools people actually use.";

export const metadata = pageMetadata({
  title: "Software Engineering Careers",
  description,
  path: "/about/careers",
});

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
