// Small, pure display helpers. No I/O, no astro:content.

/** Format an absolute ISO datetime for a San Mateo (US-Pacific) meeting. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

/** A short "in N days" relative hint for the callout. */
export function relativeDays(iso: string, now: Date = new Date()): string {
  const ms = new Date(iso).getTime() - now.getTime();
  const days = Math.round(ms / 86_400_000);
  if (days <= 0) return "today this week";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

/** Format a 'YYYY-MM-DD' date as "Month Day, Year" in the US-Pacific locale. */
export function formatDateShort(dateStr: string): string {
  // Pin noon Pacific so the rendered day never shifts when viewed in another timezone.
  const d = new Date(`${dateStr}T12:00:00-07:00`);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(d);
}
