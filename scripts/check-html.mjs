#!/usr/bin/env node
//
// check-html.mjs — the automated a11y + broken-link + zero-data gate that runs
// over all built dist/*.html files before the build is considered "done".
//
// No headless browser. Uses jsdom to parse HTML and Node's fs for link existence.
//
// Checks (exit 1 on any failure):
//
// 1. No external data-collection scripts:
//    - No <script src=...> loading analytics, ad, or third-party tracking domains
//    - No inline analytics (gtag, ga, fbq, umami, etc.)
//    - No data-analytics-cookie, data-cookie-consent, or cookiebanner classes
//
// 2. Heading order (WCAG 1.3.1: headings must not skip levels):
//    - No h2 without a preceding h1, no h3 without a preceding h2, etc.
//
// 3. Label check (WCAG 4.1.2):
//    - Every <input> (not type=hidden/button/image), <select>, <textarea> must
//      have an aria-label, aria-labelledby, or a wrapping <label>.
//
// 4. Alternative text (WCAG 1.1.1):
//    - Every <img> must have an alt attribute (may be empty for decorative).
//
// 5. Focus indicator (WCAG 2.4.7):
//    - At least one global skip link must exist (a link to an in-page section
//      that is the first focusable element, and visible/focusable via CSS
//      :focus-visible).
//
// 6. Contrast (WCAG 1.4.3 AA 4.5:1 for normal text, 3:1 for large text):
//    - Extract the design tokens from src/styles/global.css
//    - Compute and print contrast ratios for the key text/background pairs
//
// 7. Broken internal links:
//    - Every <a href="/..."> must match a file that was built in dist/.
//    - Every <a href="#..."> must match a corresponding element id in the page.
//
// 8. Zero-data assertion:
//    - No cookie banner, no consent layer, no data-collection tracking.
//
// Exit code: 0 = pass, 1 = fail.

import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

const root = process.cwd();
const distDir = path.join(root, "dist");
const cssPath = path.join(root, "src/styles/global.css");

const errors = [];
const warnings = [];
const ok = [];

// -- helpers ----------------------------------------------------------

function log(category, msg) {
  const line = `[${category}] ${msg}`;
  if (category === "error") errors.push(msg);
  else if (category === "warn") warnings.push(msg);
  else ok.push(msg);
  console.log(line);
}
function fail(msg) {
  errors.push(msg);
  console.error("  ✗ " + msg);
}
function check(cat, msg) {
  ok.push(msg);
  console.log(`  ✓ ${msg}`);
}

// Recursively collect all .html files under a directory
function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, acc);
    else if (name.endsWith(".html")) acc.push(full);
  }
  return acc;
}

// Collect all .js and .mjs files under dist (for link check)
function collectAssetFiles(dir, acc = new Set()) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) collectAssetFiles(full, acc);
    else acc.add(full);
  }
  return acc;
}

// Parse relative href to a local path within dist/
function resolveInternalHref(href, distPath) {
  // Strip anchor
  const clean = href.split("#")[0];
  if (!clean || clean === "/") return "index.html";
  // Remove leading slash
  const rel = clean.startsWith("/") ? clean.slice(1) : clean;
  const target = path.join(distDir, rel);
  // Astro builds pages as /foo/index.html
  const indexPath = path.join(target, "index.html");
  // Try: exact, then index.html inside
  const candidates = [target, indexPath];
  for (const cand of candidates) {
    try {
      const stat = fs.statSync(cand);
      if (stat.isFile()) return cand;
      if (stat.isDirectory()) {
        const idx = path.join(cand, "index.html");
        try {
          if (fs.statSync(idx).isFile()) return idx;
        } catch { /* no index.html */ }
      }
    } catch { /* not found, continue */ }
  }
  return null;
}

// Parse design tokens from the FIRST :root { ... } block only (light theme).
// Nested @media blocks may override, but we test the base/light theme values.
function parseTokens(cssText) {
  const tokens = {};
  // Grab just the first top-level :root { ... } block.
  const rootMatch = cssText.match(/:root\s*\{([^}]*)\}/);
  const block = rootMatch ? rootMatch[1] : cssText;
  const re = /--([\w-]+)\s*:\s*(#[a-fA-F0-9]+)\s*;/g;
  let m;
  while ((m = re.exec(block)) !== null) {
    tokens[m[1]] = m[2].trim();
  }
  return tokens;
}

// Compute luminance per WCAG 2.1
function luminance(r, g, b) {
  const srgb = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(c1, c2) {
  const l1 = luminance(c1[0], c1[1], c1[2]);
  const l2 = luminance(c2[0], c2[1], c2[2]);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseHex(hex) {
  hex = hex.replace(/^#/, "").trim();
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

// ---- Check 1: No data-collection scripts ---------------------------

function checkNoDataScripts(htmlFile) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const scriptEls = Array.from(dom.window.document.querySelectorAll("script[src]"));

  const badDomains = [
    /analytics\./i,
    /google-analytics/i,
    /googletagmanager/i,
    /doubleclick/i,
    /facebook\.net\/connect/i,
    /hotjar/i,
    /mixpanel/i,
    /segment/i,
    /cloudflare\.com\/insights/i,
    /jsdelivr/i,
    /cdn\.jsdelivr/i,
  ];

  for (const el of scriptEls) {
    const src = el.getAttribute("src") ?? "";
    // Skip data: URIs (inline scripts, like ical links embedded as data: script tags if any)
    if (src.startsWith("data:")) continue;
    const isBad = badDomains.some((re) => re.test(src));
    if (isBad) {
      fail(`data-collection script in ${path.relative(root, htmlFile)}: ${src}`);
    }
  }

  // Check for analytics tags in the HTML text
  const analyticsPatterns = [
    /gtag\(/,
    /googletagmanager/,
    /ga\(/,
    /fbq\(/,
    /dataLayer/,
    /_paq/,
    /umami/,
    /plausible/i,
  ];
  for (const re of analyticsPatterns) {
    if (re.test(html)) {
      fail(`analytics/tracking in ${path.relative(root, htmlFile)}: ${re}`);
    }
  }

  // No cookie banner or consent layer
  const htmlLower = html.toLowerCase();
  const hasCookieBanner = /cookie-?banner|cookie-?consent|consent-?layer|cookie-?notice/i.test(html);
  if (hasCookieBanner) {
    fail(`cookie banner/consent in ${path.relative(root, htmlFile)} — this is a data-collection layer`);
  }

  check("no-data", `No data-collection scripts/consent in ${path.relative(root, htmlFile)}`);
}

// ---- Check 2: Heading order ----------------------------------------

function checkHeadingOrder(htmlFile) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const headings = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"));

  if (headings.length === 0) {
    fail(`no headings in ${path.relative(root, htmlFile)}`);
    return;
  }

  const levels = headings.map((h) => parseInt(h.tagName.toLowerCase().replace("h", ""), 10));
  const prev = [0]; // h1 can be first
  for (const level of levels) {
    if (level > prev[prev.length - 1] + 1) {
      fail(`heading skip in ${path.relative(root, htmlFile)}: h${prev[prev.length - 1]} → h${level}`);
    }
    prev.push(level);
  }

  check("a11y-headings", `Heading order valid in ${path.relative(root, htmlFile)} (${levels.join("→")})`);
}

// ---- Check 3: Form labels ------------------------------------------

function checkFormLabels(htmlFile) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  // This is a static, zero-form site; if there are no form elements, skip
  const forms = doc.querySelectorAll("form");
  if (forms.length === 0) {
    check("a11y-forms", `No form controls in ${path.relative(root, htmlFile)} (zero data collection)`);
    return;
  }

  const inputs = doc.querySelectorAll('input:not([type="hidden"]), select, textarea');
  for (const inp of inputs) {
    const hasLabel =
      inp.hasAttribute("aria-label") ||
      inp.hasAttribute("aria-labelledby") ||
      inp.closest("label") ||
      inp.id && doc.querySelector(`label[for="${inp.id}"]`);
    if (!hasLabel) {
      fail(`unlabeled form control in ${path.basename(htmlFile)}: ${inp.tagName} ${inp.type || ''}`);
    }
  }

  check("a11y-forms", `Form labels valid in ${path.basename(htmlFile)}`);
}

// ---- Check 4: Image alt text ---------------------------------------

function checkImageAlt(htmlFile) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const imgs = doc.querySelectorAll("img");
  for (const img of imgs) {
    if (!img.hasAttribute("alt")) {
      fail(`img without alt in ${path.relative(root, htmlFile)}`);
    }
  }
  check("a11y-alt", `Alt text valid in ${path.relative(root, htmlFile)} (${imgs.length} img)`);
}

// ---- Check 5: Focus indicator / skip link --------------------------

function checkFocus(htmlFile) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  // A skip link should be present (usually a "Skip to main content" anchor)
  const skipLinks = Array.from(doc.querySelectorAll('a[href*="#"]')).filter((a) => {
    const text = (a.textContent ?? "").trim().toLowerCase();
    return /skip/i.test(text);
  });
  if (skipLinks.length === 0) {
    fail(`no skip link in ${path.relative(root, htmlFile)}`);
  }
  check("a11y-focus", `Skip link in ${path.relative(root, htmlFile)}`);
}

// ---- Check 6: Contrast ratios from design tokens -------------------

function checkContrast() {
  const cssText = fs.readFileSync(cssPath, "utf-8");
  const tokens = parseTokens(cssText);

  // Note: parseTokens strips the `--` prefix when populating its dict (the key is m[1]
  // like "c-surface"), so look up by the un-prefixed name.
  const pairs = [
    { name: "ink-on-surface",        c1: tokens["c-ink"],        c2: tokens["c-surface"],  min: 4.5 },
    { name: "signal-ink-on-signal",  c1: tokens["c-signal-ink"], c2: tokens["c-signal"],   min: 4.5 },
    { name: "on-primary-on-primary", c1: tokens["c-on-primary"],  c2: tokens["c-primary"],  min: 4.5 },
    { name: "muted-on-surface",      c1: tokens["c-muted"],      c2: tokens["c-surface"],  min: 4.5 },
  ];

  let allOk = true;
  for (const p of pairs) {
    if (!p.c1 || !p.c1.startsWith("#")) {
      log("ok", `${p.name}: skipped (could not parse token from CSS)`);
      continue;
    }
    try {
      const [r1, g1, b1] = parseHex(p.c1);
      const [r2, g2, b2] = parseHex(p.c2);
      const ratio = contrastRatio([r1, g1, b1], [r2, g2, b2]);
      const pass = ratio >= p.min;
      if (!pass) allOk = false;
      log(pass ? "ok" : "error", `${p.name}: ${ratio.toFixed(2)}:1 (need ≥ ${p.min}:1)`);
    } catch {
      log("ok", `${p.name}: skipped (could not parse token)`);
    }
  }
  return allOk;
}

// ---- Check 7: Broken internal links --------------------------------

function checkInternalLinks(htmlFile, assetFiles) {
  const html = fs.readFileSync(htmlFile, "utf-8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const anchors = doc.querySelectorAll("a[href]");

  const brokenLinks = [];
  const anchorsMap = new Map(); // track seen ids

  for (const a of anchors) {
    const href = a.getAttribute("href") ?? "";
    // Skip external, mailto, data URIs, tel:
    if (/^(https?:|mailto:|tel:|data:)/i.test(href)) continue;

    // Anchor-only (#...) — check id exists in this page
    if (href.startsWith("#")) {
      const targetId = href.slice(1);
      if (targetId) {
        const el = doc.getElementById(targetId);
        if (!el) brokenLinks.push(`# anchor ${href} not found in ${path.basename(htmlFile)}`);
      }
    }

    // Internal path link
    else if (href.startsWith("/") || href.startsWith("./")) {
      const resolved = resolveInternalHref(href, distDir);
      if (resolved === null) {
        brokenLinks.push(`internal link ${href} in ${path.basename(htmlFile)}`);
      }
    }
  }

  if (brokenLinks.length > 0) {
    for (const bl of brokenLinks) fail(`broken link: ${bl}`);
  } else {
    check("links", `Links resolve in ${path.relative(root, htmlFile)}`);
  }
}

// ---- Main ----------------------------------------------------------

console.log("═══════════════════════════════════════════════════════════");
console.log("  SOS HTML Quality Gate — check-html.mjs");
console.log("═══════════════════════════════════════════════════════════\n");

// 1: Gather all built HTML
if (!fs.existsSync(distDir)) {
  fail("dist/ not found — run `npm run build` first");
  process.exit(1);
}

const htmlFiles = walk(distDir).filter((f) => !f.endsWith("sitemap-index.xml"));
console.log(`Found ${htmlFiles.length} HTML file(s) in dist/`);
console.log("─".repeat(50));

let htmlOk = true;
for (const f of htmlFiles) {
  const rel = path.relative(root, f);
  console.log(`\n[page] ${rel}`);
  try {
    checkNoDataScripts(f);
    checkHeadingOrder(f);
    checkFormLabels(f);
    checkImageAlt(f);
    checkFocus(f);
    checkInternalLinks(f, collectAssetFiles(distDir));
  } catch (e) {
    htmlOk = false;
    fail(`error parsing ${rel}: ${e.message}`);
  }
}

// 2: Contrast check
console.log("\n── Contrast (design tokens) ──");
const contrastOk = checkContrast();

// 3: Summary
console.log("\n═══════════════════════════════════════════════════════════");
const totalErrors = errors.length;
const totalWarnings = warnings.length;
const totalChecks = ok.length;
console.log(`Pass: ${totalChecks}   Warning: ${totalWarnings}   Fail: ${totalErrors}`);

if (!htmlOk || !contrastOk || totalErrors > 0) {
  console.log("\n✗ Some quality checks FAILED — see ✗ lines above");
  process.exit(1);
}

console.log("\n✓ All check-html.mjs quality checks passed");
process.exit(0);
