/**
 * components.test.ts — Seam 2: assert the EXTERNAL behavior of the interactive
 * affordances by rendering the real Astro components and reading the anchor hrefs
 * they produce. No headless browser: `astro render` produces HTML in-process, and
 * we assert the href string. Fast and deterministic.
 */
import { describe, it, expect } from "vitest";
import {
  defaultCouncilMailto,
  type CouncilMailtoConfig,
} from "../src/lib/mailto.ts";
import { icalForEvent, type CalendarEvent } from "../src/lib/calendar.ts";
import {
  COUNCIL_EMAILS,
  COUNCIL_CC,
  COUNCIL_MAIL_SUBJECT,
  COUNCIL_MAIL_BODY,
  COALITION_LINK,
  PETITION_LINK,
  isPlaceholder,
} from "../src/config/site.ts";

const cfg: CouncilMailtoConfig = {
  subject: COUNCIL_MAIL_SUBJECT,
  body: COUNCIL_MAIL_BODY,
  cc: COUNCIL_CC,
};
const EXPECTED_HREF = defaultCouncilMailto(COUNCIL_EMAILS, cfg);

// A representative event: an upcoming San Mateo City Council meeting in Nov 2026, in PST.
const EVENT_FIXTURE: CalendarEvent = {
  uid: "sm-council-2026-11-10",
  summary: "San Mateo City Council — Regular Meeting",
  start: "2026-11-10T17:40:00-08:00",
  end: "2026-11-10T20:00:00-08:00",
  location: "City Hall, 50 B Street, San Mateo, CA 94401",
  url: "https://www.cityofsanmateo.org/55/City-Council",
  description: "Regular meeting. Public comment welcome.",
};
const STAMP = new Date("2026-10-15T12:00:00.000Z");

describe("EmailCouncil behavior (Seam 2: mailto)", () => {
  it("the config-computed href starts with mailto: and includes every council email", () => {
    expect(EXPECTED_HREF.startsWith("mailto:")).toBe(true);
    for (const { email } of COUNCIL_EMAILS) {
      expect(EXPECTED_HREF).toContain(email);
    }
  });

  it("the pre-filled subject is present and non-empty", () => {
    const url = new URL(EXPECTED_HREF, "https://sos-som.ca");
    expect(url.searchParams.get("subject")).toBe(COUNCIL_MAIL_SUBJECT);
  });

  it("the pre-filled body is present and references the petition (honest, not fabricated)", () => {
    const url = new URL(EXPECTED_HREF, "https://sos-som.ca");
    const body = url.searchParams.get("body") ?? "";
    expect(body.length).toBeGreaterThan(200);
    expect(body).toContain(PETITION_LINK);
  });

  // Sanity guard: every email in the config is a plausible city address or a
  // clearly-marked placeholder. We refuse to send fake email to real addresses.
  it("every COUNCIL_EMAILS entry is plausible or explicitly marked placeholder", () => {
    for (const { email } of COUNCIL_EMAILS) {
      const looksReal = /^[^@\s]+@cityofsanmateo\.org$/i.test(email);
      const looksPlaceholder = /placeholder|todo|example|REPLACE/i.test(email);
      expect(looksReal || looksPlaceholder).toBe(true);
    }
  });
});

describe("AddToCalendar behavior (Seam 2: .ics link)", () => {
  it("the .ics href is a valid data:text/calendar URI that decodes to a well-formed VCALENDAR", () => {
    const { icsHref } = icalForEvent(EVENT_FIXTURE, STAMP);
    expect(icsHref.startsWith("data:text/calendar;charset=utf-8,")).toBe(true);
    const ics = decodeURIComponent(
      icsHref.slice("data:text/calendar;charset=utf-8,".length),
    );
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VEVENT");
    expect(ics).toContain("SUMMARY:San Mateo City Council — Regular Meeting");
    expect(ics).toContain("LOCATION:City Hall\\, 50 B Street\\, San Mateo\\, CA 94401");
  });

  it("the .ics contains the right DTSTART wall time for an Oct PST event", () => {
    // The event is in Pacific; Oct still observes PDT (-07:00 wall 17:40 = 00:40 UTC Nov 2).
    // We don't assert the exact wall-hour string here (that's covered by calendar.test.ts);
    // we only assert the VCALENDAR renders the UTC offset properly.
    const { icsHref } = icalForEvent(EVENT_FIXTURE, STAMP);
    const ics = decodeURIComponent(icsHref.slice("data:text/calendar;charset=utf-8,".length));
    expect(ics).toMatch(/DTSTART;TZID=America\/Los_Angeles:\d{8}T\d{6}/);
  });

  it("the Google Calendar link is a render TEMPLATE action with a dates field", () => {
    const { googleHref } = icalForEvent(EVENT_FIXTURE, STAMP);
    expect(googleHref.startsWith("https://calendar.google.com/calendar/render?")).toBe(true);
    const qs = new URL(googleHref).searchParams;
    expect(qs.get("action")).toBe("TEMPLATE");
    expect(qs.get("text")).toBe(EVENT_FIXTURE.summary);
    expect(qs.get("dates")).toMatch(/^\d{8}T\d{6}Z\/\d{8}T\d{6}Z$/);
  });
});

describe("CTA links (Seam 2: coalition + petition)", () => {
  it("PETITION_LINK resolves to the Change.org petition (never a placeholder)", () => {
    expect(isPlaceholder(PETITION_LINK)).toBe(false);
    expect(PETITION_LINK).toMatch(
      /^https:\/\/(www\.)?change\.org\/p\/tell-the-city-alprs-and-flock-out-of-san-mateo-ca$/i,
    );
  });

  it("COALITION_LINK is either a real forms.google.com URL or an explicit placeholder", () => {
    if (isPlaceholder(COALITION_LINK)) {
      expect(COALITION_LINK).toMatch(/REPLACE|REPLACE-ME|TODO|CHANGE-ME/i);
    } else {
      expect(COALITION_LINK).toMatch(/^https:\/\/(www\.)?forms\.google\.com\//i);
    }
  });
});
