/* ─── Project index ───
   origin : 'vibe'  → explicitly labelled vibe-coded
            'hand'  → hand-written code
   visibility : 'public' → repo link shown / 'private' → lock badge, no link
   status : alpha | beta | stable | wip
   Add new projects here; the projects page and home features pick them up. */

export type Category = "code" | "design" | "content";
export type Origin = "vibe" | "hand";
export type Visibility = "public" | "private";
export type Status = "alpha" | "beta" | "stable" | "wip";

export type Project = {
  slug: string;
  name: string;
  category: Category;
  origin: Origin;
  visibility: Visibility;
  repoUrl?: string;
  demoUrl?: string;
  version?: string;
  status: Status;
  tags: string[];
  desc: { en: string; fa: string };
  detail: { en: string; fa: string };
};

export const projects: Project[] = [
  {
    slug: "lector-engine",
    name: "Lector Engine",
    category: "code",
    origin: "vibe",
    visibility: "private",
    version: "1.0.1",
    status: "alpha",
    tags: ["Svelte 5", "TypeScript", "Vite", "Vitest", "Playwright", "PWA", "KaTeX", "Mermaid"],
    desc: {
      en: "An interactive learning environment: engine + course packs.",
      fa: "یک محیط یادگیری تعاملی: موتور + پک‌های درس.",
    },
    detail: {
      en: "Structured lessons rendered from typed blocks — KaTeX formulas, Mermaid diagrams, tables, step-by-steps — plus a lab of interactive physics widgets (Young's interference, EM waves, mirrors, lenses, thin films) and an SRS mastery layer with flashcards and a mistake notebook. The engine is DOM-independent and fully tested in Node.",
      fa: "درس‌های ساختاریافته از بلاک‌های تایپ‌دار — فرمول‌های KaTeX، نمودارهای Mermaid، جدول و گام‌به‌گام — به‌همراه آزمایشگاهی از ویجت‌های تعاملی فیزیک (تداخل یانگ، موج الکترومغناطیسی، آینه، عدسی، فیلم نازک) و لایهٔ مرور با فلش‌کارت و دفتر اشتباهات. موتور به DOM وابسته نیست و کامل در Node تست می‌شود.",
    },
  },
  {
    slug: "promptam",
    name: "Promptam",
    category: "code",
    origin: "vibe",
    visibility: "public",
    repoUrl: "https://github.com/PhysLVR/Promptam",
    version: "1.6.0",
    status: "stable",
    tags: ["PWA", "Vanilla JS", "Vite", "localStorage", "offline-first"],
    desc: {
      en: "A light, offline PWA for managing and firing prompts, fast.",
      fa: "یک PWA سبک و آفلاین برای مدیریت و شلیک سریع پرامپت‌ها.",
    },
    detail: {
      en: "Search with a / command, color-coded categories and tags, pinned prompts, {{variables}} with fill-in forms, one-click copy and direct launch into ChatGPT, Claude, Perplexity, Grok, Gemini and DeepSeek, JSON backup, an online prompt library — all local-first, fully offline after the first load.",
      fa: "جست‌وجو با کلید /، دسته‌های رنگ‌دار و تگ، سنجاق پرامپت‌های پرکاربرد، متغیرهای {{…}} با فرم پرکردن، کپی یک‌کلیکی و پرتاب مستقیم به ChatGPT، Claude، Perplexity، Grok، Gemini و DeepSeek، پشتیبان‌گیری JSON و کتابخانهٔ آنلاین پرامپت — همه‌چیز لوکال‌محور، بعد از بار اول کاملاً آفلاین.",
    },
  },
];

/* Coming soon — separate from released projects, deliberately. */
export type SoonItem = {
  slug: string;
  name: string;
  category: Category;
  hint: { en: string; fa: string };
};

export const comingSoon: SoonItem[] = [
  // Add upcoming / unannounced work here, e.g.:
  // { slug: "…", name: "…", category: "code", hint: { en: "…", fa: "…" } },
];

export const featured = projects.slice(0, 2);
