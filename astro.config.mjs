// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Static, deployment-agnostic build. No SSR, no runtime, no data collection.
// The same `dist/` artifact deploys to Cloudflare Pages, Netlify, GitHub Pages, or any static host.
const config = defineConfig({
  site: "https://sos-som.ca",
  output: "static",
  integrations: [
    sitemap({
      // Deployment-agnostic: sitemap is generated but harmless for any host.
      i18n: undefined,
    }),
  ],
  // PostCSS config (postcss.config.mjs) is picked up automatically by Astro.
  //
  // Events are org-editable Markdown frontmatter files in src/content/events/*.md,
  // loaded by a content-layer glob loader. The loader reads its own `base` folder
  // (src/content/events), so `legacy.collections` must stay FALSE: when legacy mode
  // is on, the glob() loader refuses to load anything under src/content/. With legacy
  // off, the loader stores each event's parsed frontmatter in the data store, and
  // getCollection() reads custom-loader collections directly from that store.
});

export default config;
