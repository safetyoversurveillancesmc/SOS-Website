/**
 * mailto.ts — client-side, pre-filled "Email the Council" generator.
 *
 * Pure function only. The visitor clicks the link; the browser opens the
 * visitor's OWN mail client with To/Subject/Body pre-filled. No server,
 * no form submission, no data collection.
 */

export interface CouncilMember {
  readonly name: string;
  readonly email: string;
}

export interface CouncilMailtoConfig {
  readonly subject: string;
  /** The body text; may be a static string or a function of the member list (for pluralization). */
  readonly body: string | ((members: CouncilMember[]) => string);
  /** CC recipients (e.g. a city admin / clerks office). */
  readonly cc?: string | string[];
}

function toArray(v: string | string[] | undefined): string[] {
  if (v === undefined) return [];
  return Array.isArray(v) ? v : [v];
}

/**
 * Compose a `mailto:` href with comma-joined To/CC and percent-encoded Subject/Body.
 * Uses the RFC 6068 / URLSearchParams encoding the browsers understand, including
 * newlines in the body (`\n` -> `%0A`).
 */
export function buildMailto(opts: {
  readonly to: string | string[];
  readonly subject?: string;
  readonly body?: string;
  readonly cc?: string | string[];
}): string {
  const to = toArray(opts.to).join(",");
  const params = new URLSearchParams();
  if (opts.subject) params.set("subject", opts.subject);
  if (opts.body != null) params.set("body", opts.body);
  if (toArray(opts.cc).length) params.set("cc", toArray(opts.cc).join(","));
  const q = params.toString();
  return `mailto:${to}${q ? `?${q}` : ""}`;
}

/** Build the pre-filled council e-mail from the configured member list. */
export function defaultCouncilMailto(members: CouncilMember[], cfg: CouncilMailtoConfig): string {
  const body = typeof cfg.body === "function" ? cfg.body(members) : cfg.body;
  return buildMailto({
    to: members.map((m) => m.email),
    subject: cfg.subject,
    body,
    cc: cfg.cc,
  });
}
