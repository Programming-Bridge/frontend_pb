import { pageMetadata, SITE_URL, SITE_NAME } from "@/lib/seo";

const description =
  "Careers at Programming Bridge. We're a small team of engineers and designers who care about clean work, honest communication and shipping things people actually use.";

export const metadata = pageMetadata({ title: "Careers", description, path: "/about/careers" });

const rawUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").trim().replace(/\/+$/, "");
const API_BASE = rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;

/** Only the fields the /careers API actually returns that JobPosting can use. */
interface CareerApiItem {
  title?: string;
  slug?: string;
  description?: string;
  location?: string;
  type?: string;
  experience?: string;
  responsibilities?: string[];
  requirements?: string[];
  skills?: string[];
  isOpen?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  "Full-Time": "FULL_TIME",
  "Part-Time": "PART_TIME",
  Contract: "CONTRACTOR",
};

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (heading: string, items?: string[]) =>
  items?.length ? `<p><strong>${heading}</strong></p><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>` : "";

async function getOpenRoles(): Promise<CareerApiItem[]> {
  try {
    const res = await fetch(`${API_BASE}/careers`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json = await res.json();
    const data: CareerApiItem[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
    return data.filter((c) => c.title && c.description && c.isOpen !== false && c.isActive !== false);
  } catch {
    return [];
  }
}

function toJobPosting(c: CareerApiItem) {
  const location = c.location || "";
  // Fully remote roles only; "Remote / Hybrid" implies an office we have no address for.
  const isRemote = /remote/i.test(location) && !/hybrid|on-?site/i.test(location);
  const employmentType = c.type ? EMPLOYMENT_TYPES[c.type] : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: c.title,
    description:
      `<p>${escapeHtml(c.description || "")}</p>` +
      list("Responsibilities", c.responsibilities) +
      list("Requirements", c.requirements),
    ...(c.createdAt ? { datePosted: c.createdAt.slice(0, 10) } : {}),
    ...(employmentType ? { employmentType } : {}),
    ...(isRemote ? { jobLocationType: "TELECOMMUTE" } : {}),
    ...(c.experience ? { experienceRequirements: c.experience } : {}),
    ...(c.skills?.length ? { skills: c.skills.join(", ") } : {}),
    ...(c.slug ? { identifier: { "@type": "PropertyValue", name: SITE_NAME, value: c.slug } } : {}),
    url: `${SITE_URL}/about/careers`,
    directApply: true,
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      sameAs: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
  };
}

export default async function CareersLayout({ children }: { children: React.ReactNode }) {
  const roles = await getOpenRoles();
  const jsonLd = roles.map(toJobPosting);

  return (
    <>
      {jsonLd.length > 0 && (
        <script
          type="application/ld+json"
          // Escape "<" so API text can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      {children}
    </>
  );
}
