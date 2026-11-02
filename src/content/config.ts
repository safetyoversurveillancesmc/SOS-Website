import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Events collection — org-editable, no CMS. To add/keep an event current, drop a new
 * `.md` into src/content/events/ with the frontmatter below. No code, no redeploy step
 * beyond the static rebuild.
 *
 * Implemented as an Astro 5 "content layer" collection: an inline glob loader reads the
 * Markdown frontmatter from the `events` folder, and a Zod schema validates it. Each
 * entry's frontmatter is available as `entry.data`; the body is ignored (the org only
 * fills frontmatter).
 *
 * NOTE: schema keys are written as required (esbuild, used by `astro sync` over this file,
 * rejects optional object members `key?:`). Optional real-world shape comes from the Zod
 * `.optional()` modifiers instead.
 */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(-\d{2}:?\d{2}|Z)$/;
const iso = (msg: string) => z.string().regex(ISO, msg);

export const events = defineCollection({
  type: "content_layer",
  // Org-editable Markdown frontmatter. The glob loader reads ./src/content/events/.
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/events/",
  }),
  schema: z.object({
    id: z.string().describe("stable id used for the .ics UID and anchor"),
    title: z.string(),
    /**
     * Absolute datetime WITH an explicit UTC offset, e.g. "2026-11-10T17:40:00-08:00".
     * PST/PDT matters: include the offset so the .ics + Google link are correct.
     */
    datetime: iso("datetime must be ISO 8601 with an explicit UTC offset; e.g. 2026-11-10T17:40:00-08:00"),
    /** Optional end datetime (same format). If omitted, the calendar entry is 1 hour. */
    end: iso("end must be ISO 8601 with an explicit UTC offset; e.g. 2026-11-10T20:00:00-08:00").optional(),
    /** Meeting room / physical address, OR a "Zoom" label if remote. */
    location: z.string().optional(),
    /** If remote, put the join link here. */
    zoom: z.string().url().optional(),
    /** What the meeting is about / the agenda — a few sentences. */
    agenda: z.string(),
    /** Optional extra link (e.g. meeting agenda PDF or "how to speak" page). */
    link: z.string().url().optional(),
    /** Mark this as a public-comment opportunity (drives emphasis, not gating). */
    publicComment: z.boolean().default(true),
    /** Free-form org-facing notes/TODOs; not rendered to visitors. */
    notes: z.string().optional(),
  }),
});

export const collections = { events };
export type Entry = typeof events.schema;
