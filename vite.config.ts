import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // Fonts are referenced from CSS; never inline them as base64.
    assetsInlineLimit: (file) => (file.endsWith(".woff2") ? false : undefined),
  },
});
