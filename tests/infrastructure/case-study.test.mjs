import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));

test("the case-study scaffold stays local, preserves existing drafts, and validates its evidence fields", (t) => {
  const parent = tmpdir();
  const directory = mkdtempSync(join(parent, "symon-case-test-"));
  t.after(() => {
    assert.match(relative(parent, directory), /^symon-case-test-[^/\\]+$/);
    rmSync(directory, { recursive: true, force: true });
  });
  const run = (...args) => spawnSync(process.execPath, [join(root, "tooling/case-study.mjs"), ...args], {
    cwd: root,
    env: { ...process.env, PORTFOLIO_CASE_STUDY_DIR: directory },
    encoding: "utf8",
    timeout: 10_000,
  });
  const created = run("Sample App");
  assert.equal(created.status, 0, created.stderr);
  const path = join(directory, "sample-app.md");
  const draft = readFileSync(path, "utf8");
  assert.match(draft, /summary: ""/);
  assert.equal(run("Sample App").status, 1);
  assert.equal(readFileSync(path, "utf8"), draft);
  assert.equal(run("Kwento Time").status, 1);
  assert.equal(run("--check", "sample-app").status, 1);

  copyFileSync(join(root, "tests/fixtures/blog/posts/published-diagram.png"), join(directory, "diagram.png"));
  const filled = `---
title: Sample App
summary: A brief description
projectUrl: https://example.com/project
shareTitle: Sample App case study
shareDescription: One decision from the example app
heroImage:
  path: ./diagram.png
  alt: A diagram with two colored bars
  width: 216
  height: 96
  sizes: "(max-width: 640px) 100vw, 640px"
---
`;
  writeFileSync(path, filled);
  const valid = run("--check", "sample-app");
  assert.equal(valid.status, 0, valid.stderr);
  writeFileSync(path, filled.replace("width: 216", "width: 1200").replace("https://example.com/project", "javascript:alert(1)"));
  const invalid = run("--check", "sample-app");
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /absolute HTTP or HTTPS/);
  assert.match(invalid.stderr, /216 × 96/);
});
