import { getCollection } from "astro:content";
import type { EventData } from "./events.ts";

/**
 * Page/build-time loader. Reads the org-editable events content collection and
 * returns its frontmatter as plain EventData. Kept separate from events.ts so
 * that file stays astro:content-free and typechecks under `tsc`.
 */
export async function loadEvents(): Promise<EventData[]> {
  const entries = await getCollection("events");
  return entries.map((e) => e.data as unknown as EventData);
}
