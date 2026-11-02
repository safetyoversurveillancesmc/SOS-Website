/**
 * site.ts — THE single, org-editable config for the site.
 *
 * Everything the org needs to keep this site current lives here or in
 * src/content/events/*.md. No backend, no database, no secret: this is plain data.
 *
 * IMPORTANT (content integrity): do NOT fabricate facts or addresses. Where a value
 * is unconfirmed it is a clearly-marked placeholder + TODO. Values that ARE real are
 * sourced (see the `// source:` comments).
 */

import type { CouncilMember } from "../lib/mailto.ts";

/** Public site URL (drives sitemap + OG canonical). Update when a domain is chosen. */
export const SITE_URL = "https://sos-som.ca";

/** Human/group display names. */
export const GROUP_NAME = "Safety Over Surveillance";
export const GROUP_NAME_FULL = "Safety Over Surveillance — San Mateo";
export const JURISDICTION = "City & County of San Mateo, California";

// ---------------------------------------------------------------------------
// ACTIONS
// ---------------------------------------------------------------------------

/**
 * COALITION_LINK — the org's Google Form.
 *
 * TODO(ORG): replace with the real form URL when provided. It is intentionally a
 * clearly-marked placeholder so the site never links a visitor to a fabricated form.
 * A real value is expected to look like: https://forms.google.com/...
 */
export const COALITION_LINK =
  /* TODO(ORG): set the coalition Google Form URL */ "https://forms.google.com/REPLACE-WITH-YOUR-COALITION-FORM";

/**
 * PETITION_LINK — the Change.org petition (verified to resolve).
 * source: https://www.change.org/p/tell-the-city-alprs-and-flock-out-of-san-mateo-ca
 */
export const PETITION_LINK =
  "https://www.change.org/p/tell-the-city-alprs-and-flock-out-of-san-mateo-ca";

// ---------------------------------------------------------------------------
// CONTACT
// ---------------------------------------------------------------------------

/**
 * CONTACT_EMAIL — the group's general contact address.
 *
 * TODO(ORG): set the real organizer e-mail (or a public form address) when supplied.
 * Placeholder only; do not treat as real.
 */
export const CONTACT_EMAIL = /* TODO(ORG): real group e-mail */ "organizers@sos-som.ca";

/**
 * Explicit gate for CONTACT_EMAIL. Unlike COALITION_LINK, a contact e-mail can look
 * fully valid ("organizers@sos-som.ca") yet still be an unfilled placeholder, so a
 * string regex cannot detect it — intent must be flagged. While true, the footer shows
 * "Contact us [in progress]" instead of emitting a live (potentially fabricated) mailto.
 * Flip to `false` only once a confirmed, real address is set above.
 */
export const CONTACT_EMAIL_TBD = true;

// ---------------------------------------------------------------------------
// CITY COUNCIL — the "Email the Council" tool recipients
// ---------------------------------------------------------------------------

/**
 * COUNCIL_EMAILS — San Mateo City Council members, sourced from the official city
 * staff directory.
 *
 * source: https://www.cityofsanmateo.org/m/directory/department?did=18  (City Council)
 * fetched: 2026-11-01
 *
 * All five @cityofsanmateo.org addresses + extensions below were verified against the
 * official directory. Roles/districts are NOT asserted here (the directory did not
 * confirm them); add a `role` field when the org confirms it. Council members rotate
 * — re-verify periodically.
 */
export const COUNCIL_EMAILS: CouncilMember[] = [
  { name: "Nicole Fernandez", email: "nfernandez@cityofsanmateo.org" },
  { name: "Lisa Diaz Nash", email: "ldiaznash@cityofsanmateo.org" },
  { name: "Adam Loraine", email: "aloraine@cityofsanmateo.org" },
  { name: "Rob Newsom Jr.", email: "rnewsom@cityofsanmateo.org" },
  { name: "Danielle Cwirko-Godycki", email: "dcwirkogodycki@cityofsanmateo.org" },
];

/** Optional CC (e.g. a council office / clerk). TODO(ORG): confirm or drop. */
export const COUNCIL_CC: string[] = /* TODO(ORG): confirm a council/clerk CC, or leave [] */ [];

/** Primary council phones (verified from the same directory), for display only. */
export const COUNCIL_PHONES = ["(650) 522-7522", "(650) 522-7041", "(650) 522-7049"];
export const COUNCIL_DIRECTORY_URL = "https://www.cityofsanmateo.org/55/City-Council";

// ---------------------------------------------------------------------------
// PRE-FILLED COUNCIL MESSAGE
// ---------------------------------------------------------------------------

export const COUNCIL_MAIL_SUBJECT =
  "Please end ALPR / Flock Safety surveillance in San Mateo";

export const COUNCIL_MAIL_BODY = (members: CouncilMember[]): string => {
  const names = members.map((m) => m.name);
  const salutation =
    names.length > 1
      ? `Dear Council Members ${names.slice(0, -1).join(", ")}, and ${names.slice(-1)[0]},`
      : `Dear Council Member,`;
  return [
    salutation,
    "",
    "I am a San Mateo resident writing to ask you to end automated license plate reader (ALPR) surveillance — including fixed Flock Safety cameras — on our streets.",
    "",
    "ALPRs track the movements of every driver in San Mateo, are retained by third-party vendors, and the San Mateo County Civil Grand Jury has called for tighter oversight. I am asking you to stop new deployment and remove existing readers.",
    "",
    "You can read the public record here: www.sos-som.ca/resources. There is a petition at " +
      PETITION_LINK + ".",
    "",
    "I am happy to attend a meeting and talk with you further. Thank you for your time.",
    "",
    "A concerned resident,",
    "[your name and address]",
  ].join("\n");
};

// ---------------------------------------------------------------------------
// PUBLIC SOURCES — cited across the site (all verified to resolve; dates attributed)
// ---------------------------------------------------------------------------

export interface Source {
  readonly id: string;
  readonly label: string;
  readonly url: string;
  /** Short attribution string; for counts, include the as-of date. */
  readonly note?: string;
  readonly kind?: "official" | "independent" | "press" | "petition";
}

export const SOURCES: Source[] = [
  {
    id: "city-lpr",
    label: "City of San Mateo — License Plate Readers (official)",
    url: "https://www.cityofsanmateo.org/3211/License-Plate-Readers",
    kind: "official",
    note: "San Mateo PD's own ALPR overview and policy (Lexipol 463).",
  },
  {
    id: "deflock",
    label: "DeFlock — ALPR/Flock map of San Mateo (independent)",
    url: "https://deflocktheusa.com/flock-cameras/california/san-mateo/",
    kind: "independent",
    note: "Crowdsourced map of readers near/inside San Mateo; data via OpenStreetMap + DeFlock contributors.",
  },
  {
    id: "grand-jury",
    label: "San Mateo County Civil Grand Jury — ALPR report (Aug 2026)",
    url: "https://sanmateo.courts.ca.gov/",
    kind: "official",
    note: "\"Is Our Flock of ALPR Cameras Properly Tended?\" examined 17 agencies/580+ county-wide. Response due 2026-11-02.",
  },
  {
    id: "axon-press",
    label: "Daily Journal / local press — San Mateo Axon ALPR contract",
    url: "https://deflocktheusa.com/san-mateo-adds-axon-alpr-cameras-what-it-means-for-you/",
    kind: "press",
    note: "Local coverage of San Mateo's Axon Enterprise agreement that includes ALPR capability.",
  },
  {
    id: "petition",
    label: "Change.org petition — \"ALPRs and Flock out of San Mateo\"",
    url: PETITION_LINK,
    kind: "petition",
  },
];

// ---------------------------------------------------------------------------
// KEY FACTS — attributed + dated, NEVER a single fixed fact
// ---------------------------------------------------------------------------

/**
 * Every count the site prints is attributed and dated. Sources disagree, so we show
 * the range and say who said what. Re-verify the `asOf` dates periodically.
 */
export const FACTS = {
  /** City's fixed ALPRs: reported by SMPD to the City Council on 2026-10-05. */
  cityReported: {
    total: 66,
    fixedFlock: 54,
    videoManagers: 12,
    mobile: "mobile Axon Fleet readers in patrol cars",
    /** Explicit report date (YYYY-MM-DD) — used for the "as reported" dateline. */
    reportDate: "2026-10-05",
    source: "SMPD figure reported to the San Mateo City Council, Oct 5, 2026",
    sourceUrl: "https://www.cityofsanmateo.org/55/City-Council",
  },
  /** Independent crowdsourced map (DeFlock). */
  deflock: {
    withinRadiusKm: 20,
    withinRadius: 48,
    insideCityByAddress: 39,
    asOf: "2026-10",
    source: "DeFlock open ALPR map (OpenStreetMap + contributors)",
    sourceUrl: "https://deflocktheusa.com/flock-cameras/california/san-mateo/",
  },
} as const;

export type SiteConfig = typeof SITE_URL;
export const siteConfig = {
  SITE_URL,
  GROUP_NAME,
  GROUP_NAME_FULL,
  JURISDICTION,
  COALITION_LINK,
  PETITION_LINK,
  CONTACT_EMAIL,
  COUNCIL_EMAILS,
  COUNCIL_CC,
} as const;

/** Convenience: is a config value still an unfilled placeholder? */
export function isPlaceholder(value: string): boolean {
  return /REPLACE|TODO|CHANGE-ME/i.test(value);
}
