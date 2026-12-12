import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";
import { runNpm } from "./run-npm.mjs";

const require = createRequire(import.meta.url);
const config = require("../lighthouserc.json").ci;
const categories = ["performance", "accessibility", "seo"];
const windowsChrome = process.platform === "win32" && process.env.ProgramFiles
  ? join(process.env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe")
  : undefined;
const chrome = process.env.CHROME_PATH ||
  [windowsChrome, chromium.executablePath()].find((path) => path && existsSync(path));

function summarize() {
  const manifest = JSON.parse(readFileSync("test-results/lighthouse/manifest.json", "utf8"));
  const rows = ["| Route | Performance | Accessibility | SEO |", "| --- | ---: | ---: | ---: |"];
  let passed = true;
  for (const url of config.collect.url) {
    const runs = manifest.filter((entry) => entry.url === url);
    const route = new URL(url).pathname;
    if (runs.length !== config.collect.numberOfRuns) {
      console.error(`Expected ${config.collect.numberOfRuns} Lighthouse runs for ${route}; found ${runs.length}.`);
      passed = false;
      continue;
    }
    const scores = categories.map((category) => {
      const values = runs.map((run) => run.summary[category]);
      if (values.some((score) => typeof score !== "number" || !Number.isFinite(score))) return null;
      return Math.min(...values);
    });
    passed &&= scores.every((score, index) =>
      score !== null && score >= config.assert.assertions[`categories:${categories[index]}`][1].minScore,
    );
    rows.push(`| ${route} | ${scores.map((score) => score === null ? "Missing" : Math.round(score * 100)).join(" | ")} |`);
  }
  const report = `Lighthouse mobile scores · lowest of ${config.collect.numberOfRuns} runs per route\n\n${rows.join("\n")}\n`;
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${report}\n`);
  return passed;
}

function run() {
  if (!chrome || !existsSync(chrome)) throw new Error("Install Chromium with npx playwright install chromium or set CHROME_PATH to Chrome.");
  const env = {
    ...process.env,
    CHROME_PATH: chrome,
    PORTFOLIO_TEST_BUILD: "1",
    PORTFOLIO_LIGHTHOUSE: "1",
    PORTFOLIO_BLOG_DIR: resolve("tests/fixtures/blog"),
    PORTFOLIO_SITE_URL: new URL(config.collect.url[0]).origin,
  };
  delete env.LHCITEST_MOCK_LHR;
  const build = runNpm(["run", "build"], env);
  if (build !== 0) return build;
  const cli = require.resolve("@lhci/cli/src/cli.js");
  const audit = spawnSync(process.execPath, [cli, "autorun", "--config=lighthouserc.json", "--fail-on-upload-failure"], {
    env,
    stdio: "inherit",
  });
  if (audit.error) throw audit.error;
  if (audit.status !== 0) return audit.status ?? 1;
  return summarize() ? 0 : 1;
}

try {
  process.exitCode = run();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Lighthouse checks failed.");
  process.exitCode = 1;
}
