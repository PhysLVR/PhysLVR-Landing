import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXACT_FILES = new Set([
  ".gitignore",
  ".node-version",
  "README.md",
  "index.html",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "tsconfig.tsbuildinfo",
  "vite.config.ts",
  "vite-plugin-local-cms.ts",
]);

const ALLOWED_PATTERNS = [
  /^\.github\/workflows\/[^/]+\.ya?ml$/,
  /^\.githooks\/(pre-commit|pre-push)$/,
  /^src\/.+/,
  /^public\/.+/,
  /^scripts\/.+/,
  /^content\/README\.md$/,
  /^content\/blog\/_template\.md$/,
  /^content\/blog\/[a-z0-9-]+\.(fa|en)\.(md|html)$/i,
];

const BLOCKED_EXTENSIONS = new Set([
  ".env",
  ".pem",
  ".key",
  ".p12",
  ".pfx",
  ".log",
  ".tmp",
  ".bak",
  ".zip",
  ".rar",
  ".7z",
  ".gz",
]);

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
]);

const SECRET_PATTERNS = [
  { name: "Private key", regex: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: "GitHub token", regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: "Google API key", regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { name: "AWS Access Key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "OpenAI-style key", regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  {
    name: "Hardcoded secret assignment",
    regex: /\b(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|PRIVATE_KEY|DB_PASSWORD)\s*[:=]\s*["'][^"']{8,}["']/,
  },
];

function getTrackedFiles() {
  const out = execSync("git ls-files -z", { cwd: root, encoding: "utf8" });
  return out.split("\0").filter(Boolean);
}

function isAllowedPath(relPath) {
  if (ALLOWED_EXACT_FILES.has(relPath)) return true;
  return ALLOWED_PATTERNS.some((re) => re.test(relPath));
}

const files = getTrackedFiles();
const errors = [];

for (const relPath of files) {
  const ext = path.extname(relPath).toLowerCase();

  if (BLOCKED_EXTENSIONS.has(ext) || relPath.startsWith(".env")) {
    errors.push(`[BLOCKED TYPE] ${relPath}`);
    continue;
  }

  if (!isAllowedPath(relPath)) {
    errors.push(`[NOT IN SITE ALLOWLIST] ${relPath}`);
    continue;
  }

  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) continue;

  const stat = fs.statSync(fullPath);
  if (stat.size > MAX_FILE_BYTES) {
    errors.push(`[TOO LARGE > 5MB] ${relPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
    continue;
  }

  if (BINARY_EXTENSIONS.has(ext) || relPath === "package-lock.json" || relPath === "scripts/verify-push.mjs") {
    continue;
  }

  const content = fs.readFileSync(fullPath, "utf8");

  for (const { name, regex } of SECRET_PATTERNS) {
    if (regex.test(content)) {
      errors.push(`[POSSIBLE SECRET: ${name}] ${relPath}`);
    }
  }

  if (relPath.startsWith("content/blog/") && relPath !== "content/blog/_template.md") {
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (fmMatch && /^\s*draft\s*:\s*true\s*$/im.test(fmMatch[1])) {
      errors.push(`[UNPUBLISHED DRAFT] ${relPath} (draft: true)`);
    }
  }
}

if (errors.length > 0) {
  console.error("\n❌ Push/Commit blocked by site safety guard (scripts/verify-push.mjs):\n");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error(
    "\nOnly approved website source, content, public assets, and build/deploy config files may be committed or pushed.\n"
  );
  process.exit(1);
}

console.log(`✅ Site safety guard passed (${files.length} tracked files verified).`);
