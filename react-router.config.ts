import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  // There is no server: every page is written to a file at build time, so its text is there before any script runs.
  ssr: false,
  prerender: true,
  async buildEnd({ reactRouterConfig }) {
    const files = join(reactRouterConfig.buildDirectory, "client");
    // Vercel answers with 404.html where there is no page. The empty page of the router then shows "not found".
    await copyFile(join(files, "__spa-fallback.html"), join(files, "404.html"));
  },
} satisfies Config;
