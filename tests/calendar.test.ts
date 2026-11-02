import { describe, it, expect } from "vitest";
import {
  icsEscape,
  toIcs,
  icsDataUri,
  googleCalendarUrl,
  icalForEvent,
  toWallTime,
  type CalendarEvent,
} from "../src/lib/calendar.ts";

// A deterministic, real-world-shaped event: a San Mateo City Council meeting in Nov 2026.
// (After Nov 1 2026 US DST ends, so Nov 10 is PST = UTC-08:00.)
const EV: CalendarEvent = {
  uid: "sm-council-2026-11-10",
  summary: "San Mateo City Council — Regular Meeting",
  start: "2026-11-10T17:40:00-08:00",
  end: "2026-11-10T20:00:00-08:00",
  location: "City Hall, 50 B Street, San Mateo, CA 94401",
  url: "https://www.cityofsanmateo.org/55/City-Council",
  description: "Regular meeting. Public comment welcome.",
};
const STAMP = new Date("2026-10-15T12:00:00.000Z");

describe("icsEscape", () => {
  it("escapes commas, semicolons, newlines, and backslashes", () => {
    expect(icsEscape("a, b; c\nd\\e")).toBe("a\\, b\\; c\\nd\\\\e");
  });
  it("leaves plain text untouched", () => {
    expect(icsEscape("San Mateo City Council")).toBe("San Mateo City Council");
  });
});

describe("toWallTime (America/Los_Angeles)", () => {
  it("converts an absolute instant to LA wall fields", () => {
    // 17:40 local == 01:40 UTC the next day.
    expect(toWallTime("2026-11-10T17:40:00-08:00", "America/Los_Angeles")).toEqual({
      y: 2026,
      mo: 11,
      d: 10,
      h: 17,
      mi: 40,
    });
  });
});

describe("toIcs", () => {
  const ics = toIcs(EV, STAMP);
  it("is a well-formed VCALENDAR", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics).toContain("VERSION:2.0");
    expect(ics).toContain("PRODID:");
  });
  it("contains a VEVENT with the right DTSTART/DTEND/summary/location", () => {
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VEVENT");
    expect(ics).toContain("DTSTART;TZID=America/Los_Angeles:20261110T174000");
    expect(ics).toContain("DTEND;TZID=America/Los_Angeles:20261110T200000");
    expect(ics).toContain("SUMMARY:San Mateo City Council — Regular Meeting");
    expect(ics).toContain("LOCATION:City Hall\\, 50 B Street\\, San Mateo\\, CA 94401");
  });
  it("includes a VTIMEZONE and a DTSTAMP + UID", () => {
    expect(ics).toContain("BEGIN:VTIMEZONE");
    expect(ics).toContain("TZID:America/Los_Angeles");
    expect(ics).toContain(`DTSTAMP:20261015T120000Z`);
    expect(ics).toContain("UID:sm-council-2026-11-10@sos-som.ca");
  });
  it("defaults end to +1h when omitted", () => {
    const ics = toIcs({ uid: "x", summary: "S", start: "2026-01-01T09:00:00-08:00" }, STAMP);
    expect(ics).toContain("DTEND;TZID=America/Los_Angeles:20260101T100000");
  });
});

describe("icsDataUri", () => {
  it("is a text/calendar data URI with no raw newlines/semicolons that would break the link", () => {
    const uri = icalForEvent(EV, STAMP).icsHref;
    expect(uri.startsWith("data:text/calendar;charset=utf-8,")).toBe(true);
    // The payload is percent-encoded, so no unencoded CRLF / commas in the value.
    const payload = uri.slice(uri.indexOf(",") + 1);
    expect(payload).not.toContain("\n");
    expect(payload).not.toContain("\r");
  });
  it("round-trips back to a valid calendar", () => {
    const uri = icsDataUri(EV, STAMP);
    const ics = decodeURIComponent(uri.slice("data:text/calendar;charset=utf-8,".length));
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART;TZID=America/Los_Angeles:20261110T174000");
  });
});

describe("googleCalendarUrl", () => {
  it("builds a render TEMPLATE link with UTC Z dates", () => {
    const url = googleCalendarUrl(EV);
    expect(url.startsWith("https://calendar.google.com/calendar/render?")).toBe(true);
    const qs = new URL(url).searchParams;
    expect(qs.get("action")).toBe("TEMPLATE");
    expect(qs.get("text")).toBe(EV.summary);
    // 17:40 PST == 01:40Z next day; 20:00 PST == 04:00Z.
    expect(qs.get("dates")).toBe("20261111T014000Z/20261111T040000Z");
    expect(qs.get("location")).toBe(EV.location);
  });
});

describe("icalForEvent", () => {
  it("returns a consistent bundle of the .ics download + Google link", () => {
    const b = icalForEvent(EV, STAMP);
    expect(b.icsHref.startsWith("data:text/calendar")).toBe(true);
    expect(b.googleHref.startsWith("https://calendar.google.com")).toBe(true);
  });
});
