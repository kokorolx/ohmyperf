export interface ParsedCookie {
  readonly name: string;
  readonly value: string;
}

const HEADER_COOKIE_RE = /(?:-H|--header)\s+\$?(['"])\s*cookie\s*:\s*(.*?)\1/is;
const COOKIE_FLAG_RE = /(?:-b|--cookie)\s+\$?(['"])(.*?)\1/is;

// bash renders a literal `'` inside a single-quoted arg as `'\''` (close quote,
// escaped quote, reopen quote). Swap it for a marker before matching so the
// non-greedy quote-terminated regexes above don't cut the value short, then
// swap the marker back to `'` in the extracted name/value. NUL can't appear in
// a real cookie-octet (RFC 6265), so it can't collide with real cookie data.
const ESCAPED_SQUOTE = "'\\''";
const ESCAPED_SQUOTE_MARKER = "\u0000";

function unmarkQuotes(value: string): string {
  return value.split(ESCAPED_SQUOTE_MARKER).join("'");
}

/**
 * Extracts cookies from a raw curl command, e.g. one pasted from Chrome DevTools
 * "Copy as cURL". Looks for a `-H 'Cookie: ...'` header or a `-b '...'` flag.
 * Does not attempt full shell-quote parsing (e.g. escaped double quotes in a
 * double-quoted header) — good enough for the common browser-exported curl formats.
 */
export function parseCookiesFromCurl(curl: string): ParsedCookie[] {
  const normalized = curl.split(ESCAPED_SQUOTE).join(ESCAPED_SQUOTE_MARKER);
  const raw = normalized.match(HEADER_COOKIE_RE)?.[2] ?? normalized.match(COOKIE_FLAG_RE)?.[2];
  if (!raw) return [];
  return raw
    .split(";")
    .map((pair) => pair.trim())
    .filter(Boolean)
    .map((pair) => {
      const eq = pair.indexOf("=");
      const name = eq === -1 ? pair : pair.slice(0, eq);
      const value = eq === -1 ? "" : pair.slice(eq + 1);
      return { name: unmarkQuotes(name.trim()), value: unmarkQuotes(value.trim()) };
    });
}
