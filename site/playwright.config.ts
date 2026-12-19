import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
const outDir = process.env.RENDERER === "dom" ? "dist-dom" : "dist";

export default defineConfig({
  testDir: "./e2e",
  use: { browserName: "chromium", baseURL },
  webServer: {
    command: `bun run preview --outDir ${outDir} --host 127.0.0.1 --port 4173 --strictPort`,
    url: baseURL,
  },
});
