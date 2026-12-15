import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const CURSORS_DIR = path.resolve("src/assets/cursors");
const BASE_SIZE = 24;
const SCALES = [1, 2, 3];

const svgFiles = fs
  .readdirSync(CURSORS_DIR)
  .filter((file) => file.endsWith(".svg"));

for (const file of svgFiles) {
  const name = file.replace(/\.svg$/, "");
  const inputPath = path.join(CURSORS_DIR, file);
  const svgBuffer = fs.readFileSync(inputPath);

  for (const scale of SCALES) {
    const size = BASE_SIZE * scale;
    const density = 72 * scale * 2; // 2x supersampled rasterization
    const outPath = path.join(CURSORS_DIR, `${name}@${scale}x.png`);

    await sharp(svgBuffer, { density })
      .resize(size, size, { kernel: sharp.kernel.lanczos3 })
      .png({ compressionLevel: 9 })
      .toFile(outPath);
  }
}

console.log(`Generated @1x/@2x/@3x PNG cursors for ${svgFiles.length} SVGs.`);
