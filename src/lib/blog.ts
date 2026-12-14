/* ─── Blog content pipeline (server-side) ───
   content/blog/<slug>.<lang>.<md|html>
   - md   → optional frontmatter (--- title/tags/excerpt/date ---) + Markdown body
   - html → optional `<!--META {json}-->` first comment + raw HTML body
   Files starting with `_` are templates/drafts and never published. */

import fs from "fs";
import path from "path";
import { marked } from "marked";
import type { Lang } from "@/lib/dict";

export type PostMeta = {
  slug: string;
  lang: Lang;
  title: string;
  tags: string[];
  excerpt?: string;
  date?: string;
  format: "md" | "html";
};

export type Post = PostMeta & { html: string; langs: Lang[] };

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

marked.setOptions({ gfm: true, breaks: false });

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  if (!raw.startsWith("---")) return { meta: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { meta: {}, body: raw };
  const head = raw.slice(4, end);
  const body = raw.slice(raw.indexOf("\n", end + 4) + 1);
  const meta: Record<string, string> = {};
  for (const line of head.split("\n")) {
    const m = line.match(/^(\w[\w-]*):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return { meta, body };
}

function parseHtmlMeta(raw: string): { meta: Record<string, string>; body: string } {
  const m = raw.match(/^\s*<!--META\s*([\s\S]*?)-->/);
  if (!m) return { meta: {}, body: raw };
  try {
    return { meta: JSON.parse(m[1]), body: raw.replace(m[0], "") };
  } catch {
    return { meta: {}, body: raw };
  }
}

function toMeta(file: string): { slug: string; lang: Lang; format: "md" | "html" } | null {
  const m = file.match(/^(.+)\.(fa|en)\.(md|html)$/);
  if (!m) return null;
  return { slug: m[1], lang: m[2] as Lang, format: m[3] as "md" | "html" };
}

export function listPosts(): PostMeta[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(BLOG_DIR);
  } catch {
    return [];
  }
  const posts: PostMeta[] = [];
  for (const f of files) {
    if (f.startsWith("_")) continue;
    const id = toMeta(f);
    if (!id) continue;
    const raw = fs.readFileSync(path.join(BLOG_DIR, f), "utf8");
    const { meta } = id.format === "md" ? parseFrontmatter(raw) : parseHtmlMeta(raw);
    posts.push({
      slug: id.slug,
      lang: id.lang,
      format: id.format,
      title: meta.title || id.slug,
      tags: meta.tags ? meta.tags.split(",").map((s) => s.trim()).filter(Boolean) : [],
      excerpt: meta.excerpt,
      date: meta.date,
    });
  }
  return posts.sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.slug.localeCompare(a.slug));
}

export function getPost(slug: string, lang: Lang): Post | null {
  const all = listPosts();
  const mine = all.filter((p) => p.slug === slug);
  if (!mine.length) return null;
  const chosen = mine.find((p) => p.lang === lang) || mine[0];
  const file = `${chosen.slug}.${chosen.lang}.${chosen.format}`;
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const parsed = chosen.format === "md" ? parseFrontmatter(raw) : parseHtmlMeta(raw);
  const html = chosen.format === "md" ? (marked.parse(parsed.body) as string) : parsed.body;
  return { ...chosen, title: parsed.meta.title || chosen.title, tags: parsed.meta.tags ? parsed.meta.tags.split(",").map((s) => s.trim()).filter(Boolean) : chosen.tags, html, langs: mine.map((p) => p.lang) };
}

export function hasSlug(slug: string): boolean {
  return listPosts().some((p) => p.slug === slug);
}
