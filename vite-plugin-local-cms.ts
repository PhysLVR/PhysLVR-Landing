import type { Plugin, ViteDevServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { processGalleryImage } from "./scripts/art-processor.mjs";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function json(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

function safeSlug(s: string) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeFileName(name: string, forcedExt?: string) {
  const origExt = path.extname(name).toLowerCase() || ".png";
  const ext = forcedExt || origExt;
  const base = path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "image";
  return `${Date.now()}-${base}${ext}`;
}

function saveDataUrl(dataUrl: string, targetDir: string, originalName: string): string {
  const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!m) throw new Error("Invalid data URL");
  const mime = m[1];
  const buf = Buffer.from(m[2], "base64");
  const extMap: Record<string, string> = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
  };
  let fileName = safeFileName(originalName);
  if (!path.extname(fileName) && extMap[mime]) {
    fileName += extMap[mime];
  }
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, fileName), buf);
  return fileName;
}

export function localCmsPlugin(): Plugin {
  return {
    name: "local-cms-dev-only",
    apply: "serve",
    configureServer(server: ViteDevServer) {
      const root = server.config.root;
      const siteContentPath = path.join(root, "src/data/site-content.json");
      const projectsPath = path.join(root, "src/data/projects.json");
      const blogDir = path.join(root, "content/blog");
      const artDir = path.join(root, "public/art");
      const artJsonPath = path.join(artDir, "data.json");
      const uploadsDir = path.join(root, "public/uploads");

      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (!url.startsWith("/__cms/")) return next();

        try {
          if (req.method === "GET" && url.startsWith("/__cms/ping")) {
            return json(res, 200, { ok: true, mode: "dev" });
          }

          if (req.method === "GET" && url.startsWith("/__cms/blog/raw")) {
            const u = new URL(url, "http://localhost");
            const slug = safeSlug(u.searchParams.get("slug") || "");
            const lang = u.searchParams.get("lang") === "en" ? "en" : "fa";
            const mdPath = path.join(blogDir, `${slug}.${lang}.md`);
            const htmlPath = path.join(blogDir, `${slug}.${lang}.html`);
            if (fs.existsSync(mdPath)) {
              return json(res, 200, { ok: true, format: "md", raw: fs.readFileSync(mdPath, "utf8") });
            }
            if (fs.existsSync(htmlPath)) {
              return json(res, 200, { ok: true, format: "html", raw: fs.readFileSync(htmlPath, "utf8") });
            }
            return json(res, 404, { ok: false, error: "Not found" });
          }

          if (req.method !== "POST") {
            return json(res, 405, { ok: false, error: "Method not allowed" });
          }

          const rawBody = await readBody(req);
          const body = rawBody ? JSON.parse(rawBody) : {};

          if (url === "/__cms/site-content") {
            fs.writeFileSync(siteContentPath, JSON.stringify(body, null, 2) + "\n", "utf8");
            return json(res, 200, { ok: true });
          }

          if (url === "/__cms/projects") {
            fs.writeFileSync(projectsPath, JSON.stringify(body, null, 2) + "\n", "utf8");
            return json(res, 200, { ok: true });
          }

          if (url === "/__cms/upload") {
            const { name, dataUrl } = body as { name: string; dataUrl: string };
            const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
            if (!m) return json(res, 400, { ok: false, error: "Invalid data URL" });
            const mime = m[1];
            const buf = Buffer.from(m[2], "base64");
            fs.mkdirSync(uploadsDir, { recursive: true });
            if (mime === "image/svg+xml" || mime === "image/gif") {
              const fileName = saveDataUrl(dataUrl, uploadsDir, name || "image");
              return json(res, 200, { ok: true, url: `/uploads/${fileName}` });
            }
            const sharp = (await import("sharp")).default;
            const fileName = safeFileName(name || "image", ".webp");
            await sharp(buf)
              .rotate()
              .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
              .webp({ quality: 84, effort: 4 })
              .toFile(path.join(uploadsDir, fileName));
            return json(res, 200, { ok: true, url: `/uploads/${fileName}` });
          }

          if (url === "/__cms/blog/save") {
            const {
              slug: rawSlug,
              prevSlug,
              lang,
              prevLang,
              format,
              prevFormat,
              kind,
              title,
              date,
              tags,
              excerpt,
              cover,
              content,
            } = body as {
              slug: string;
              prevSlug?: string;
              lang: "fa" | "en";
              prevLang?: "fa" | "en";
              format: "md" | "html";
              prevFormat?: "md" | "html";
              kind?: "article" | "note" | "poem";
              title: string;
              date?: string;
              tags?: string[];
              excerpt?: string;
              cover?: string;
              content: string;
            };

            const slug = safeSlug(rawSlug);
            if (!slug) return json(res, 400, { ok: false, error: "Invalid slug" });

            fs.mkdirSync(blogDir, { recursive: true });
            const postDate = (date || new Date().toISOString().slice(0, 10)).trim();
            const cleanTags = Array.isArray(tags) ? tags.map((t) => t.trim()).filter(Boolean) : [];
            const postKind = kind === "note" || kind === "poem" ? kind : "article";

            let fileContent = "";
            if (format === "html") {
              const meta = {
                title: title.trim(),
                date: postDate,
                kind: postKind,
                tags: cleanTags.join(", "),
                excerpt: (excerpt || "").trim(),
                cover: (cover || "").trim(),
              };
              fileContent = `<!--META ${JSON.stringify(meta)}-->\n${content}`;
            } else {
              const lines = [
                "---",
                `title: "${title.trim().replace(/"/g, '\\"')}"`,
                `date: "${postDate}"`,
                `kind: "${postKind}"`,
                `tags: [${cleanTags.map((t) => `"${t.replace(/"/g, '\\"')}"`).join(", ")}]`,
                `excerpt: "${(excerpt || "").trim().replace(/"/g, '\\"')}"`,
              ];
              if (cover?.trim()) {
                lines.push(`cover: "${cover.trim().replace(/"/g, '\\"')}"`);
              }
              lines.push("---", "", content);
              fileContent = lines.join("\n");
            }

            // If slug/lang/format changed on edit, remove old file
            if (prevSlug && prevLang && prevFormat) {
              const oldFile = path.join(blogDir, `${safeSlug(prevSlug)}.${prevLang}.${prevFormat}`);
              const newFile = path.join(blogDir, `${slug}.${lang}.${format}`);
              if (oldFile !== newFile && fs.existsSync(oldFile)) {
                fs.unlinkSync(oldFile);
              }
            }

            const targetPath = path.join(blogDir, `${slug}.${lang}.${format}`);
            fs.writeFileSync(targetPath, fileContent, "utf8");
            return json(res, 200, { ok: true, slug, lang, format, file: `${slug}.${lang}.${format}` });
          }

          if (url === "/__cms/blog/delete") {
            const { slug: rawSlug, lang, format } = body as {
              slug: string;
              lang: "fa" | "en";
              format: "md" | "html";
            };
            const slug = safeSlug(rawSlug);
            const targetPath = path.join(blogDir, `${slug}.${lang}.${format}`);
            if (fs.existsSync(targetPath)) {
              fs.unlinkSync(targetPath);
            }
            return json(res, 200, { ok: true });
          }

          if (url === "/__cms/art/save") {
            const { id, name, dataUrl, src, ratio, kind, title, medium, date } = body as {
              id?: string;
              name?: string;
              dataUrl?: string;
              src?: string;
              ratio: string;
              kind?: "sketch" | "photo";
              title?: string;
              medium?: string;
              date?: string;
            };
            fs.mkdirSync(artDir, { recursive: true });
            const list: Array<Record<string, unknown>> = fs.existsSync(artJsonPath)
              ? JSON.parse(fs.readFileSync(artJsonPath, "utf8"))
              : [];

            let finalSrc = src || "";
            let stats: { originalBytes: number; finalBytes: number; qualityUsed: number } | undefined;

            if (dataUrl) {
              const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
              if (!m) throw new Error("Invalid data URL");
              const mime = m[1];
              const rawBuf = Buffer.from(m[2], "base64");

              if (mime === "image/svg+xml") {
                const fileName = saveDataUrl(dataUrl, artDir, name || "work.svg");
                finalSrc = `/art/${fileName}`;
              } else {
                const processed = await processGalleryImage(rawBuf, {
                  rootDir: root,
                  kind: kind || "sketch",
                });
                const fileName = safeFileName(name || "work.webp", processed.ext);
                fs.writeFileSync(path.join(artDir, fileName), processed.buffer);
                finalSrc = `/art/${fileName}`;
                stats = {
                  originalBytes: processed.originalBytes,
                  finalBytes: processed.finalBytes,
                  qualityUsed: processed.qualityUsed,
                };
              }
            }
            if (!finalSrc) return json(res, 400, { ok: false, error: "Image source required" });

            const entryId = id || `art-${Date.now()}`;
            const entry = {
              id: entryId,
              src: finalSrc,
              ratio: ratio || "auto",
              kind: kind || "sketch",
              title: (title || "").trim(),
              medium: (medium || "").trim(),
              date: (date || new Date().toISOString().slice(0, 10)).trim(),
            };

            const idx = list.findIndex((item) => item.id === entryId);
            if (idx >= 0) {
              const prevSrc = list[idx]?.src;
              if (typeof prevSrc === "string" && prevSrc !== finalSrc && prevSrc.startsWith("/art/")) {
                const oldPath = path.join(root, "public", prevSrc);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
              }
              list[idx] = entry;
            } else {
              list.unshift(entry);
            }
            fs.writeFileSync(artJsonPath, JSON.stringify(list, null, 2) + "\n", "utf8");
            return json(res, 200, { ok: true, items: list, stats });
          }

          if (url === "/__cms/art/delete") {
            const { id } = body as { id: string };
            const list: Array<Record<string, unknown>> = fs.existsSync(artJsonPath)
              ? JSON.parse(fs.readFileSync(artJsonPath, "utf8"))
              : [];
            const target = list.find((item) => item.id === id);
            const nextList = list.filter((item) => item.id !== id);
            fs.writeFileSync(artJsonPath, JSON.stringify(nextList, null, 2) + "\n", "utf8");

            if (target && typeof target.src === "string" && target.src.startsWith("/art/")) {
              const imgPath = path.join(root, "public", target.src);
              if (fs.existsSync(imgPath)) {
                fs.unlinkSync(imgPath);
              }
            }
            return json(res, 200, { ok: true, items: nextList });
          }

          return json(res, 404, { ok: false, error: "Unknown CMS endpoint" });
        } catch (err) {
          return json(res, 500, {
            ok: false,
            error: err instanceof Error ? err.message : "Internal CMS error",
          });
        }
      });
    },
  };
}
