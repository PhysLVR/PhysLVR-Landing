# Hadi Abdollahi (PhysLVR) — Personal Site

Bilingual (FA / EN) personal site built with **Vite + React + TypeScript + Framer Motion**.
Supports Dark & Light themes, static route pre-rendering for SEO, and in-place dev-only content management.

## Commands

```bash
npm install
npm run dev       # Starts Vite on :3000 with in-place CMS tools enabled
npm run build     # Type-checks, builds static bundle into dist/, and runs SEO prerender
npm run preview   # Preview dist/ locally
```

## Dev-Only Management (`npm run dev`)

When running `npm run dev`, edit controls appear directly inside each section (Home, Projects, About, Blog, Gallery):
- Edits save straight to `src/data/site-content.json`, `src/data/projects.json`, `content/blog/`, `public/art/`, and `public/uploads/`.
- During `npm run build`, all dev CMS code is stripped out via `import.meta.env.DEV` tree-shaking.

## Deploy to Cloudflare Pages

1. Push this repository to GitHub (`Publish repository` in GitHub Desktop).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select your repo.
3. Build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Every future `git push` to `main` automatically builds and deploys to Cloudflare Pages.
