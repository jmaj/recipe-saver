import "server-only";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const USER_AGENT = "RecipeSaver/0.1 (personal recipe book)";
const TIMEOUT_MS = 12_000;
const MAX_BYTES = 3_000_000;
const MAX_REDIRECTS = 5;

export type PageResult =
  | { ok: true; html: string; finalUrl: string }
  | { ok: false; reason: string };

// Fetches a recipe page on the server. The address comes from the user, so
// each hop is checked to stop it reaching private or internal addresses.
export async function fetchRecipePage(address: string): Promise<PageResult> {
  let current = address;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const url = new URL(current);
      if (!(await isPublicWebAddress(url))) {
        return { ok: false, reason: "That address isn't a public web page." };
      }
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status >= 300 && response.status < 400) {
        const next = response.headers.get("location");
        if (!next) return { ok: false, reason: "The page sent us somewhere we couldn't follow." };
        current = new URL(next, url).toString();
        continue;
      }
      if (!response.ok) {
        return { ok: false, reason: errorReason(response.status) };
      }
      const type = response.headers.get("content-type") ?? "";
      if (type && !type.includes("html")) {
        return { ok: false, reason: "That link isn't a web page." };
      }
      return { ok: true, html: await readLimited(response), finalUrl: url.toString() };
    }
    return { ok: false, reason: "The page redirected too many times." };
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return { ok: false, reason: "The site took too long to answer." };
    }
    return { ok: false, reason: "We couldn't reach that site." };
  }
}

async function readLimited(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    text += decoder.decode(value, { stream: true });
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      break;
    }
  }
  return text + decoder.decode();
}

// What a failed answer means for the person saving. Sites that block apps
// (often only from cloud servers like ours) are common and not our fault.
export function errorReason(status: number): string {
  if (status === 401 || status === 403 || status === 429) return "This site doesn't let apps read its recipes.";
  if (status === 404 || status === 410) return "That page doesn't exist any more.";
  if (status >= 500) return "The site is having trouble right now.";
  return `The site answered with an error (${status}).`;
}

async function isPublicWebAddress(url: URL): Promise<boolean> {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== "80" && url.port !== "443") return false;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return false;
  }
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address);
  return addresses.length > 0 && addresses.every((address) => !isPrivateAddress(address));
}

// Only public addresses may be fetched. IPv6 is allowed only in the global
// unicast range, which shuts out every way of embedding an IPv4 address
// (::ffff:7f00:1, ::7f00:1, 64:ff9b::) as well as private and site-local ranges.
const blockedV4 = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as const) {
  blockedV4.addSubnet(network, prefix, "ipv4");
}
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
// Inside the global range, these carry IPv4 addresses or are for documentation.
const blockedV6 = new BlockList();
for (const [network, prefix] of [["2001::", 32], ["2001:db8::", 32], ["2002::", 16]] as const) {
  blockedV6.addSubnet(network, prefix, "ipv6");
}

export function isPrivateAddress(address: string): boolean {
  switch (isIP(address)) {
    case 4:
      return blockedV4.check(address, "ipv4");
    case 6:
      return !globalV6.check(address, "ipv6") || blockedV6.check(address, "ipv6");
    default:
      return true;
  }
}
