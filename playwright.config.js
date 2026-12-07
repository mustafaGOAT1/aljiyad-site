import { defineConfig } from "@playwright/test";

const PORT = 4174;
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 2, // low-memory friendly
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    // Installed Google Chrome: no browser download needed.
    channel: "chrome",
  },
  webServer: {
    command: "node scripts/serve.mjs",
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
  },
});
