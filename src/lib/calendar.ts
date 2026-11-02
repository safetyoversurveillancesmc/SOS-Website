/**
 * calendar.ts — zero-server "Add to calendar" support.
 *
 * Pure functions only. These are the external behavior a visitor experiences:
 * the data-URI .ics link (opens natively in Apple Calendar / Google Calendar /
 * Outlook) and a Google Calendar deep link. No server, no data collection.
 */

export interface CalendarWallTime {
  /** Year, month (1-12), day of month, hour (0-23), minute, in the event's LOCAL wall time. */
  readonly y: number;
  readonly mo: number;
  readonly d: number;
  readonly h: number;
  readonly mi: number;
}

export interface CalendarEvent {
  readonly summary: string;
  /** Absolute instant, as an ISO string that MUST carry an explicit UTC offset (e.g. "2026-11-10T17:40:00-08:00"). */
  readonly start: string;
  /** Optional absolute end instant. If omitted, a one-hour event is assumed. */
  readonly end?: string;
  /** IANA/standard tz for the ical TZID. Default "America/Los_Angeles". */
  readonly timezone?: string;
  readonly location?: string;
  readonly url?: string;
  readonly description?: string;
  /** Unique id, used for the ics UID. */
  readonly uid?: string;
}

const DEFAULT_TZ = "America/Los_Angeles";

/** Escape a string for use inside an iCalendar TEXT value per RFC 5545 §3.3.11. */
export function icsEscape(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** Parse a wall time in `tz` from an absolute instant. */
export function toWallTime(iso: string, timeZone: string): CalendarWallTime {
  const d = new Date(iso);
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value.padStart(2, "0"));
  let hour = get("hour");
  if (hour === 24) hour = 0; // some engines render midnight as 24
  return {
    y: Number(get("year")),
    mo: Number(get("month")),
    d: Number(get("day")),
    h: hour,
    mi: Number(get("minute")),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function wallStamp(t: CalendarWallTime): string {
  return `${t.y}${pad2(t.mo)}${pad2(t.d)}T${pad2(t.h)}${pad2(t.mi)}00`;
}

/** UTC "Z" instant string, seconds precision, no milliseconds. */
/**
 * Convert an absolute ISO string to the compact Google "dates" form:
 *   2026-11-11T01:40:00.000Z  ->  20261111T014000Z
 *   2026-11-11T01:40:00Z      ->  20261111T014000Z
 * (Node 26 may emit either form; both are handled.)
 */
export function toZulu(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/-|:/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

const LA_VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Los_Angeles",
  "BEGIN:STANDARD",
  "DTSTART:19701101T020000",
  "TZOFFSETFROM:-0700",
  "TZOFFSETTO:-0800",
  "TZNAME:PST",
  "END:STANDARD",
  "BEGIN:DAYLIGHT",
  "DTSTART:19700308T020000",
  "TZOFFSETFROM:-0800",
  "TZOFFSETTO:-0700",
  "TZNAME:PDT",
  "END:DAYLIGHT",
  "END:VTIMEZONE",
].join("\r\n");

/**
 * Build a valid, self-contained iCalendar (.ics) string for an event.
 * `stamp` (DTSTAMP / created) defaults to now; pass a fixed value for deterministic output/tests.
 */
export function toIcs(ev: CalendarEvent, stamp?: Date): string {
  const tz = ev.timezone ?? DEFAULT_TZ;
  const startWall = toWallTime(ev.start, tz);
  const endIso = ev.end ?? new Date(new Date(ev.start).getTime() + 60 * 60 * 1000).toISOString();
  const endWall = toWallTime(endIso, tz);
  const dtstamp = toZulu(new Date(stamp ? stamp.getTime() : Date.now()).toISOString());
  const uid = `${(ev.uid ?? ev.summary).replace(/\s+/g, "-")}@sos-som.ca`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Safety Over Surveillance // San Mateo // EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    LA_VTIMEZONE,
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=${tz}:${wallStamp(startWall)}`,
    `DTEND;TZID=${tz}:${wallStamp(endWall)}`,
    `SUMMARY:${icsEscape(ev.summary)}`,
    ev.location ? `LOCATION:${icsEscape(ev.location)}` : undefined,
    ev.url ? `URL:${encodeURIComponent(ev.url)}` : undefined,
    ev.description ? `DESCRIPTION:${icsEscape(ev.description ?? "")}` : undefined,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter((l): l is string => l !== undefined);
  // RFC 5545: CRLF line endings.
  return lines.join("\r\n");
}

/**
 * A `data:` URI that opens the .ics in whichever calendar app the visitor uses (no server).
 */
export function icsDataUri(ev: CalendarEvent, stamp?: Date): string {
  const ics = toIcs(ev, stamp);
  const payload = encodeURIComponent(ics);
  return `data:text/calendar;charset=utf-8,${payload}`;
}

/** A Google Calendar "add this event" deep link built from absolute UTC instants. */
export function googleCalendarUrl(ev: CalendarEvent): string {
  const start = toZulu(ev.start);
  const endIso = ev.end ?? new Date(new Date(ev.start).getTime() + 60 * 60 * 1000).toISOString();
  const end = toZulu(endIso);
  const p = new URLSearchParams();
  p.set("action", "TEMPLATE");
  p.set("text", ev.summary);
  p.set("dates", `${start}/${end}`);
  if (ev.location) p.set("location", ev.location);
  if (ev.url) p.set("details", ev.url);
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** Convenience bundle the UI component renders: the .ics download plus a Google link. */
export interface CalendarUrls {
  readonly icsHref: string;
  readonly googleHref: string;
}

export function icalForEvent(ev: CalendarEvent, stamp?: Date): CalendarUrls {
  return {
    icsHref: icsDataUri(ev, stamp),
    googleHref: googleCalendarUrl(ev),
  };
}
