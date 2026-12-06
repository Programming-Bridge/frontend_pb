import type { TeamMember } from "@/app/services/teamService";

/** True when a profile URL has a real path, i.e. it is not just "https://linkedin.com/". */
function isRealProfile(url?: string): url is string {
  try {
    const u = new URL((url || "").trim());
    return /^https?:$/.test(u.protocol) && u.pathname.replace(/\/+/g, "") !== "";
  } catch {
    return false;
  }
}

/** Our domain is programmingbridge.org; mail to programmingbridge.com never reaches the team. */
function isRealEmail(email?: string): email is string {
  const value = (email || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && !/@programmingbridge\.com$/i.test(value);
}

/**
 * Active members with unusable links removed. Some dashboard records still hold
 * placeholders (bare linkedin.com / github.com homepages, a .com address we don't
 * own), and a link that leads nowhere is worse than none. Once real values are
 * saved in the dashboard they show up on their own.
 */
export function normalizeTeam(list: TeamMember[]): TeamMember[] {
  return list
    .filter((m) => m && m.name && m.isActive !== false)
    .map((m) => ({
      ...m,
      socialLinks: {
        linkedin: isRealProfile(m.socialLinks?.linkedin) ? m.socialLinks.linkedin.trim() : undefined,
        github: isRealProfile(m.socialLinks?.github) ? m.socialLinks.github.trim() : undefined,
        email: isRealEmail(m.socialLinks?.email) ? m.socialLinks.email.trim() : undefined,
      },
    }));
}
