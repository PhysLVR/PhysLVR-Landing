/* ─── studio-stash ───
   `node scripts/studio-stash.mjs pre`  → moves src/app/api & src/app/studio to .studio-stash/
   `node scripts/studio-stash.mjs post` → restores them
   `npm run build` runs pre before `next build` and post after, so the static
   export never contains the local-only studio page or its API endpoints. */

import fs from "fs";
import path from "path";

const root = path.resolve(import.meta.dirname, "..");
const srcApp = path.join(root, "src", "app");
const stash = path.join(root, ".studio-stash");

const targets = ["api", "studio"];

const cmd = process.argv[2];

if (cmd === "pre") {
  fs.rmSync(stash, { recursive: true, force: true });
  fs.mkdirSync(stash, { recursive: true });
  let moved = 0;
  for (const t of targets) {
    const from = path.join(srcApp, t);
    if (fs.existsSync(from)) {
      fs.renameSync(from, path.join(stash, t));
      moved++;
    }
  }
  console.log(`[studio-stash] pre: moved ${moved} folder(s) out of the build.`);
} else if (cmd === "post") {
  let restored = 0;
  for (const t of targets) {
    const from = path.join(stash, t);
    if (fs.existsSync(from)) {
      fs.renameSync(from, path.join(srcApp, t));
      restored++;
    }
  }
  fs.rmSync(stash, { recursive: true, force: true });
  console.log(`[studio-stash] post: restored ${restored} folder(s).`);
} else {
  console.error("usage: node scripts/studio-stash.mjs <pre|post>");
  process.exit(1);
}
