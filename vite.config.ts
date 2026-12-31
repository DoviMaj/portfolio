import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // The router's plugin needs a running app, which the unit tests don't have.
  plugins: process.env.VITEST ? [] : [reactRouter()],
});
