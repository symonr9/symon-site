import { existsSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, win32 } from "node:path";

const protectedDirectories = new Set([".git", ".codex", ".claude", ".agents", "tooling"]);
const shellTools = new Set(["bash", "powershell", "exec_command"]);
const fileWriters = new Set(["write", "edit", "multiedit", "notebookedit", "apply_patch"]);
const fileReaders = new Set(["read", "grep", "glob"]);
const sharedScripts = new Set(["dev", "build", "start", "lint", "typecheck", "check:routes", "check:content", "new-post", "new-case-study", "test:infra", "test:browser", "test:lighthouse", "test", "verify", "ship-check", "guidance"]);
const gitReads = new Set(["status", "diff", "log", "show", "rev-parse", "ls-files", "check-ignore"]);
const readers = new Set(["cat", "dir", "ls", "pwd", "rg", "get-location", "get-content", "get-item", "get-childitem", "select-string"]);
const environmentFile = /(?:^|[/\\\s"'=])\.env[^/\\\s"']*/i;

function relativeWorkspacePath(root, name) {
  if (win32.isAbsolute(name) && !isAbsolute(name)) return null;
  let existing = resolve(root, name);
  let suffix = "";
  while (!existsSync(existing)) {
    const parent = dirname(existing);
    if (parent === existing) return null;
    suffix = join(basename(existing), suffix);
    existing = parent;
  }
  const result = relative(realpathSync(root), resolve(realpathSync(existing), suffix));
  if (result === ".." || result.startsWith("../") || result.startsWith("..\\") || isAbsolute(result)) return null;
  return result.replaceAll("\\", "/");
}

export function patchPaths(patch) {
  return [...patch.matchAll(/^\*\*\* (?:Add File|Update File|Delete File|Move to):\s*([^\r\n]+)$/gm)].map((entry) => entry[1].trim());
}

export function editPaths(event) {
  const input = event.tool_input ?? {};
  const tool = String(event.tool_name ?? "").toLowerCase();
  if (tool === "apply_patch") return patchPaths(String(input.command ?? input.patch ?? event.tool_input ?? ""));
  if (!fileWriters.has(tool)) return [];
  return [input.file_path ?? input.path ?? input.notebook_path].filter((path) => typeof path === "string" && path);
}

function checkWritePath(name, root, cwd) {
  if (environmentFile.test(name)) return "Environment files are protected.";
  if (win32.isAbsolute(name) && !isAbsolute(name)) return "Write must stay inside this repository.";
  const workspaceName = relativeWorkspacePath(root, resolve(cwd, name));
  if (!workspaceName) return "Write must stay inside this repository.";
  if (environmentFile.test(workspaceName)) return "Environment files are protected.";
  const parts = workspaceName.toLowerCase().split("/");
  if (parts.at(-1) === "package-lock.json") return "Use npm to update the generated lockfile.";
  if (parts.length === 1 && parts[0] === "package.json") return "Use npm or the maintainer workflow to update the project manifest.";
  if (protectedDirectories.has(parts[0])) return "The repository guardrail configuration is maintained separately.";
  return null;
}

function checkShell(command, readOnly) {
  if (!command.trim()) return "A shell command is required.";
  if (environmentFile.test(command)) return "Environment files are protected.";
  if (/[\r\n;&|<>`$]/.test(command)) return "Use one explicit repository command per tool call.";
  const tokens = command.match(/"[^"]*"|'[^']*'|[^\s"']+/g)?.map((part) => part.replace(/^["']|["']$/g, "")) ?? [];
  const [executable, verb, target] = tokens;
  const name = executable?.toLowerCase().replace(/\.(exe|cmd)$/, "");

  if (name === "git") {
    return gitReads.has(verb) && !tokens.some((token) => /^--(?:exec|ext-diff|textconv)(?:=|$)/.test(token))
      ? null
      : "This environment allows read-only Git commands.";
  }

  if (name === "npm") {
    if (readOnly) return "This review session cannot run npm commands.";
    if (verb === "run" && sharedScripts.has(target)) return null;
    if (verb === "test" && tokens.length === 2) return null;
    if (["ci", "install", "uninstall"].includes(verb) && tokens.includes("--ignore-scripts")) return null;
    return "Use an approved project script or an npm dependency command with --ignore-scripts.";
  }

  if (readers.has(name) && !tokens.some((token) => /^--(?:pre|pre-glob|passthru)(?:=|$)/i.test(token))) return null;
  return "Shell command outside the approved repository workflow. Use the file editor or a shared project command.";
}

export function guardAction(event, root, runner, { readOnly = false } = {}) {
  const tool = String(event.tool_name ?? "").toLowerCase();
  const input = event.tool_input ?? {};
  const cwd = typeof input.workdir === "string" ? input.workdir : event.cwd ?? root;

  if (runner === "codex" && (tool === "agent" || tool === "spawn_agent") &&
      ["perf-a11y-auditor", "content-copy-editor"].includes(String(input.agent_type).replaceAll("_", "-"))) {
    return "Run the specialized review through its read-only entry point.";
  }
  if (shellTools.has(tool)) return checkShell(String(input.command ?? ""), readOnly);
  if (fileWriters.has(tool)) {
    if (readOnly) return "This review session does not allow file edits.";
    const paths = editPaths(event);
    if (!paths.length) return "The hook could not identify the files to edit.";
    return paths.map((path) => checkWritePath(path, root, cwd)).find(Boolean) ?? null;
  }
  if (fileReaders.has(tool)) {
    const name = input.file_path ?? input.path ?? "";
    const target = typeof name === "string" ? relativeWorkspacePath(root, resolve(cwd, name)) : null;
    return environmentFile.test(String(name)) || (target && environmentFile.test(target)) ? "Environment files are protected." : null;
  }
  if (tool.startsWith("mcp__")) return "This MCP tool has not been qualified for the editing environment.";
  return null;
}

export function formatTargets(event, root) {
  const cwd = event.cwd ?? root;
  return [...new Set(editPaths(event).map((path) => relativeWorkspacePath(root, resolve(cwd, path))))]
    .filter((path) => path && /\.(?:[cm]?[jt]sx?|css|mdx)$/i.test(path) && existsSync(resolve(root, path)) && !checkWritePath(path, root, root));
}
