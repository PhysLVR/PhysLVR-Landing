"use client";

import Link from "next/link";
import { useLang } from "@/components/lang";
import { tpl } from "@/lib/dict";
import { Reveal } from "@/components/reveal";
import type { Post } from "@/lib/blog";

export function PostView({ post }: { post: Post }) {
  const { lang, t } = useLang();

  const langName = (l: string) => (l === "fa" ? (lang === "fa" ? "فارسی" : "Persian") : lang === "fa" ? "انگلیسی" : "English");
  const onlyIn =
    post.lang !== lang
      ? tpl(t.blog.onlyIn, { lang: langName(post.lang) })
      : null;

  return (
    <div className="wrap page-head">
      <Reveal>
        <div className="post-head">
          <span className="eyebrow">{t.blog.eyebrow}</span>
          <h1 className="h1" style={{ fontSize: "clamp(26px,4vw,38px)" }}>
            {post.title}
          </h1>
          <div className="post-tags">
            {post.date ? <span className="chip">{post.date}</span> : null}
            {post.tags.map((tg) => (
              <span key={tg} className="chip">
                {tg}
              </span>
            ))}
          </div>
          {onlyIn ? <p className="lang-note" style={{ marginTop: 16 }}>{onlyIn}</p> : null}
        </div>
      </Reveal>
      <hr className="strata-line" style={{ maxWidth: 690, margin: "34px 0" }} />
      <Reveal delay={90}>
        {/* authored content — Markdown/HTML rendered at build time by the owner */}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      </Reveal>
      <div style={{ marginTop: 56 }}>
        <Link href="/blog/" className="plink">
          ← {t.blog.back}
        </Link>
      </div>
      <div style={{ height: 30 }} />
    </div>
  );
}
