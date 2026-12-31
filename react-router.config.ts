import { copyFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Config } from "@react-router/dev/config";
import type { Manifest } from "vite";

const ISLAND_SCENE = "src/island/scene/island.ts";

/**
 * Lets the browser fetch the 3D code together with the page. By itself it would only learn of it once React runs, and
 * the island would show later.
 */
async function preloadIsland(files: string) {
  const manifest = JSON.parse(await readFile(join(files, ".vite/manifest.json"), "utf8")) as Manifest;
  const scene = manifest[ISLAND_SCENE];
  if (!scene) throw new Error(`The build has no ${ISLAND_SCENE}`);
  const page = join(files, "index.html");
  const html = await readFile(page, "utf8");
  // Low, so that the words and the first picture don't wait for it.
  const preload = `<link rel="modulepreload" fetchpriority="low" href="/${scene.file}"/>`;
  await writeFile(page, html.replace("</head>", `${preload}</head>`));
}

export default {
  appDirectory: "src",
  // There is no server: every page is written to a file at build time, so its text is there before any script runs.
  ssr: false,
  prerender: true,
  async buildEnd({ reactRouterConfig }) {
    const files = join(reactRouterConfig.buildDirectory, "client");
    // Vercel answers with 404.html where there is no page. The empty page of the router then shows "not found".
    await copyFile(join(files, "__spa-fallback.html"), join(files, "404.html"));
    await preloadIsland(files);
  },
} satisfies Config;
