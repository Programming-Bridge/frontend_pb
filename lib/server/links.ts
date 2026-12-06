import { lookup } from "node:dns/promises";
import { BlockList, isIPv6 } from "node:net";

/**
 * Server-side reachability check for outbound project links. Links that are
 * clearly dead (no DNS, no answer, 404/410, 5xx) are hidden on the page. The
 * link stays in the database and reappears once it responds again.
 *
 * URLs come from the admin-managed database, so private and loopback addresses
 * are refused, on the first request and on every redirect: the server must never
 * be used to reach internal hosts.
 */
const TIMEOUT_MS = 3000;
const MAX_REDIRECTS = 3;
const REVALIDATE_SECONDS = 86400;

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3],
] as const) {
  blocked.addSubnet(net, prefix, "ipv4");
}

function isPublicAddress(address: string): boolean {
  // Only global unicast IPv6 (2000::/3); this also excludes IPv4-mapped addresses.
  if (isIPv6(address)) return /^[23]/.test(address);
  return !blocked.check(address, "ipv4");
}

async function isPublicUrl(url: string): Promise<boolean> {
  const { protocol, hostname, port } = new URL(url);
  if ((protocol !== "https:" && protocol !== "http:") || port) return false;
  const addresses = await lookup(hostname.replace(/^\[|\]$/g, ""), { all: true });
  return addresses.length > 0 && addresses.every((a) => isPublicAddress(a.address));
}

/** Final status after following redirects by hand, so every hop gets the public-address check. */
async function request(url: string, method: "HEAD" | "GET", signal: AbortSignal) {
  let target = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!(await isPublicUrl(target))) return 0;
    const res = await fetch(target, { method, redirect: "manual", signal, next: { revalidate: REVALIDATE_SECONDS } });
    const location = res.headers.get("location");
    if (res.status < 300 || res.status >= 400 || !location) return res.status;
    target = new URL(location, target).href;
  }
  return 0;
}

/** 401/403/429 count as alive: the site is up but refuses bots. */
const isAlive = (status: number) => status >= 200 && status < 500 && status !== 404 && status !== 410;

async function isReachable(url: string): Promise<boolean> {
  // One deadline for both attempts, so a link costs at most TIMEOUT_MS.
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    if (isAlive(await request(url, "HEAD", signal))) return true;
  } catch {
    if (signal.aborted) return false;
  }
  // Some servers reject HEAD but serve the page normally.
  return isAlive(await request(url, "GET", signal));
}

/** Returns each URL unchanged if it responds, otherwise null. Checks run in parallel. */
export async function reachableUrls(urls: (string | null)[]): Promise<(string | null)[]> {
  const results = await Promise.allSettled(urls.map((url) => (url ? isReachable(url) : false)));
  return urls.map((url, i) => {
    const r = results[i];
    return r.status === "fulfilled" && r.value ? url : null;
  });
}
