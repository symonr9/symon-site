import { spawnSync } from "node:child_process";

export function runNpm(args, env = process.env) {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error("Run this command through npm.");
  const result = spawnSync(process.execPath, [npm, ...args], { env, stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}
