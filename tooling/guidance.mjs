import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const manifestPath = resolve(root, "node_modules/modern-web-guidance/package.json");
const { bin } = JSON.parse(readFileSync(manifestPath, "utf8"));
const script = resolve(dirname(manifestPath), typeof bin === "string" ? bin : bin["modern-web-guidance"]);
const result = spawnSync(process.execPath, [script, ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, DISABLE_TELEMETRY: "1" },
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
