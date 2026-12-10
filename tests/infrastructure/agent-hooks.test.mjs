import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkDesign, checkRoutes } from "../../tooling/check.mjs";

const project = fileURLToPath(new URL("../..", import.meta.url));

function sandbox(t) {
  const parent = tmpdir();
  const fixture = mkdtempSync(join(parent, "symon-guardrail-"));
  t.after(() => {
    assert.match(relative(parent, fixture), /^symon-guardrail-[^/\\]+$/);
    rmSync(fixture, { recursive: true, force: true });
  });
  mkdirSync(join(fixture, "tooling"));
  mkdirSync(join(fixture, "app"));
  for (const file of ["agent-hook.mjs", "policy.mjs", "check.mjs"]) {
    copyFileSync(join(project, "tooling", file), join(fixture, "tooling", file));
  }
  symlinkSync(join(project, "node_modules"), join(fixture, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  return fixture;
}

function hook(runner, event, cwd = project, env = process.env) {
  return spawnSync(process.execPath, [join(cwd, "tooling/agent-hook.mjs"), runner], {
    input: JSON.stringify({ cwd, ...event }), cwd, env, encoding: "utf8", timeout: 40_000,
  });
}

function patch(path) {
  return `*** Begin Patch\n*** Update File: ${path}\n@@\n-old\n+new\n*** End Patch`;
}

for (const runner of ["codex", "claude"]) {
  test(`${runner} preflight blocks protected access and permits routine work`, (t) => {
    const root = sandbox(t);
    const fileTool = runner === "codex" ? "apply_patch" : "Edit";
    const file = (path) => runner === "codex" ? { command: patch(path) } : { file_path: path };

    for (const [tool_name, tool_input, reason] of [
      ["Bash", { command: "cat .env.test-fixture" }, /Environment files/],
      ["Read", { file_path: "app/.env.example" }, /Environment files/],
      [fileTool, file("app/.env.local"), /Environment files/],
      [fileTool, file("package-lock.json"), /Use npm/],
      [fileTool, file("package.json"), /update the project manifest/],
      [fileTool, file("tooling/policy.mjs"), /maintained separately/],
      [fileTool, file("../outside.tsx"), /inside this repository/],
      ["Bash", { command: "git clean -fd" }, /read-only Git/],
      ["Bash", { command: "Remove-Item -Recurse fixture" }, /outside the approved/],
      ["Bash", { command: "Get-Content README.md; Get-ChildItem" }, /one explicit/],
    ]) {
      const result = hook(runner, { hook_event_name: "PreToolUse", tool_name, tool_input }, root);
      assert.equal(result.status, 0, result.stderr);
      const response = JSON.parse(result.stdout).hookSpecificOutput;
      assert.equal(response.permissionDecision, "deny");
      assert.match(response.permissionDecisionReason, reason);
    }

    for (const [tool_name, tool_input] of [
      [fileTool, file("app/page.tsx")],
      ["Read", { file_path: "CONTEXT.md" }],
      ["Bash", { command: "npm install --ignore-scripts --package-lock-only" }],
      ["Bash", { command: "npm run typecheck" }],
      ["Bash", { command: "git status --short" }],
    ]) {
      const result = hook(runner, { hook_event_name: "PreToolUse", tool_name, tool_input }, root);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout, "");
    }

    if (runner === "codex") {
      const reviewEnv = { ...process.env, PORTFOLIO_REVIEW_SESSION: "1" };
      for (const [tool_name, tool_input] of [
        [fileTool, file("app/page.tsx")],
        ["Bash", { command: "npm install --ignore-scripts --package-lock-only" }],
      ]) {
        const result = hook(runner, { hook_event_name: "PreToolUse", tool_name, tool_input }, root, reviewEnv);
        assert.equal(result.status, 0, result.stderr);
        assert.match(JSON.parse(result.stdout).hookSpecificOutput.permissionDecisionReason, /review session/);
      }
    }
  });

  test(`${runner} post-edit really formats a changed file and ignores untouched files`, (t) => {
    const root = sandbox(t);
    const changed = join(root, "app", "changed.css");
    const untouched = join(root, "app", "untouched.css");
    const unformatted = ".fixture{display:block}";
    writeFileSync(changed, unformatted);
    writeFileSync(untouched, unformatted);
    const result = hook(runner, {
      hook_event_name: "PostToolUse",
      tool_name: runner === "codex" ? "apply_patch" : "Edit",
      tool_input: runner === "codex" ? { command: patch("app/changed.css") } : { file_path: changed },
    }, root);
    assert.equal(result.status, 0, result.stderr);
    assert.match(readFileSync(changed, "utf8"), /display: block;/);
    assert.equal(readFileSync(untouched, "utf8"), unformatted);
  });

  test(`${runner} handoff runs real subprocesses and reports a seeded failure`, (t) => {
    const root = sandbox(t);
    const runChecks = (typecheck) => writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: {
      lint: "node -e \"process.exit(0)\"",
      typecheck,
      "check:routes": "node -e \"process.exit(0)\"",
    } }));
    runChecks("node -e \"console.error('fixture type error'); process.exit(3)\"");
    const blocked = hook(runner, { hook_event_name: "Stop" }, root);
    assert.equal(blocked.status, 0, blocked.stderr);
    const failure = JSON.parse(blocked.stdout);
    assert.equal(failure.decision, "block");
    assert.match(failure.reason, /typecheck failed[\s\S]+fixture type error/);

    const repeated = JSON.parse(hook(runner, { hook_event_name: "Stop", stop_hook_active: true }, root).stdout);
    assert.equal(repeated.continue, false);
    assert.match(repeated.stopReason, /fixture type error/);

    if (runner === "codex") {
      const review = hook(runner, { hook_event_name: "Stop" }, root, { ...process.env, PORTFOLIO_REVIEW_SESSION: "1" });
      assert.equal(review.status, 0, review.stderr);
      assert.deepEqual(JSON.parse(review.stdout), {});
    }

    runChecks("node -e \"process.exit(0)\"");
    const passed = hook(runner, { hook_event_name: "Stop" }, root);
    assert.equal(passed.status, 0, passed.stderr);
    assert.equal(passed.stdout.trim(), runner === "codex" ? "{}" : "");
  });
}

test("route and design checks reject invalid fixtures and accept the corrected route", (t) => {
  const root = sandbox(t);
  const page = join(root, "app", "page.tsx");
  writeFileSync(page, `'use client'; export default function Page() { return <a className="w-[347px] text-[#fff]" href="/missing">Work</a> }`);
  assert.equal(checkDesign(root).length, 2);
  assert.match(checkRoutes(root).join("\n"), /add route metadata/);
  assert.match(checkRoutes(root).join("\n"), /internal route does not exist/);
  writeFileSync(page, `export function generateMetadata() {return {title:'Fixture'}} export default function Page() {return <a className="text-ink" href="#abc" id="abc">Home</a>}`);
  assert.deepEqual(checkDesign(root), []);
  assert.deepEqual(checkRoutes(root), []);
});
