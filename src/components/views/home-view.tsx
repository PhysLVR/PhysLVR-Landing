"use client";

import Link from "next/link";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";
import { StrataArt, IconArrow, IconArrowPlain, IconGitHub, IconTelegram } from "@/components/icons";
import { ProjectCard } from "@/components/project-card";
import { featured } from "@/data/projects";
import { site } from "@/data/site";

export function HomeView() {
  const { t } = useLang();

  return (
    <>
      {/* ─── hero ─── */}
      <section className="hero">
        <div className="wrap hero-grid">
          <Reveal>
            <span className="eyebrow">{t.hero.eyebrow}</span>
            <h1>{t.hero.name}</h1>
            <p className="tagline">{t.hero.tagline}</p>
            <p className="sub">{t.hero.sub}</p>
            <div className="hero-cta">
              <Link href="/projects/" className="btn btn-primary">
                {t.hero.ctaWork}
                <IconArrow />
              </Link>
              <Link href="/about/" className="btn">
                {t.hero.ctaAbout}
              </Link>
            </div>
            <div className="hero-facts">
              {t.hero.facts.map((f) => (
                <span key={f} className="chip">
                  {f}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={140}>
            <div className="hero-art">
              <StrataArt />
            </div>
          </Reveal>
        </div>
      </section>

      <div className="wrap">
        <hr className="strata-line" />
      </div>

      {/* ─── three layers ─── */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <span className="eyebrow">{t.layers.eyebrow}</span>
              <h2 className="h2">{t.layers.title}</h2>
            </div>
          </Reveal>
          <div className="sgrid">
            {t.layers.items.map((it, i) => (
              <Reveal key={it.i} delay={i * 90}>
                <div className="card card-hover" style={{ height: "100%" }}>
                  <span className="stratum-idx">{it.i}</span>
                  <div className="stratum-t">{it.t}</div>
                  <p className="stratum-d">{it.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={160}>
            <div style={{ marginTop: 26 }}>
              <Link href="/about/" className="plink">
                {t.layers.more}
                <IconArrowPlain size={13} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── featured work ─── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <span className="eyebrow">{t.work.eyebrow}</span>
              <h2 className="h2">{t.work.title}</h2>
            </div>
          </Reveal>
          <div className="pgrid">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 110}>
                <ProjectCard p={p} />
              </Reveal>
            ))}
          </div>
          <Reveal delay={140}>
            <div style={{ marginTop: 26 }}>
              <Link href="/projects/" className="plink">
                {t.work.all}
                <IconArrowPlain size={13} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── teasers ─── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap tgrid">
          <Reveal>
            <Link href="/blog/" className="card card-hover" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <span className="eyebrow">{t.teasers.blog.eyebrow}</span>
              <div className="stratum-t">{t.teasers.blog.title}</div>
              <p className="stratum-d">{t.teasers.blog.empty}</p>
              <div style={{ display: "flex", alignItems: "center", marginTop: "auto", paddingTop: 18 }}>
                <span className="plink">{t.teasers.blog.cta}</span>
                <span className="teaser-arrow" style={{ display: "inline-flex" }}>
                  <IconArrowPlain />
                </span>
              </div>
            </Link>
          </Reveal>
          <Reveal delay={110}>
            <Link href="/sketchbook/" className="card card-hover" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <span className="eyebrow">{t.teasers.sketch.eyebrow}</span>
              <div className="stratum-t">{t.teasers.sketch.title}</div>
              <p className="stratum-d">{t.teasers.sketch.empty}</p>
              <div style={{ display: "flex", alignItems: "center", marginTop: "auto", paddingTop: 18 }}>
                <span className="plink">{t.teasers.sketch.cta}</span>
                <span className="teaser-arrow" style={{ display: "inline-flex" }}>
                  <IconArrowPlain />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ─── contact strip ─── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="card contact-card">
              <div>
                <span className="eyebrow">{t.contact.eyebrow}</span>
                <div className="stratum-t">{t.contact.title}</div>
                <p className="stratum-d" style={{ marginTop: 6 }}>{t.contact.note}</p>
              </div>
              <div className="pcard-links">
                <a className="plink" href={site.github} target="_blank" rel="noreferrer">
                  <IconGitHub size={14} />
                  GitHub — {site.handle}
                </a>
                {site.telegram ? (
                  <a className="plink" href={`https://t.me/${site.telegram}`} target="_blank" rel="noreferrer">
                    <IconTelegram size={14} />
                    {t.contact.tg}
                  </a>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
