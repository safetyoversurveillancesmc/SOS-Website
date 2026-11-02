import { defineConfig } from "vitest/config";

// Keep the gate fast: only unit-render the pure lib seams (mailto / icas / meeting
// derivation) here. The HTML/quality gate (build + a11y + broken links + rendered-href
// assertions) lives in scripts/check-html.mjs and runs after `astro build`.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
