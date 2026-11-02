/**
 * meetings.ts — derive the "next meeting" callout from the events content collection.
 * Pure functions only; no I/O.
 *
 * These operate on the FULL EventData (not a degraded projection) so the signature
 * "next meeting" callout and its "Add to calendar" link can see every field —
 * including the meeting's real `end` time. Previously `BaseLayout` mapped events to a
 * narrow shape that dropped `end`/`zoom`/`link`/`agenda`, which made the always-visible
 * callout render a wrong (default +1h) end; threading full EventData through closes that hole.
 */
import type { EventData } from "./events.ts";

/** Sort ascending by datetime (does not mutate the input). */
export function sortMeetings(meetings: EventData[]): EventData[] {
  return [...meetings].sort(
    (a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime(),
  );
}

/**
 * The soonest meeting at or after `now`, or `null` if the list is empty or all events
 * are in the past. This drives the "next meeting" signature callout — it never points
 * at a past date.
 */
export function nextMeeting(meetings: EventData[], now: Date = new Date()): EventData | null {
  const upcoming = sortMeetings(meetings).filter(
    (m) => new Date(m.datetime).getTime() >= now.getTime(),
  );
  return upcoming[0] ?? null;
}
