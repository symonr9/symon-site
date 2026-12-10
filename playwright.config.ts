import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4310";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "phone", use: { viewport: { width: 320, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 960 } } },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 4310",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
