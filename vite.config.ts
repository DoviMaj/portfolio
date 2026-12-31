import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // react-router.config.ts looks up the file of the 3D code in it.
  build: { manifest: true },
  // The router's plugin needs a running app, which the unit tests don't have.
  plugins: process.env.VITEST ? [] : [reactRouter()],
});
