import { defineConfig, devices } from "@playwright/test";

// Not 3000, so a running dev server is never mistaken for the production build.
const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { ...devices["Desktop Chrome"], baseURL },
  webServer: {
    command: "pnpm start --port 3100",
    url: baseURL,
  },
});
