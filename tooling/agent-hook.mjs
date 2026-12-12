import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { formatTargets, guardAction } from "./policy.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const runner = process.argv[2];
const readOnlyReview = runner === "codex" && process.env.PORTFOLIO_REVIEW_SESSION === "1";

function response(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    timeout: 120_000,
    windowsHide: true,
    shell: process.platform === "win32" && command === "npm.cmd",
  });
  if (result.status === 0) return null;
  return [result.error?.message, result.stderr, result.stdout].filter(Boolean).join("\n").trim().slice(-5000) || "Check failed.";
}

function nodeTool(relativePath, args) {
  return run(process.execPath, [join(root, relativePath), ...args]);
}

function afterEdit(event) {
  const paths = formatTargets(event, root);
  if (!paths.length) return null;
  const prettier = nodeTool("node_modules/prettier/bin/prettier.cjs", ["--write", "--", ...paths]);
  if (prettier) return `Formatting failed:\n${prettier}`;

  const source = paths.filter((path) => /\.[cm]?[jt]sx?$/i.test(path));
  if (source.length) {
    const lint = nodeTool("node_modules/eslint/bin/eslint.js", ["--fix", "--", ...source]);
    if (lint) return `Changed-file lint failed:\n${lint}`;
  }

  const design = nodeTool("tooling/check.mjs", ["design", ...paths]);
  return design ? `Design checks failed:\n${design}` : null;
}

function handoff(event) {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const checks = readOnlyReview
    ? ["lint", "check:routes"]
    : ["lint", "typecheck", "check:routes"];
  for (const check of checks) {
    const error = run(npm, ["run", check]);
    if (!error) continue;
    const reason = `${check} failed. Fix the issue before reporting completion.\n${error}`;
    if (event.stop_hook_active) {
      response({ continue: false, stopReason: reason });
    } else {
      response({ decision: "block", reason });
    }
    return;
  }
  if (runner === "codex") response({});
}

try {
  if (runner !== "codex" && runner !== "claude") throw new Error("Specify codex or claude.");
  const event = JSON.parse(readFileSync(0, "utf8"));
  switch (event.hook_event_name) {
    case "PreToolUse": {
      const reason = guardAction(event, root, runner, { readOnly: readOnlyReview });
      if (reason) response({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } });
      break;
    }
    case "PostToolUse": {
      const reason = afterEdit(event);
      if (reason) {
        console.error(reason);
        process.exitCode = 2;
      }
      break;
    }
    case "Stop":
      handoff(event);
      break;
    default:
      throw new Error("Unexpected hook event.");
  }
} catch (error) {
  console.error(`Portfolio hook rejected the event: ${error instanceof Error ? error.message : "Unknown error"}`);
  process.exitCode = 2;
}
