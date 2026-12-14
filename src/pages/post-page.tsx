import { useMemo, useState, lazy, Suspense } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/context/app-context";
import { getAllPosts } from "@/lib/blog";
import { deleteBlogPost } from "@/lib/cms-client";
import { usePageSeo } from "@/lib/seo";
import { withBase } from "@/lib/assets";
import { Reveal, PageShell } from "@/components/motion-primitives";

const BlogEditorModal = import.meta.env.DEV
  ? lazy(() => import("@/components/dev/blog-editor-modal").then((m) => ({ default: m.BlogEditorModal })))
  : null;

export function PostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { lang, t, content, devToolsActive } = useApp();
  const [editing, setEditing] = useState(false);

  const post = useMemo(() => {
    const all = getAllPosts().filter((p) => p.slug === slug);
    return all.find((p) => p.lang === lang) || all[0] || null;
  }, [slug, lang]);

  usePageSeo(
    post ? `${post.title} — ${content.site.handle}` : t.blogPage.title,
    post?.excerpt || t.blogPage.lead,
    `/blog/${slug || ""}`,
    content.site.siteUrl
  );

  const BackArrow = lang === "fa" ? ArrowRight : ArrowLeft;

  if (!post) {
    return (
      <PageShell>
        <section className="section">
          <div className="wrap">
            <h1 className="h1">404</h1>
            <p className="lead">{lang === "fa" ? "این نوشته پیدا نشد." : "Post not found."}</p>
            <div style={{ marginTop: 20 }}>
              <Link to="/blog" className="btn">
                <BackArrow size={15} />
                {t.blogPage.back}
              </Link>
            </div>
          </div>
        </section>
      </PageShell>
    );
  }

  async function handleDelete() {
    if (!post) return;
    if (!confirm(lang === "fa" ? "این نوشته حذف شود؟" : "Delete this post?")) return;
    await deleteBlogPost({ slug: post.slug, lang: post.lang, format: post.format });
    navigate("/blog");
  }

  return (
    <PageShell>
      <article className="section">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <Reveal>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 26,
                flexWrap: "wrap",
              }}
            >
              <Link to="/blog" className="text-link">
                <span className="btn-arrow">
                  <BackArrow size={14} />
                </span>
                <span>{t.blogPage.back}</span>
              </Link>

              {import.meta.env.DEV && devToolsActive && (
                <div className="dev-action-strip">
                  <button type="button" className="dev-btn" onClick={() => setEditing(true)}>
                    <Pencil size={13} />
                    {lang === "fa" ? "ویرایش نوشته" : "Edit Post"}
                  </button>
                  <button
                    type="button"
                    className="dev-btn"
                    style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                    onClick={handleDelete}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 14, fontSize: 12.5, color: "var(--text-faint)", marginBottom: 12 }}>
              <span className="mono-label">{post.date}</span>
              <span className="mono-label">
                {post.readingTimeMin} {lang === "fa" ? "دقیقه مطالعه" : "min read"}
              </span>
              <span className="mono-label">{post.lang.toUpperCase()}</span>
            </div>

            <h1 className="h1" style={{ fontSize: "clamp(1.8rem, 4vw, 2.7rem)" }}>
              {post.title}
            </h1>

            {post.lang !== lang && (
              <p className="chip" style={{ marginTop: 16 }}>
                {t.blogPage.onlyIn.replace("{lang}", post.lang === "fa" ? "فارسی" : "English")}
              </p>
            )}

            {post.cover && (
              <img
                src={withBase(post.cover)}
                alt={post.title}
                style={{
                  width: "100%",
                  maxHeight: 460,
                  objectFit: "cover",
                  borderRadius: "var(--r-xs)",
                  marginTop: 28,
                  border: "1px solid var(--border)",
                }}
              />
            )}

            <hr className="rule" style={{ margin: "32px 0 0" }} />
          </Reveal>

          <motion.div
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className={`prose ${post.kind === "poem" ? "is-poem" : ""}`}
            dir={post.lang === "fa" ? "rtl" : "ltr"}
            style={{ marginTop: 34 }}
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </div>
      </article>

      {import.meta.env.DEV && editing && BlogEditorModal && (
        <Suspense fallback={null}>
          <BlogEditorModal
            post={post}
            defaultLang={post.lang}
            onClose={() => setEditing(false)}
            onSaved={() => {}}
          />
        </Suspense>
      )}
    </PageShell>
  );
}
