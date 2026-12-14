/* ─── Optional JS obfuscation for the static export ───
   `next build && npm run obfuscate`
   Runs javascript-obfuscator over out/_next/static/**/*.js in place.
   Default build is already minified with no source maps; this only adds an
   extra layer for people who read bundles for sport. */

import fs from "fs";
import path from "path";
import JavaScriptObfuscator from "javascript-obfuscator";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "out");

function walk(dir, acc = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, acc);
    else if (f.isFile() && f.name.endsWith(".js")) acc.push(p);
  }
  return acc;
}

if (!fs.existsSync(outDir)) {
  console.error("[obfuscate] out/ not found — run `npm run build` first.");
  process.exit(1);
}

const files = walk(outDir);
let n = 0;
for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  const res = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.45,
    deadCodeInjection: false,
    debugProtection: false,
    disableConsoleProduction: true,
    identifierNamesGenerator: "hexadecimal",
    numbersToExpressions: true,
    renameGlobals: false,
    selfDefending: false,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 10,
    stringArray: true,
    stringArrayCallsTransform: "recursive",
    stringArrayEncoding: ["base64"],
    stringArrayIndexShift: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayWrappersCount: 2,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 4,
    stringArrayWrappersType: "function",
    stringArrayThreshold: 0.7,
    transformObjectKeys: true,
    unicodeEscapeSequence: false,
  });
  fs.writeFileSync(file, res.getObfuscatedCode(), "utf8");
  n++;
  process.stdout.write(`\r[obfuscate] ${n}/${files.length}`);
}
console.log(`\n[obfuscate] done — ${n} files obfuscated in place.`);
