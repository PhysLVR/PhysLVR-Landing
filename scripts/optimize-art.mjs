import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { processGalleryImage } from "./art-processor.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const artDir = path.join(rootDir, "public/art");
const artJsonPath = path.join(artDir, "data.json");

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function main() {
  if (!fs.existsSync(artJsonPath)) {
    console.log("No public/art/data.json found.");
    return;
  }

  const items = JSON.parse(fs.readFileSync(artJsonPath, "utf8"));
  if (!Array.isArray(items) || items.length === 0) {
    console.log("Gallery is empty.");
    return;
  }

  let updated = 0;

  for (const item of items) {
    if (typeof item.src !== "string" || !item.src.startsWith("/art/")) continue;
    const ext = path.extname(item.src).toLowerCase();
    if (ext === ".svg" || ext === ".webp") {
      console.log(`Skipping ${item.src} (already ${ext})`);
      continue;
    }

    const oldPath = path.join(rootDir, "public", item.src);
    if (!fs.existsSync(oldPath)) {
      console.warn(`Missing file: ${oldPath}`);
      continue;
    }

    const inputBuffer = fs.readFileSync(oldPath);
    const result = await processGalleryImage(inputBuffer, {
      rootDir,
      kind: item.kind || "photo",
    });

    const baseName = path.basename(item.src, ext);
    const newRelSrc = `/art/${baseName}${result.ext}`;
    const newPath = path.join(rootDir, "public", newRelSrc);

    fs.writeFileSync(newPath, result.buffer);
    if (newPath !== oldPath && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }

    item.src = newRelSrc;
    updated += 1;

    const savedPct = Math.round((1 - result.finalBytes / result.originalBytes) * 100);
    console.log(
      `✓ ${baseName}${ext} -> ${baseName}${result.ext} | ${formatKB(result.originalBytes)} -> ${formatKB(
        result.finalBytes
      )} (-${savedPct}%, q=${result.qualityUsed}, ${result.width}x${result.height})`
    );
  }

  if (updated > 0) {
    fs.writeFileSync(artJsonPath, JSON.stringify(items, null, 2) + "\n", "utf8");
    console.log(`\nUpdated ${updated} gallery item(s) in public/art/data.json.`);
  } else {
    console.log("\nNo items needed optimization.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
