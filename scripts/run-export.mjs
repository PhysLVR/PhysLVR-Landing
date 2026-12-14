/* Runs `next build` with EXPORT=1 so next.config switches to static export mode. */
import { spawnSync } from "child_process";
import path from "path";

const root = path.resolve(import.meta.dirname, "..");

const res = spawnSync("npx", ["next", "build"], {
  cwd: root,
  env: { ...process.env, EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" },
  stdio: "inherit",
  shell: true,
});

process.exit(res.status || 0);
