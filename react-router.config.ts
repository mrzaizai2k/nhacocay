import { join } from "node:path";
import type { Config } from "@react-router/dev/config";
import { writeSeoFiles } from "./scripts/seo-files";

export default {
  // Static site: no Node server in production. Every page is prerendered to HTML.
  // Page loaders run once, at build time, and read the JSON in /content.
  ssr: false,
  // All static routes + a 404 document that nginx serves with a real 404 status.
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), "/404"],
  // No runtime server to answer lazy manifest requests, so ship the route manifest up front.
  routeDiscovery: { mode: "initial" },
  async buildEnd({ reactRouterConfig }) {
    await writeSeoFiles(join(reactRouterConfig.buildDirectory, "client"));
  },
} satisfies Config;
