import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { StoreProvider } from "../StoreProvider";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Sign in",
    description: "Sign in to the Programming Bridge admin console.",
    path: "/login",
  }),
  robots: { index: false, follow: false },
};

// Redux lives in the admin routes only (see app/dashboard/layout.tsx).
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
