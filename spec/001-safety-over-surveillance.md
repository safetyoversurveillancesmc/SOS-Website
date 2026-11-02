# Spec — Safety Over Surveillance (San Mateo) v2

A PRD-style spec for the new "Safety Over Surveillance — San Mateo" advocacy website (v2).
Produced with the **to-spec** workflow and an **apple-design** design lens. Grounded in the
grilling decisions of 2026-11-01 and the research on San Mateo's Flock Safety / ALPR deployment.

> **Hard project rule (from `AGENTS.md`):** This is a fresh v2. Do **not** read, reference, or
> import anything from any v1 folder or parent directory. All context, assets, and code live in this
> repository only.

---

## Problem Statement

Residents of San Mateo, CA are subject to automated license plate reader (ALPR) surveillance —
primarily **Flock Safety** fixed cameras plus mobile/vehicle-mounted readers (SMPD, and a new Axon
ALPR contract). San Mateo PD publicly operates tens of fixed ALPRs; crowdsourced trackers (DeFlock)
map dozens of readers inside city limits. A San Mateo County Civil Grand Jury report (Aug 2026) and
a local petition have called for tighter oversight or removal.

The community organizing group **Safety Over Surveillance — San Mateo** has no public web presence.
Residents cannot find in one place: (1) what is happening locally and why it matters, (2) the
official numbers and council posture, (3) what they can *do* about it — attend a meeting, join the
coalition, or sign the petition — and (4) sources they can trust. Every civic opportunity (a council
meeting, a public comment, a petition push) is invisible to newcomers.

## Solution

Publish a single, fast, trustworthy website for the group that does four jobs in order:

1. **Tell the local story** — what Flock/ALPRs are, what's deployed in San Mateo, what council and
   the Grand Jury have said, with primary sources cited.
2. **Drive two actions** — the two primary CTAs are **Attend upcoming meetings/events** and
   **Join the coalition** (a Google Form the org maintains). Supporting actions: the Change.org
   petition and a one-click, pre-filled email to the San Mateo City Council.
3. **Be credible** — a serious "civic / oversight" look (EFF/ACLU register), accessible, cited, and
   privacy-respecting: **no data is collected about visitors** (no backend forms, no analytics
   cookies) — which is itself the campaign's point.
4. **Stay open to update** — council meetings, events, and facts are kept in plain, org-editable
   content so the group can maintain the site without a developer.

The site is a static, deployment-agnostic build that can live anywhere.

---

## User Stories

### Residents / community members
1. As a San Mateo resident who heard about Flock cameras, I want the homepage to state plainly
   *what ALPRs are, that San Mateo has them, and why it matters*, so I understand the issue in 30
   seconds.
2. As that resident, I want the homepage to show the local numbers (how many cameras, data retention,
   council posture) front-and-center, so I trust the group has done the homework.
3. As that resident, I want a **single, obvious primary action** (Attend / Join) at the top of every
   page, so I never have to hunt for "what do I do?"
4. As that resident, I want an **upcoming-events list** (meetings and public comment opportunities),
   so I can show up and be counted.
5. As that resident, I want each event to show **date, time, location/Zoom link, and what the
   meeting is about**, so I can prepare.
6. As that resident, I want to be able to **"add this event to my calendar"**, so I don't miss it.
7. As that resident, I want to **join the coalition** with one click (a Google Form the org controls),
   so I can stay involved without giving data to this website.
8. As that resident, I want to **sign the petition**, so my support is on record.
9. As that resident, I want to send a **pre-filled email to the City Council** without typing the
   message from scratch, so action is frictionless.
10. As that resident, I want the email tool to be honest that it just opens my *own* email app
    (no data collected by the site), so I trust it.
11. As that resident, I want to read a plain-language **Flock/ALPR FAQ** (what it is, risks to
    privacy, 4th-Amendment concerns, misidentification, data sharing), so I can form and share an
    opinion.
12. As that resident, I want **resources** (Grand Jury report, city's own LPR page, press, the
    Change.org petition) linked to, so I can go deeper or quote sources.
13. As that resident, I want the whole site to **work on my phone**, because that's where I'll likely
    land.
14. As that resident, I want strong **keyboard and screen-reader support**, because I may rely on them.
15. As that resident, I want the **latest meeting to be impossible to miss**, so I don't act on a
    past date.

### Council members / officials / journalists
16. As a City Council member, I want to see **who is organized and what they want**, so I can respond.
17. As a journalist, I want **citable, sourced facts** (with dates and links), so I can report
    accurately and credit the group.
18. As an official or journalist, I want a clear **contact** for the group, so I can reach organizers.

### Organizers / the group itself
19. As an organizer, I want to **add/edit an event without a developer**, so I can keep the calendar
    current between council meetings.
20. As an organizer, I want to **update the coalition Form link and the council email list** by editing
    a single place, so maintenance is trivial.
21. As an organizer, I want the site to collect **no visitor data**, so we have nothing to leak and
    nothing to defend.
22. As an organizer, I want to **deploy the built site anywhere** (the host was left unspecified), so
    we aren't locked into one vendor.
23. As an organizer, I want a **design system (colors, type, spacing, components)** that is consistent
    and on-brand, so new pages look right without a designer on call.
24. As an organizer, I want **correct branding created from scratch** (logo, wordmark, favicon), so the
    site looks like a real, credible group day one.

---

## Implementation Decisions

### Tech stack
- **Astro** for the framework (static-first, 0-JS by default — ships plain HTML, hydrates only the
  interactive bits). Best fit for a content/advocacy site: fast, great SEO, easy content collections.
- **Tailwind CSS** for styling, used via a small **design-token layer** (below).
- **Output target: static HTML** (Astro `--static` / `output: 'static'`). The build is
  **deployment-agnostic** — same artifact deploys to Cloudflare Pages, Netlify, GitHub Pages, or any
  static host. No runtime, no Node server.
- **No backend, no database, no server-side rendering of user data.** All interactivity is
  client-side and stateless.

### Navigation & page structure (hybrid, per decision)
- **Homepage (`/`)** — high-impact: local story + the two primary CTAs + the next meeting + a short
  credibility/sources strip.
- **`/take-action`** — the action hub: Attend events, Join the coalition, Sign the petition,
  Email the Council (all four actions in one place, in priority order).
- **`/meetings`** — the manually-maintained **events to attend** list (see below). Also linked from
  the homepage so the next event is always visible.
- **`/flock-faq`** — plain-language FAQ: what ALPR/Flock is, the local San Mateo facts, the risks
  (privacy, data sharing, misidentification, 4th-Amendment concerns), and the Grand Jury findings.
- **`/resources`** — sourced links: Grand Jury report, the city's official LPR page, press coverage,
  the Change.org petition, DeFlock, and "how to talk to your council member."
- **Persistent components:** a header (logo + nav + a single "Take Action" CTA), a footer (contact
  email, coalition link, petition link, no-tracking notice), and a global "next meeting" callout.
- Mobile-first responsive; mobile nav collapses to a single reachable "Take Action" entry point
  (no hidden or disabled nav items).

### Calls to action & tools (zero data collection)
- **Primary CTA = "Attend meetings/events" + "Join the coalition."** These two sit at the top of every
  page and are the most visually prominent elements.
- **`/meetings` events:** a **manually maintained** list (org-editable without code — a content
  collection of small files). No automated feed, no public-comment *generator*, no council-votes
  *tracker* (both explicitly dropped). Each event: title, date/time, location **or** Zoom link,
  agenda/what it's about, and an **"Add to calendar"** affordance (a generated `.ics` link for
  Google/Apple/Outlook — generated client-side, no server needed).
- **Join the coalition:** a link to the org's **Google Form**. The link lives in a single editable
  config constant (`COALITION_LINK`, currently TBD — set when the org provides it). No data touches
  our side.
- **Sign the petition:** link to the Change.org petition
  (`change.org/p/tell-the-city-alprs-and-flock-out-of-san-mateo-ca`), also a single config constant.
- **Email the Council:** a **client-side pre-filled `mailto:` generator.** The visitor clicks, the
  browser mail client opens with To/Subject/Body pre-filled to the council members. Council email
  addresses live in one editable constant (`COUNCIL_EMAILS`, sourced from the official San Mateo
  City Council directory at build/maintenance time — *task: fetch and populate*). No tracking, no
  submission server.
- **No analytics, no ads, no third-party trackers, no cookies that store personal data.** A visible
  "This site collects no data about you" notice reinforces the campaign.

### Content & data — local focus, with integrity
- **Local-first:** San Mateo facts, council posture, and the Grand Jury findings lead the content;
  national context is supporting, not the headline.
- **Data-integrity rule (important for a *privacy* site):** never fabricate a number or a camera
  location. Counts for "how many cameras in San Mateo" **differ between sources** (city page, DeFlock,
  other trackers) — so numbers are **attributed and dated** ("DeFlock maps ~N readers in San Mateo as
  of <date>") rather than stated as a single fixed fact. The official city source and at least one
  independent source are both cited.
- **Primary sources to cite on the site (with dates and links):**
  - City's own ALPR/LPR page — `cityofsanmateo.org/3211/License-Plate-Readers`
  - **DeFlock** — crowdsourced open-source ALPR/ Flock map (`deflock.org`; San Mateo coverage at
    `deflocktheusa.com`, San Mateo page ~48 readers within ~20km / ~39 inside city limits by
    address). Data is from OpenStreetMap + DeFlock contributors.
  - San Mateo County Civil Grand Jury report on ALPRs (Aug 2026) — tighter oversight called for.
  - San Mateo Daily Journal coverage of the **Axon** ALPR contract.
  - The Change.org petition.
- **Branding from scratch:** create an SVG logo mark, a wordmark, and a favicon for
  "Safety Over Surveillance — San Mateo," plus the design system. Replaceable later if the org
  supplies art.

### Design system (apple-design lens — "Authoritative & Civic" tokens)
Grounded in the subject (a civic/oversurance group in the EFF/ACLU register): credible, serious,
calm, with one alert accent. Familiar, high-contrast components carry the navigation; identity lives
in color, display type, and a signature element. All contrasts below are computed.

**Color roles** (light / dark). Text-on-surface ratios shown; all body/large text passes WCAG AA
(4.5:1 / 3:1 for large).

| Role | Light | Dark | Notes / contrast |
| --- | --- | --- | --- |
| Page surface | `#F7F8FA` | `#0E131A` | off-white / deep navy-slate |
| Card / content bg | `#FFFFFF` | `#161D27` | |
| Ink (body text) | `#111827` | `#EAEFF6` | 17.7:1 / 16.1:1 |
| Muted text | `#5B6573` | `#9AA7B8` | 5.9:1 / 7.6:1 (both pass AA body) |
| Primary (navy) | `#0F2C5C` | filled navy w/ `#FFFFFF` | navy↔white **13.7:1**; primary button = navy fill + white text |
| Signal accent (amber) | `#FFCE6A` chips, `#B5720A` large/bold text | `#FFCE6A` | amber text `#B5720A` is **3.9:1** → use **18px/large or bold only** on light; on amber chips use **dark ink** (12:1), **never white** |
| Alert (red) | `#B42318` text/fill | `#F87171` text | **6.6:1** white-on-red (light); 6.7:1 on dark |

- **Semantic, never hard-coded to a system value;** one color means one thing (navy = structure/brand,
  amber = signal/next-action, red = alert/status). Both light and dark tested (no app-level theme
  toggle — follow the visitor's system preference, `prefers-color-scheme`).
- **Type:** a **display** face used sparingly for headlines/big numbers (a serious, slightly
  editorial serif or a confident grotesk — pick one, not a default UI stack); a **body** face at or
  above platform minimums and a **mono/utility** face for data (counts, dates, `.ics` lines).
  Body ≥ 17px equivalent; no light/thin weights for small text. Headings carry hierarchy via weight+
  size, not just a single size.
- **Layout:** one sentence — *"one column on mobile, a content-and-aside rhythm on wide screens; the
  next-meeting callout and the two CTAs are the fixed, always-visible anchors."* Progressive
  disclosure over density.
- **Signature element (the thing the site is remembered by):** the **"next meeting" callout** — a
  bold, dated card that says exactly *when and where to show up and say a 2-minute public comment*
  (content, not a generator). One bold moment; everything around it quiet.
- **Motion:** optional, brief, and never the only carrier of meaning. Respect `prefers-reduced-motion`
  and `prefers-contrast`. No motion gates any action.

### Accessibility commitments (from apple-design Lens 1)
- Text scales with system font size; layout survives the largest sizes with hierarchy intact.
- Contrast per the table (AA). Nothing conveyed by color alone (icons have text labels; status uses
  shape + text, not color alone).
- Keyboard-only navigation works fully (focus order, visible focus ring, skip-to-content link).
- All imagery has alt text; the map (when built) and data viz get text equivalents.

---

## Testing Decisions

This is a static, content-driven advocacy site, so the "seams" are thin and high-level (per to-spec,
prefer the fewest, highest seams):

- **Good test = external behavior, not implementation.** Verify what a visitor experiences, not the
  component internals.
- **Seam 1 — Build & quality gate (primary seam):** `astro build` succeeds with no errors, and
  static output passes lint, a broken-link checker, and an automated **accessibility audit**
  (contrast, headings order, labels, alt text, focus). This is the single seam the PR must clear.
- **Seam 2 — Behavior of the interactive affordances:** assert *external* behavior only —
  - the `mailto:` link renders with the correct To/Subject/Body;
  - the "Add to calendar" link produces a valid `.ics` URL for the shown event;
  - the coalition and petition links point at the configured URLs.
- **Seam 3 — Content integrity (manual + periodic):** numbers are attributed + dated; no fabricated
  camera location; every cited source link resolves.
- **Responsiveness/visual QA:** check at mobile, tablet, and desktop widths (incl. reduced motion /
  reduced transparency, both color schemes). Real UI QA may use a browser tool; it is not part of the
  required gate.
- **Prior art:** none (fresh repo). Establish the a11y + link + contrast checks as the template for
  future PRs.

---

## Out of Scope

- **Interactive camera map (DEFERRED → later feature).** When built, it will use **DeFlock data**
  (`deflock.org` / OpenStreetMap) and render with an open, tracker-free map library (e.g. Leaflet +
  OSM tiles). No pins are fabricated today. *(Recorded as a future TODO.)*
- **Public-comment "talking-points generator"** — dropped (no generator).
- **Council-votes tracker** — dropped.
- **Any backend / data collection / analytics / cookies** — by design, out of scope.
- **CMS / login / member accounts** — events are org-editable via content files, not a CMS.
- **Real-time data feeds** — meetings/events are manually maintained.
- **The DeFlock map UI itself** belongs to a later spec; this spec only names it and reserves the slot.

---

## Further Notes

- **Open config the org must supply soon (single-file, low-friction):** `COALITION_LINK` (Google Form,
  TBD), `PETITION_LINK` (Change.org, known), `COUNCIL_EMAILS` (to fetch from the official City Council
  directory), and the **events list** (maintained by the org).
- **`AGENTS.md` / v2 isolation:** the repo already instructs agents to treat this as a clean v2 and
  never touch v1. Keep it.
- **Tone of voice:** confident, factual, citizen-facing, non-confrontational; the *facts* do the
  arguing. Avoid both protest-poster shouting and bureaucratic dryness; aim for "serious neighbor
  who did the research."
- **SEO/social:** each page has a clear title + meta description + Open Graph tags; `/` and
  `/take-action` are the priority landing pages.
- **Branding status:** none exists yet — to be created from scratch (SVG logo, wordmark, favicon)
  within the design system above; replaceable later.
- **Hosting:** intentionally undetermined (deployment-agnostic static build). Picking a host + domain
  is a later operational step, not a spec decision.
- **Next steps after this spec is approved (not part of this spec):** initialize the Astro + Tailwind
  project in this repo, build the design-token layer, scaffold the five pages + persistent
  components, create the branding, and populate `COUNCIL_EMAILS` and the first `/meetings` event.
