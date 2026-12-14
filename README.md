# PhysLVR — Site

A bilingual (FA/EN) personal index: projects, about, blog, sketchbook.
Dark minimal, strata motif, built with Next.js static export — deployable anywhere static files are served.

## Commands

```bash
npm run dev          # dev server on :3000 (studio + hot reload)
npm run build        # static export → out/  (studio page & API are stashed away, never shipped)
npm run obfuscate    # optional: obfuscate out/_next/static/**/*.js in place
npm run preview:out  # serve out/ locally on :3000 to verify the export
```

## Deploy (Cloudflare Pages)

1. `npm run build`
2. Deploy the `out/` directory (Framework preset: None, output dir: `out`).
3. Fonts are self-hosted and there are no third-party calls, so the site works fine behind the Cloudflare proxy from Iranian IPs.

To obfuscate before deploying: `npm run build && npm run obfuscate` (the obfuscated `out/` is what you upload).

## Content

| What | Where |
|---|---|
| Site identity / socials | `src/data/site.ts` — fill `telegram` / `email` to make them appear |
| Projects | `src/data/projects.ts` — origin (`vibe`/`hand`), visibility (`public`/`private`), category, tags |
| Coming soon | `comingSoon` array in the same file |
| About (layers, timeline, skills) | text lives in `src/lib/dict.ts` (`about` branch) |
| Blog posts | `content/blog/<slug>.<fa|en>.<md|html>` — see `content/blog/_template.md` |
| Sketchbook | `public/art/data.json` + images in `public/art/` |

### Blog formats

- **Markdown** — frontmatter (`title`, `date`, `tags`, `excerpt`) + body.
- **HTML** — first line `<!--META {"title":"…","date":"…","tags":"a,b"}-->`, then raw HTML.
- File name: `<slug>.<lang>.<ext>` — slug is latin letters/digits/dashes. `_`-prefixed files are drafts/templates and never publish.

### Local Studio (dev only)

`/studio` exists only while `npm run dev` is running:

- compose & save posts (md/html) → `content/blog/`
- upload drawings with ratio (1:1 / A5 / A4) → `public/art/` + registered in `data.json`

The static export moves `/studio` and `/api/studio` aside (`scripts/studio-stash.mjs`), so production ships neither.
