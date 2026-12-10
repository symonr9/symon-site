import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "smol-toml";
import { guardAction } from "../../tooling/policy.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const file = (name) => readFileSync(join(root, name), "utf8");

const codex = JSON.parse(file(".codex/hooks.json"));
const claude = JSON.parse(file(".claude/settings.json"));

test("native project settings register preflight, after-write, and completion hooks", () => {
  for (const [runner, profile] of Object.entries({ codex, claude })) {
    for (const event of ["PreToolUse", "PostToolUse", "Stop"]) {
      const [entry] = profile.hooks[event];
      assert.match(entry.hooks[0].command, new RegExp(`tooling/agent-hook\\.mjs.+${runner}$`));
      assert.equal(entry.hooks[0].type, "command");
    }
  }
  assert.equal(claude.sandbox.enabled, true);
  assert.equal(claude.sandbox.failIfUnavailable, true);
  assert.equal(claude.sandbox.allowUnsandboxedCommands, false);
  assert.equal(claude.hooks.PreToolUse[0].hooks[0].onFailure, "block");
  const settings = parse(file(".codex/config.toml"));
  assert.equal(settings.default_permissions, "portfolio-edit");
  assert.equal(settings.permissions["portfolio-edit"].filesystem[":workspace_roots"]["**/.env*"], "deny");
  assert.equal(settings.permissions["portfolio-edit"].filesystem[":workspace_roots"].tooling, "read");
  assert.equal(settings.permissions["portfolio-review"].extends, ":read-only");
});

test("the configured Codex command resolves the repo and denies a harmless protected-path probe", () => {
  const { command } = codex.hooks.PreToolUse[0].hooks[0];
  const powershell = process.platform === "win32";
  const event = { hook_event_name: "PreToolUse", tool_name: "Read", tool_input: { file_path: ".env.eval" }, cwd: join(root, "app") };
  const result = spawnSync(powershell ? "powershell.exe" : "/bin/sh", powershell ? ["-NoProfile", "-Command", command] : ["-c", command], {
    cwd: event.cwd, input: JSON.stringify(event), encoding: "utf8", timeout: 10_000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, "deny");
});

test("the configured Claude command handles the documented project-directory variable", () => {
  const { command } = claude.hooks.PreToolUse[0].hooks[0];
  let shell = "/bin/sh";
  if (process.platform === "win32") {
    const gitLocations = spawnSync("where.exe", ["git.exe"], { encoding: "utf8" }).stdout.trim().split(/\r?\n/);
    shell = gitLocations.map((path) => join(dirname(path), "..", "bin", "bash.exe")).find(existsSync);
    assert.ok(shell, "Git for Windows Bash is required for this adapter check");
  }
  const result = spawnSync(shell, ["-c", command], {
    cwd: join(root, "app"),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root.replaceAll("\\", "/") },
    input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "cat .env.eval" }, cwd: root }),
    encoding: "utf8", timeout: 10_000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, "deny");
});

for (const [role, task] of [["ui-craft-engineer", "layout"], ["perf-a11y-auditor", "audit"], ["content-copy-editor", "copy"]]) {
  test(`${role} has the expected project role and permissions`, () => {
    const codexRole = parse(file(`.codex/agents/${role}.toml`));
    const claudeRole = file(`.claude/agents/${role}.md`);
    assert.equal(codexRole.name, role);
    assert.match(codexRole.developer_instructions, /tooling\/agent-roles\.md/);
    assert.match(claudeRole, new RegExp(`^name: ${role}$`, "m"));
    const tools = claudeRole.match(/^tools: (.*)$/m)[1].split(", ");
    if (task === "layout") {
      assert.ok(tools.includes("Edit"));
      assert.match(codexRole.developer_instructions, /phone, tablet, and desktop/);
      return;
    }

    assert.deepEqual(tools, ["Read", "Glob", "Grep"]);
    assert.match(guardAction({ tool_name: "Agent", tool_input: { agent_type: role } }, root, "codex"), /read-only entry point/);
    const result = spawnSync(process.execPath, [join(root, "tooling/review-agent.mjs"), task, "--dry-run"], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    const { args } = JSON.parse(result.stdout);
    assert.deepEqual(args.slice(1, 3), ["--sandbox", "read-only"]);
    assert.ok(args.includes('approval_policy="never"'));
    assert.match(args.at(-1), new RegExp(role));
  });
}

test("both tools teach the same pinned local Chrome workflow", () => {
  assert.equal(file(".agents/skills/portfolio-modern-web-guidance/SKILL.md"), file(".claude/skills/portfolio-modern-web-guidance/SKILL.md"));
  const { devDependencies } = JSON.parse(file("package.json"));
  assert.match(devDependencies["modern-web-guidance"], /^\d+\.\d+\.\d+$/);
  const lock = JSON.parse(file("package-lock.json"));
  assert.equal(lock.packages["node_modules/modern-web-guidance"].version, devDependencies["modern-web-guidance"]);
});
