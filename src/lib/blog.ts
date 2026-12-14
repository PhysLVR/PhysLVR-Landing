import { renderMarkdownWithMath } from "./markdown";
import type { BlogKind, BlogPost, Lang } from "./types";

const rawFiles = import.meta.glob("/content/blog/*.{md,html}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function normalizeKind(val: unknown): BlogKind {
  if (val === "note" || val === "poem") return val;
  return "article";
}

function parseFrontmatter(raw: string): { meta: Record<string, string | string[]>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      meta[key] = val
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      meta[key] = val.replace(/^["']|["']$/g, "");
    }
  }
  return { meta, body: m[2] };
}

function estimateReadingTime(text: string): number {
  const plain = text.replace(/<[^>]+>/g, " ").replace(/[#*`>\-_[\]()]/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function getAllPosts(): BlogPost[] {
  const posts: BlogPost[] = [];

  for (const [filePath, raw] of Object.entries(rawFiles)) {
    const fileName = filePath.split("/").pop() || "";
    if (fileName.startsWith("_")) continue;

    const match = fileName.match(/^([a-z0-9-]+)\.(fa|en)\.(md|html)$/i);
    if (!match) continue;

    const [, slug, langRaw, formatRaw] = match;
    const lang = langRaw.toLowerCase() as Lang;
    const format = formatRaw.toLowerCase() as "md" | "html";

    if (format === "html") {
      const metaMatch = raw.match(/^<!--META\s*(\{[\s\S]*?\})\s*-->\r?\n?([\s\S]*)$/);
      let meta: Record<string, string> = {};
      let body = raw;
      if (metaMatch) {
        try {
          meta = JSON.parse(metaMatch[1]);
          body = metaMatch[2];
        } catch {
          body = raw;
        }
      }
      const tags = (meta.tags || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      posts.push({
        slug,
        lang,
        format,
        kind: normalizeKind(meta.kind),
        title: meta.title || slug,
        date: meta.date || "",
        tags,
        excerpt: meta.excerpt || "",
        cover: meta.cover || undefined,
        html: body,
        rawBody: body,
        readingTimeMin: estimateReadingTime(body),
      });
    } else {
      const { meta, body } = parseFrontmatter(raw);
      const tags = Array.isArray(meta.tags)
        ? meta.tags
        : typeof meta.tags === "string"
        ? meta.tags.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      const html = renderMarkdownWithMath(body);
      posts.push({
        slug,
        lang,
        format,
        kind: normalizeKind(meta.kind),
        title: typeof meta.title === "string" ? meta.title : slug,
        date: typeof meta.date === "string" ? meta.date : "",
        tags,
        excerpt: typeof meta.excerpt === "string" ? meta.excerpt : "",
        cover: typeof meta.cover === "string" && meta.cover ? meta.cover : undefined,
        html,
        rawBody: body,
        readingTimeMin: estimateReadingTime(body),
      });
    }
  }

  return posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
