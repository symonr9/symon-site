import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";

const baseURL = "http://127.0.0.1:4310";
const devURL = "http://127.0.0.1:4312";
const blogDirectory = resolve("tests/fixtures/blog");
const testEnvironment = { PORTFOLIO_BLOG_DIR: blogDirectory, PORTFOLIO_TEST_BUILD: "1" };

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
  webServer: [
    {
      command: "npm run build && npm run start -- --port 4310",
      env: { ...testEnvironment, PORTFOLIO_SITE_URL: baseURL },
      url: baseURL,
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: "npm run dev -- --port 4312",
      env: { ...testEnvironment, PORTFOLIO_SITE_URL: devURL },
      url: devURL,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
