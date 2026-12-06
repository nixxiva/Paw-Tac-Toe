import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:3210";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: url,
    channel: process.env.PAW_BROWSER_CHANNEL,
  },
  webServer: {
    command: "pnpm start --hostname 127.0.0.1 --port 3210",
    env: { NEXT_TELEMETRY_DISABLED: "1" },
    url,
  },
});
