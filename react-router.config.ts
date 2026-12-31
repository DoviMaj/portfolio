import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  // There is no server: every page is written to a file at build time, so its text is there before any script runs.
  ssr: false,
  prerender: true,
} satisfies Config;
