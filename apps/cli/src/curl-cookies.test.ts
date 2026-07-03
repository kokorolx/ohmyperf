import { describe, expect, it } from "vitest";
import { parseCookiesFromCurl } from "./curl-cookies.js";

describe("parseCookiesFromCurl", () => {
  it("extracts cookies from a -H 'Cookie: ...' header (Chrome bash export)", () => {
    const curl = `curl 'https://tradeit.gg/' -H 'cookie: session=abc123; theme=dark' -H 'user-agent: Mozilla/5.0'`;
    expect(parseCookiesFromCurl(curl)).toEqual([
      { name: "session", value: "abc123" },
      { name: "theme", value: "dark" },
    ]);
  });

  it("extracts cookies from a -b/--cookie flag", () => {
    const curl = `curl 'https://tradeit.gg/' -b 'session=abc123; theme=dark'`;
    expect(parseCookiesFromCurl(curl)).toEqual([
      { name: "session", value: "abc123" },
      { name: "theme", value: "dark" },
    ]);
  });

  it("extracts cookies from an $'...' ANSI-C quoted header (Chrome zsh export)", () => {
    const curl = `curl 'https://tradeit.gg/' -H $'cookie: session=abc123'`;
    expect(parseCookiesFromCurl(curl)).toEqual([{ name: "session", value: "abc123" }]);
  });

  it("returns an empty array when no cookie header/flag is present", () => {
    expect(parseCookiesFromCurl(`curl 'https://tradeit.gg/'`)).toEqual([]);
  });

  it("handles bash's '\\'' escape for a literal quote inside a cookie value", () => {
    const curl = `curl 'https://tradeit.gg/' -H 'cookie: session=ab'\\''c123; theme=dark'`;
    expect(parseCookiesFromCurl(curl)).toEqual([
      { name: "session", value: "ab'c123" },
      { name: "theme", value: "dark" },
    ]);
  });
});
