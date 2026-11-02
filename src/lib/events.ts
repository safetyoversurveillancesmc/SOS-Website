import type { CalendarEvent } from "./calendar.ts";

/**
 * Bridge types between the org-editable events content and the pure lib seams
 * (calendar / meetings). Kept dependency-free: this file must typecheck under
 * `tsc` without the Astro content types, so it holds only plain types + mappings.
 * The actual collection load (astro:content's getCollection) lives in
 * src/lib/loadEvents.ts and runs at page build time.
 */

export interface EventData {
  readonly id: string;
  readonly title: string;
  /** ISO datetime with explicit offset. */
  readonly datetime: string;
  readonly end?: string;
  readonly location?: string;
  readonly zoom?: string;
  readonly agenda: string;
  readonly link?: string;
  readonly notes?: string;
  readonly publicComment?: boolean;
}

/** Map an event to a calendar seam (for the .ics + Google link). */
export function toCalendarEvent(e: EventData): CalendarEvent {
  return {
    uid: e.id,
    summary: e.title,
    start: e.datetime,
    end: e.end,
    location: e.location ?? e.zoom ?? undefined,
    url: e.link ?? undefined,
    description: [e.agenda, e.zoom ? `Zoom: ${e.zoom}` : null].filter(Boolean).join("\n"),
  };
}
