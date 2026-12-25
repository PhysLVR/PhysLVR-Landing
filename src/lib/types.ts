export type Lang = "fa" | "en";
export type Theme = "dark" | "light";
export type MotionPref = "auto" | "reduced";

export type Category = "code" | "design" | "content";
export type Origin = "vibe" | "hybrid" | "hand";
export type Visibility = "public" | "private";
export type Status = "alpha" | "beta" | "stable" | "wip" | "final" | "concept" | "published";

export interface Project {
  slug: string;
  name: string;
  category: Category;
  origin?: Origin;
  visibility?: Visibility;
  repoUrl?: string;
  demoUrl?: string;
  version?: string;
  status?: Status;
  year?: string;
  featured?: boolean;
  role?: { en: string; fa: string };
  highlights?: { en: string[]; fa: string[] };
  tags: string[];
  screenshots?: string[];
  desc: { en: string; fa: string };
  detail: { en: string; fa: string };
}

export interface SoonItem {
  slug: string;
  name: string;
  category: Category;
  hint: { en: string; fa: string };
}

export interface ProjectsData {
  projects: Project[];
  comingSoon: SoonItem[];
}

export type BlogKind = "article" | "note" | "poem";

export interface BlogPost {
  slug: string;
  lang: Lang;
  format: "md" | "html";
  kind?: BlogKind;
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  cover?: string;
  html: string;
  rawBody: string;
  readingTimeMin: number;
}

export interface ArtItem {
  id: string;
  src: string;
  ratio?: "auto" | "square" | "a5" | "a4" | "3-2" | "16-9";
  kind: "sketch" | "photo";
  title?: string;
  medium?: string;
  date?: string;
}

export interface NotificationItem {
  id: string;
  date: string;
  title: { fa: string; en: string };
  body: { fa: string; en: string };
  link?: string;
}
