import type { ArtItem, ProjectsData } from "./types";

async function postCms<T>(endpoint: string, payload: unknown): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "CMS request failed");
  }
  return data as T;
}

export async function saveSiteContent(content: unknown) {
  return postCms<{ ok: boolean }>("/__cms/site-content", content);
}

export async function saveProjectsData(data: ProjectsData) {
  return postCms<{ ok: boolean }>("/__cms/projects", data);
}

export async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const res = await postCms<{ ok: boolean; url: string }>("/__cms/upload", {
    name: file.name,
    dataUrl,
  });
  return res.url;
}

export async function saveBlogPost(payload: {
  slug: string;
  prevSlug?: string;
  lang: "fa" | "en";
  prevLang?: "fa" | "en";
  format: "md" | "html";
  prevFormat?: "md" | "html";
  kind?: "article" | "note" | "poem";
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  cover?: string;
  content: string;
}) {
  return postCms<{ ok: boolean; slug: string; lang: string; format: string }>("/__cms/blog/save", payload);
}

export async function deleteBlogPost(payload: {
  slug: string;
  lang: "fa" | "en";
  format: "md" | "html";
}) {
  return postCms<{ ok: boolean }>("/__cms/blog/delete", payload);
}

export async function saveArtItem(payload: {
  id?: string;
  name?: string;
  dataUrl?: string;
  src?: string;
  ratio?: ArtItem["ratio"];
  kind: ArtItem["kind"];
  title?: string;
  medium?: string;
  date?: string;
}) {
  return postCms<{ ok: boolean; items: ArtItem[] }>("/__cms/art/save", payload);
}

export async function deleteArtItem(id: string) {
  return postCms<{ ok: boolean; items: ArtItem[] }>("/__cms/art/delete", { id });
}
