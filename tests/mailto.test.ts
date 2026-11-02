import { describe, it, expect } from "vitest";
import {
  buildMailto,
  defaultCouncilMailto,
  type CouncilMember,
  type CouncilMailtoConfig,
} from "../src/lib/mailto.ts";

const MEMBERS: CouncilMember[] = [
  { name: "Nicole Fernandez", email: "nfernandez@cityofsanmateo.org" },
  { name: "Rob Newsom Jr.", email: "rnewsom@cityofsanmateo.org" },
];

describe("buildMailto", () => {
  it("encodes To, Subject, and Body into a mailto href", () => {
    const href = buildMailto({
      to: ["a@x.org", "b@y.org"],
      subject: "Please remove Flock ALPRs",
      body: "Hello,\n\nAs a resident, I urge you to act.",
    });
    expect(href.startsWith("mailto:")).toBe(true);
    // To recipients are comma-joined in the local part (before the query).
    const local = href.slice("mailto:".length).split("?")[0];
    expect(local).toBe("a@x.org,b@y.org");
    const url = new URL(href, "https://sos-som.ca");
    expect(url.protocol).toBe("mailto:");
    expect(url.searchParams.get("subject")).toBe("Please remove Flock ALPRs");
    expect(url.searchParams.get("body")).toBe("Hello,\n\nAs a resident, I urge you to act.");
  });

  it("uses cc when provided and omits the cc param otherwise", () => {
    const withCc = buildMailto({ to: "a@x.org", cc: "boss@z.org" });
    expect(new URL(withCc, "https://sos-som.ca").searchParams.get("cc")).toBe("boss@z.org");
    const noCc = buildMailto({ to: "a@x.org" });
    expect(new URL(noCc, "https://sos-som.ca").searchParams.has("cc")).toBe(false);
  });

  it("omits the query entirely when no subject/body/cc", () => {
    expect(buildMailto({ to: "a@x.org" })).toBe("mailto:a@x.org");
    expect(buildMailto({ to: ["a@x.org", "b@y.org"] })).toBe("mailto:a@x.org,b@y.org");
  });

  it("encodes newlines and spaces in the body (browser-valid percent/plus encoding)", () => {
    const href = buildMailto({ to: "a@x.org", body: "line1\nline2 word" });
    const url = new URL(href, "https://sos-som.ca");
    // The query round-trips back to the exact body the browser would decode.
    expect(url.searchParams.get("body")).toBe("line1\nline2 word");
    // URLSearchParams encodes space as '+' and LF as %0A — both browser-decoded to the
    // original text in a mail client.
    expect(href).toContain("body=line1%0Aline2+word");
  });
});

describe("defaultCouncilMailto", () => {
  it("builds a pre-filled, attributed, non-confrontational message from the council list", () => {
    const cfg: CouncilMailtoConfig = {
      subject: "Please end ALPR / Flock surveillance in San Mateo",
      body: () =>
        [
          "Dear Council Member,",
          "",
          "I am a San Mateo resident writing to urge you to end automated license plate reader (ALPR) — including Flock Safety — surveillance on our streets.",
          "",
          "We can discuss this further and I am happy to share more if helpful. Thank you for your time.",
        ].join("\n"),
    };
    const href = defaultCouncilMailto(MEMBERS, cfg);
    expect(href.startsWith("mailto:")).toBe(true);
    for (const m of MEMBERS) {
      expect(href).toContain(m.email);
    }
    expect(new URL(href, "https://sos-som.ca").searchParams.get("subject")).toBe(cfg.subject);
    // Body must be present and pre-filled (the "frictionless, honest" requirement).
    expect((new URL(href, "https://sos-som.ca").searchParams.get("body") ?? "")).toContain(
      "license plate reader",
    );
  });
});
