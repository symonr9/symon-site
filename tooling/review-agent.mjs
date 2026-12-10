import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const roles = {
  audit: "perf-a11y-auditor",
  copy: "content-copy-editor",
};
const role = roles[process.argv[2]];
if (!role) {
  console.error("Usage: node tooling/review-agent.mjs audit|copy [--dry-run]");
  process.exit(2);
}

const command = process.platform === "win32" ? "codex.exe" : "codex";
const args = [
  "exec",
  "--sandbox",
  "read-only",
  "-c",
  'approval_policy="never"',
  `Act as the ${role}. Read tooling/agent-roles.md and .codex/agents/${role}.toml. Review the current changes and report findings without editing the project.`,
];

if (process.argv[3] === "--dry-run") {
  console.log(JSON.stringify({ command, args }));
} else {
  const result = spawnSync(command, args, {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, PORTFOLIO_REVIEW_SESSION: "1" },
    stdio: "inherit",
  });
  if (result.error) console.error(result.error.message);
  process.exitCode = result.status ?? 1;
}
