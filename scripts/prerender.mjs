import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import sharp from "sharp";

const root = process.cwd();
const distDir = path.join(root, "dist");
const siteContent = JSON.parse(fs.readFileSync(path.join(root, "src/data/site-content.json"), "utf8"));
const projectsData = JSON.parse(fs.readFileSync(path.join(root, "src/data/projects.json"), "utf8"));
const baseTemplate = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

const siteUrl = (process.env.SITE_URL || siteContent.site.siteUrl || "https://physlvr.pages.dev").replace(/\/+$/, "");
const basePath = (process.env.VITE_BASE || "/").replace(/\/+$/, "");
const s = siteContent.site;

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    meta[key] = val.replace(/^["']|["']$/g, "");
  }
  return { meta, body: m[2] };
}

function loadBlogPosts() {
  const blogDir = path.join(root, "content/blog");
  if (!fs.existsSync(blogDir)) return [];
  const posts = [];
  for (const file of fs.readdirSync(blogDir)) {
    if (file.startsWith("_")) continue;
    const m = file.match(/^([a-z0-9-]+)\.(fa|en)\.(md|html)$/i);
    if (!m) continue;
    const [, slug, lang, format] = m;
    const raw = fs.readFileSync(path.join(blogDir, file), "utf8");
    if (format === "html") {
      const mm = raw.match(/^<!--META\s*(\{[\s\S]*?\})\s*-->\r?\n?([\s\S]*)$/);
      let meta = {};
      let body = raw;
      if (mm) {
        try {
          meta = JSON.parse(mm[1]);
          body = mm[2];
        } catch {}
      }
      posts.push({ slug, lang, title: meta.title || slug, date: meta.date || "", excerpt: meta.excerpt || "", html: body });
    } else {
      const { meta, body } = parseFrontmatter(raw);
      posts.push({
        slug,
        lang,
        title: meta.title || slug,
        date: meta.date || "",
        excerpt: meta.excerpt || "",
        html: marked.parse(body),
      });
    }
  }
  return posts;
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: s.nameEn,
  alternateName: [s.nameFa, s.handle],
  url: siteUrl,
  jobTitle: "Physics Student & Teacher, Web Developer, Designer",
  sameAs: [
    s.github,
    s.telegram ? `https://t.me/${s.telegram}` : null,
    s.bale ? `https://ble.ir/${s.bale}` : null,
    s.rubika ? `https://rubika.ir/${s.rubika}` : null,
    s.soroush ? `https://splus.ir/${s.soroush}` : null,
  ].filter(Boolean),
};

function buildPageHtml({ routePath, title, desc, image, jsonLd, seoBodyHtml }) {
  const canonical = `${siteUrl}${routePath === "/" ? "/" : `${routePath}/`}`;
  let html = baseTemplate;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${esc(desc)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${esc(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${esc(desc)}" />`
  );

  const extraMeta = [
    `<meta property="og:site_name" content="${esc(`${s.handle} — ${s.nameEn}`)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : "",
    image ? `<meta property="og:image:type" content="image/jpeg" />` : "",
    image ? `<meta property="og:image:width" content="1200" />` : "",
    image ? `<meta property="og:image:height" content="630" />` : "",
    image ? `<meta name="twitter:image" content="${esc(image)}" />` : "",
  ]
    .filter(Boolean)
    .join("\n    ");

  const ldScript = `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
  html = html.replace("</head>", `  ${extraMeta}\n  ${ldScript}\n  </head>`);
  html = html.replace(
    '<div id="root">',
    `<div id="root">\n      <div class="boot-seo">${seoBodyHtml}</div>`
  );

  return html;
}

function writeRoute(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const outPath = clean ? path.join(distDir, clean, "index.html") : path.join(distDir, "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
}

const posts = loadBlogPosts();

// 1. Static routes
const staticRoutes = [
  {
    path: "/",
    title: siteContent.fa.meta.title,
    desc: siteContent.fa.meta.desc,
    jsonLd: [
      personJsonLd,
      { "@context": "https://schema.org", "@type": "WebSite", name: `${s.nameEn} (${s.handle})`, url: siteUrl },
    ],
    body: `<main><h1>${esc(s.nameFa)} (${esc(s.handle)}) — ${esc(s.nameEn)}</h1><p>${esc(siteContent.fa.hero.tagline)}</p><p>${esc(siteContent.en.hero.tagline)}</p></main>`,
  },
  {
    path: "/projects",
    title: `${siteContent.fa.projectsPage.title} — ${s.nameFa} (${s.handle})`,
    desc: siteContent.fa.projectsPage.lead,
    jsonLd: personJsonLd,
    body: `<main><h1>${esc(siteContent.fa.projectsPage.title)}</h1><ul>${projectsData.projects
      .map((p) => `<li><h2>${esc(p.name)}</h2><p>${esc(p.desc.fa)}</p><p>${esc(p.desc.en)}</p></li>`)
      .join("")}</ul></main>`,
  },
  {
    path: "/about",
    title: `${siteContent.fa.aboutPage.title}`,
    desc: siteContent.fa.aboutPage.lead,
    jsonLd: personJsonLd,
    body: `<main><h1>${esc(siteContent.fa.aboutPage.title)}</h1>${siteContent.fa.aboutPage.bioParagraphs
      .map((p) => `<p>${esc(p)}</p>`)
      .join("")}</main>`,
  },
  {
    path: "/blog",
    title: `${siteContent.fa.blogPage.title} — ${s.nameFa} (${s.handle})`,
    desc: siteContent.fa.blogPage.lead,
    jsonLd: personJsonLd,
    body: `<main><h1>${esc(siteContent.fa.blogPage.title)}</h1><ul>${posts
      .map((p) => `<li><a href="${basePath}/blog/${esc(p.slug)}/">${esc(p.title)}</a><p>${esc(p.excerpt)}</p></li>`)
      .join("")}</ul></main>`,
  },
  {
    path: "/sketchbook",
    title: `${siteContent.fa.galleryPage.title} — ${s.nameFa} (${s.handle})`,
    desc: siteContent.fa.galleryPage.lead,
    jsonLd: personJsonLd,
    body: `<main><h1>${esc(siteContent.fa.galleryPage.title)}</h1><p>${esc(siteContent.fa.galleryPage.lead)}</p></main>`,
  },
];

for (const r of staticRoutes) {
  writeRoute(r.path, buildPageHtml({ routePath: r.path, title: r.title, desc: r.desc, jsonLd: r.jsonLd, seoBodyHtml: r.body }));
}

// 2. Individual blog post pages
const seenPostSlugs = new Set();
for (const p of posts) {
  if (seenPostSlugs.has(p.slug)) continue;
  seenPostSlugs.add(p.slug);
  const routePath = `/blog/${p.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    datePublished: p.date || undefined,
    author: { "@type": "Person", name: s.nameEn, alternateName: s.handle },
  };
  writeRoute(
    routePath,
    buildPageHtml({
      routePath,
      title: `${p.title} — ${s.nameFa} (${s.handle})`,
      desc: p.excerpt || siteContent.fa.blogPage.lead,
      jsonLd,
      seoBodyHtml: `<article><h1>${esc(p.title)}</h1>${p.html}</article>`,
    })
  );
}

// 2b. Individual project pages for rich share previews (with 1200x630 JPEG OG image for Telegram/social)
const ogDir = path.join(distDir, "og");
const projectSlugs = [];
for (const p of projectsData.projects || []) {
  if (!p.slug) continue;
  projectSlugs.push(p.slug);
  const routePath = `/projects/${p.slug}`;
  const firstShot = Array.isArray(p.screenshots) && p.screenshots[0] ? p.screenshots[0] : null;
  let ogImage;
  if (firstShot) {
    const relShot = firstShot.replace(/^\/+/, "");
    const srcPath = path.join(distDir, relShot);
    if (fs.existsSync(srcPath)) {
      fs.mkdirSync(ogDir, { recursive: true });
      const outFile = `${p.slug}.jpg`;
      await sharp(srcPath)
        .resize(1200, 630, { fit: "contain", background: { r: 12, g: 13, b: 16, alpha: 1 } })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(path.join(ogDir, outFile));
      ogImage = `${siteUrl}/og/${outFile}`;
    }
  }
  const previewTitle = p.name;
  const previewDesc = p.desc?.fa || p.desc?.en || "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    description: p.desc?.en || p.desc?.fa || "",
    url: `${siteUrl}${routePath}/`,
    image: ogImage,
    author: { "@type": "Person", name: s.nameEn, alternateName: [s.nameFa, s.handle] },
  };
  writeRoute(
    routePath,
    buildPageHtml({
      routePath,
      title: `${previewTitle} — ${s.nameEn} (@${s.handle})`,
      desc: previewDesc,
      image: ogImage,
      jsonLd,
      seoBodyHtml: `<main><h1>${esc(p.name)}</h1><p>${esc(p.desc?.fa || "")}</p><p>${esc(p.desc?.en || "")}</p><p>${esc(p.detail?.fa || "")}</p></main>`,
    })
  );
}

// 3. Sitemap.xml & robots.txt & 404.html
const today = new Date().toISOString().slice(0, 10);
const urls = [
  `${siteUrl}/`,
  `${siteUrl}/projects/`,
  `${siteUrl}/about/`,
  `${siteUrl}/blog/`,
  `${siteUrl}/sketchbook/`,
  ...projectSlugs.map((slug) => `${siteUrl}/projects/${slug}/`),
  ...Array.from(seenPostSlugs).map((slug) => `${siteUrl}/blog/${slug}/`),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(u)}</loc>
    <lastmod>${today}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(distDir, "robots.txt"), robots, "utf8");
fs.copyFileSync(path.join(distDir, "index.html"), path.join(distDir, "404.html"));

console.log(`Prerendered ${staticRoutes.length + seenPostSlugs.size} routes + sitemap.xml + robots.txt`);
