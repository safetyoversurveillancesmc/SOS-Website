/**
 * meetings.ts — derive the "next meeting" callout from the events content collection.
 * Pure functions only; no I/O.
 */

export interface Meeting {
  readonly id: string;
  readonly title: string;
  /** Absolute ISO datetime carrying an explicit UTC offset. */
  readonly datetime: string;
  readonly location?: string;
  readonly url?: string;
}

export function sortMeetings(meetings: Meeting[]): Meeting[] {
  return [...meetings].sort(
    (a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime(),
  );
}

/**
 * The soonest meeting at or after `now`, or `null` if the list is empty or all events
 * are in the past. This drives the "next meeting" signature callout — it never points
 * at a past date.
 */
export function nextMeeting(meetings: Meeting[], now: Date = new Date()): Meeting | null {
  const upcoming = sortMeetings(meetings).filter(
    (m) => new Date(m.datetime).getTime() >= now.getTime(),
  );
  return upcoming[0] ?? null;
}
