import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Engineering & Design Team",
  description:
    "Meet the engineers and product designers at Programming Bridge — the people directly on your calls, in your chat, and writing your code.",
  path: "/about/team",
});

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
