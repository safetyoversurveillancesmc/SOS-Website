import { describe, it, expect } from "vitest";
import { nextMeeting, sortMeetings } from "../src/lib/meetings.ts";
import type { EventData } from "../src/lib/events.ts";

const NOW = new Date("2026-11-01T00:00:00-08:00");

function m(id: string, iso: string, extra: Partial<EventData> = {}): EventData {
  return { id, title: `Meeting ${id}`, datetime: iso, agenda: "Regular meeting.", ...extra };
}

describe("sortMeetings", () => {
  it("sorts by ascending datetime", () => {
    const list = [m("c", "2026-12-01T00:00:00-08:00"), m("a", "2026-10-15T00:00:00-08:00"), m("b", "2026-11-10T00:00:00-08:00")];
    const sorted = sortMeetings(list);
    expect(sorted.map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
});

describe("nextMeeting", () => {
  it("returns the soonest upcoming meeting relative to now", () => {
    const list = [
      m("past", "2020-01-01T00:00:00-08:00"),
      m("next", "2026-11-10T17:40:00-08:00"),
      m("later", "2026-12-08T17:40:00-08:00"),
    ];
    expect(nextMeeting(list, NOW)?.id).toBe("next");
  });

  it("treats a meeting exactly at `now` as upcoming (>= now)", () => {
    const list = [m("at", NOW.toISOString())];
    expect(nextMeeting(list, NOW)?.id).toBe("at");
  });

  it("returns null when there are no upcoming meetings", () => {
    const list = [m("past", "2020-01-01T00:00:00-08:00"), m("past2", "2026-01-01T00:00:00-08:00")];
    expect(nextMeeting(list, NOW)).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(nextMeeting([], NOW)).toBeNull();
  });
});
