import type { Category, Lang, Origin, Status } from "./types";

export const ORIGIN_OPTIONS_BY_CATEGORY: Record<
  Category,
  Array<{ value: "" | Origin; fa: string; en: string }>
> = {
  code: [
    { value: "vibe", fa: "Agentic Build", en: "Agentic Build" },
    { value: "hybrid", fa: "ترکیبی (AI-Assisted)", en: "AI-Assisted" },
    { value: "hand", fa: "کد دستی", en: "Hand-coded" },
  ],
  design: [
    { value: "", fa: "بدون برچسب", en: "None" },
    { value: "hand", fa: "طراحی دستی", en: "Hand-crafted" },
    { value: "hybrid", fa: "ترکیبی", en: "Hybrid" },
    { value: "vibe", fa: "طراحی با AI", en: "AI-assisted" },
  ],
  content: [
    { value: "", fa: "بدون برچسب", en: "None" },
    { value: "hand", fa: "تألیف دستی", en: "Original" },
    { value: "hybrid", fa: "ترکیبی", en: "Hybrid" },
    { value: "vibe", fa: "تولید با AI", en: "AI-assisted" },
  ],
};

export const STATUS_OPTIONS_BY_CATEGORY: Record<
  Category,
  Array<{ value: "" | Status; fa: string; en: string }>
> = {
  code: [
    { value: "stable", fa: "stable", en: "stable" },
    { value: "beta", fa: "beta", en: "beta" },
    { value: "alpha", fa: "alpha", en: "alpha" },
    { value: "wip", fa: "wip", en: "wip" },
  ],
  design: [
    { value: "", fa: "بدون برچسب", en: "None" },
    { value: "final", fa: "نهایی", en: "Final" },
    { value: "concept", fa: "کانسپت", en: "Concept" },
    { value: "wip", fa: "در حال کار", en: "WIP" },
  ],
  content: [
    { value: "", fa: "بدون برچسب", en: "None" },
    { value: "published", fa: "منتشرشده", en: "Published" },
    { value: "wip", fa: "در حال نگارش", en: "WIP" },
  ],
};

export const TAG_SUGGESTIONS_BY_CATEGORY: Record<Category, string[]> = {
  code: [
    "React",
    "TypeScript",
    "Vite",
    "Svelte",
    "PWA",
    "Python",
    "Tailwind",
    "KaTeX",
    "Node.js",
  ],
  design: [
    "Adobe Photoshop",
    "Illustrator",
    "Figma",
    "UI/UX",
    "Poster",
    "Branding",
    "Typography",
    "Motion",
    "Print",
  ],
  content: [
    "Physics",
    "Article",
    "Notes",
    "Tutorial",
    "LaTeX",
    "Presentation",
    "Research",
    "Diagram",
  ],
};

export function supportsVersion(category: Category): boolean {
  return category === "code";
}

export function supportsVisibility(category: Category): boolean {
  return category === "code";
}

export function getOriginLabel(category: Category, origin: Origin | undefined, lang: Lang): string | null {
  if (!origin) return null;
  const opt = ORIGIN_OPTIONS_BY_CATEGORY[category].find((o) => o.value === origin);
  if (opt) return opt[lang];
  if (origin === "hybrid") return lang === "fa" ? "ترکیبی" : "AI-Assisted";
  return origin === "vibe"
    ? lang === "fa"
      ? "با AI"
      : "AI-assisted"
    : lang === "fa"
    ? "دستی"
    : "Manual";
}

export function getStatusLabel(status: Status | undefined, lang: Lang): string | null {
  if (!status) return null;
  const map: Record<Status, { fa: string; en: string }> = {
    stable: { fa: "stable", en: "stable" },
    beta: { fa: "beta", en: "beta" },
    alpha: { fa: "alpha", en: "alpha" },
    wip: { fa: "در حال کار", en: "wip" },
    final: { fa: "نهایی", en: "Final" },
    concept: { fa: "کانسپت", en: "Concept" },
    published: { fa: "منتشرشده", en: "Published" },
  };
  return map[status]?.[lang] || status;
}
