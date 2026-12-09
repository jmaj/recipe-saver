import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const USER_AGENT = "RecipeSaver/0.1 (personal recipe book)";
const TIMEOUT_MS = 12_000;
const MAX_BYTES = 3_000_000;
const MAX_REDIRECTS = 5;

export type PageResult =
  | { ok: true; html: string; finalUrl: string }
  | { ok: false; reason: string };

// Finds the first web address in what was pasted or shared. Android's share
// sheet often sends "Page title https://..." rather than a bare link.
export function extractUrl(input: string): string | null {
  const match = input.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return null;
  try {
    const url = new URL(match[0]);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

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
        return { ok: false, reason: `The site answered with an error (${response.status}).` };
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

export function isPrivateAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  const v6 = address.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}
