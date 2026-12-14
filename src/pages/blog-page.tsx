import { useMemo, useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/context/app-context";
import { getAllPosts } from "@/lib/blog";
import { deleteBlogPost } from "@/lib/cms-client";
import { usePageSeo } from "@/lib/seo";
import { Reveal, PageShell } from "@/components/motion-primitives";
import type { BlogKind, BlogPost } from "@/lib/types";

const BlogEditorModal = import.meta.env.DEV
  ? lazy(() => import("@/components/dev/blog-editor-modal").then((m) => ({ default: m.BlogEditorModal })))
  : null;

export function BlogPage() {
  const { lang, t, content, devToolsActive } = useApp();
  const [editingPost, setEditingPost] = useState<BlogPost | null | undefined>(undefined);
  const [selectedKind, setSelectedKind] = useState<"all" | BlogKind>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [refresh, setRefresh] = useState(0);

  usePageSeo(
    `${t.blogPage.title} — ${lang === "fa" ? content.site.nameFa : content.site.nameEn}`,
    t.blogPage.lead,
    "/blog",
    content.site.siteUrl
  );

  const posts = useMemo(() => {
    void refresh;
    const all = getAllPosts();
    const map = new Map<string, BlogPost>();
    for (const p of all) {
      const existing = map.get(p.slug);
      if (!existing || p.lang === lang) {
        map.set(p.slug, p);
      }
    }
    return Array.from(map.values()).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [lang, refresh]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) p.tags.forEach((tg) => set.add(tg));
    return Array.from(set);
  }, [posts]);

  const visiblePosts = posts.filter((p) => {
    const kindOk = selectedKind === "all" || (p.kind || "article") === selectedKind;
    const tagOk = selectedTag === "all" || p.tags.includes(selectedTag);
    return kindOk && tagOk;
  });

  async function handleDelete(post: BlogPost) {
    if (!confirm(lang === "fa" ? `نوشته «${post.title}» حذف شود؟` : `Delete "${post.title}"?`)) {
      return;
    }
    await deleteBlogPost({ slug: post.slug, lang: post.lang, format: post.format });
    setRefresh((n) => n + 1);
  }

  return (
    <PageShell>
      <section className="section">
        <div className="wrap">
          {import.meta.env.DEV && devToolsActive && (
            <div className="dev-page-bar">
              <button type="button" className="dev-btn" onClick={() => setEditingPost(null)}>
                <Plus size={14} />
                {lang === "fa" ? "نوشته / دل‌نوشته جدید" : "New Post"}
              </button>
            </div>
          )}

          <Reveal>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div>
                <span className="mono-label">{t.blogPage.eyebrow}</span>
                <h1 className="h1" style={{ marginTop: 12 }}>
                  {t.blogPage.title}
                </h1>
                <p className="lead">{t.blogPage.lead}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div
              className="filter-row"
              style={{
                marginTop: "clamp(30px, 4vw, 48px)",
                justifyContent: "space-between",
                gap: "12px 24px",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {(["all", "article", "note", "poem"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`filter-btn ${selectedKind === k ? "active" : ""}`}
                    onClick={() => setSelectedKind(k)}
                  >
                    {t.blogPage.kinds[k]}
                  </button>
                ))}
              </div>

              {allTags.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  <button
                    type="button"
                    className={`filter-btn ${selectedTag === "all" ? "active" : ""}`}
                    onClick={() => setSelectedTag("all")}
                  >
                    {lang === "fa" ? "همه برچسب‌ها" : "All tags"}
                  </button>
                  {allTags.map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      className={`filter-btn ${selectedTag === tg ? "active" : ""}`}
                      onClick={() => setSelectedTag(tg)}
                    >
                      #{tg}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {visiblePosts.length === 0 ? (
            <Reveal>
              <div style={{ padding: "clamp(36px, 6vw, 64px) 0", borderTop: "1px solid var(--border)" }}>
                <h2 className="h3" style={{ marginBottom: 8 }}>
                  {t.blogPage.emptyTitle}
                </h2>
                <p className="col-desc">{t.blogPage.emptyBody}</p>
              </div>
            </Reveal>
          ) : (
            <div>
              {visiblePosts.map((post, idx) => (
                <Reveal key={`${post.slug}-${post.lang}`} delay={Math.min(idx * 0.05, 0.2)} y={14} blur={5}>
                  <article className="blog-row">
                    <div style={{ minWidth: 0 }}>
                      <span className="mono-label">
                        {post.date} · {post.lang.toUpperCase()}
                        {post.kind === "note"
                          ? ` · ${lang === "fa" ? "دل‌نوشته" : "Reflection"}`
                          : post.kind === "poem"
                          ? ` · ${lang === "fa" ? "شعر" : "Poetry"}`
                          : ""}
                      </span>
                      <h2 className="blog-row-title">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>
                      {post.excerpt && <p className="col-desc" style={{ maxWidth: "58ch" }}>{post.excerpt}</p>}
                      {post.tags.length > 0 && (
                        <div className="tag-row" style={{ marginTop: 12 }}>
                          {post.tags.map((tg) => (
                            <span key={tg} className="tag">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="blog-row-side">
                      <span>
                        {post.readingTimeMin} {lang === "fa" ? "دقیقه مطالعه" : "min read"}
                      </span>
                      {import.meta.env.DEV && devToolsActive && (
                        <div className="dev-action-strip">
                          <button type="button" className="dev-btn" onClick={() => setEditingPost(post)}>
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            className="dev-btn"
                            style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                            onClick={() => handleDelete(post)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {import.meta.env.DEV && editingPost !== undefined && BlogEditorModal && (
        <Suspense fallback={null}>
          <BlogEditorModal
            post={editingPost}
            defaultLang={lang}
            onClose={() => setEditingPost(undefined)}
            onSaved={() => setRefresh((n) => n + 1)}
          />
        </Suspense>
      )}
    </PageShell>
  );
}
