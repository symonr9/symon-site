import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { runNpm } from "./run-npm.mjs";

const require = createRequire(import.meta.url);
const auditedRoutes = require("../lighthouserc.json").ci.collect.url.map((url) => new URL(url).pathname);

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function changedPaths(base) {
  const commit = git("rev-parse", "--verify", "--end-of-options", `${base}^{commit}`).trim();
  return new Set([
    ...git("diff", "--name-only", "-z", `${commit}...HEAD`, "--").split("\0"),
    ...git("diff", "--name-only", "-z", "HEAD", "--").split("\0"),
    ...git("ls-files", "--others", "--exclude-standard", "-z").split("\0"),
  ].filter(Boolean));
}

function reportRoutes(paths) {
  const affected = new Set();
  for (const path of paths) {
    if (/^(app\/(ui\/|assets\/|layout\.tsx|globals\.css|not-found\.tsx)|next\.config\.ts|package(-lock)?\.json)/.test(path)) {
      for (const route of auditedRoutes) affected.add(route);
    }
    if (path === "app/page.tsx") affected.add("/");
    if (path.startsWith("app/work/")) affected.add("/work");
    if (path.startsWith("app/experience/")) affected.add("/experience");
    if (path.startsWith("app/resume.pdf/")) affected.add("/resume.pdf");
    if (path.startsWith("app/projects/") || path === "app/kwento-time.ts") affected.add("/projects/kwento-time");
    if (path.startsWith("app/blog/") || /^content\/(blog\.mjs|posts\/)/.test(path)) {
      for (const route of ["/", "/blog", "/blog/[slug]", "/sitemap.xml"]) affected.add(route);
    }
    if (path.startsWith("app/blog/preview/")) affected.add("/blog/preview/[slug]");
    if (path.startsWith("app/blog/media/")) affected.add("/blog/media/[collection]/[file]");
    if (path === "app/sitemap.ts") affected.add("/sitemap.xml");
  }
  console.log(`Routes affected by this diff: ${[...affected].sort().join(", ") || "none identified"}`);
  console.log(`Lighthouse routes: ${auditedRoutes.join(", ")}`);
}

function shipCheck() {
  const { values } = parseArgs({ options: { base: { type: "string" } } });
  const base = values.base ?? (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : "origin/main");
  console.log(`Comparing changes with ${base}`);
  reportRoutes(changedPaths(base));

  for (const check of ["verify", "test:lighthouse"]) {
    const result = runNpm(["run", check]);
    if (result !== 0) {
      console.error(`Ship check failed during npm run ${check}.`);
      return result;
    }
  }
  console.log("Ship check passed.");
  return 0;
}

try {
  process.exitCode = shipCheck();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Ship check failed.");
  process.exitCode = 1;
}
