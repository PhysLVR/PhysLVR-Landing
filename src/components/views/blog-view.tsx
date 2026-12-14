"use client";

import Link from "next/link";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";
import type { PostMeta } from "@/lib/blog";

export function BlogView({ posts }: { posts: PostMeta[] }) {
  const { lang, t } = useLang();

  const langName = (l: string) => (l === "fa" ? (lang === "fa" ? "فارسی" : "Persian") : lang === "fa" ? "انگلیسی" : "English");

  return (
    <div className="wrap page-head">
      <Reveal>
        <span className="eyebrow">{t.blog.eyebrow}</span>
        <h1 className="h1">{t.blog.title}</h1>
        <p className="lead">{t.blog.lead}</p>
      </Reveal>

      <div style={{ marginTop: 36 }}>
        {posts.length === 0 ? (
          <Reveal delay={80}>
            <div className="empty" style={{ maxWidth: 620 }}>
              <div style={{ fontSize: 16, fontWeight: 650, color: "var(--text-2)", marginBottom: 8 }}>{t.blog.emptyTitle}</div>
              {t.blog.emptyBody}
            </div>
          </Reveal>
        ) : (
          <div className="blist">
            {posts.map((p, i) => (
              <Reveal key={`${p.slug}-${p.lang}`} delay={i * 60}>
                <Link href={`/blog/${p.slug}/`} className="card card-hover bitem">
                  <div className="bitem-meta">
                    {p.date ? <span dir="ltr">{p.date}</span> : null}
                    {p.lang !== lang ? <span className="lang-note">{langName(p.lang)}</span> : null}
                    {p.format === "html" ? <span className="chip">HTML</span> : null}
                  </div>
                  <div className="bitem-title">{p.title}</div>
                  {p.excerpt ? <p className="bitem-ex">{p.excerpt}</p> : null}
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
