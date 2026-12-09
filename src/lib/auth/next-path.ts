// Only our own pages, so a link can't send you to another site after signing
// in. Resolving it the way a browser would catches tricks like "/\t/evil.com".
export function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  const url = new URL(value, "http://self.invalid");
  return url.origin === "http://self.invalid" ? url.pathname + url.search : "/";
}
