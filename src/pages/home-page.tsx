import { useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import { useApp } from "@/context/app-context";
import { usePageSeo } from "@/lib/seo";
import {
  Reveal,
  PageShell,
  MaskLine,
  HeroVisual,
  IsoMini,
  MorphingIdentity,
  EASE_EXPO,
} from "@/components/motion-primitives";
import { ProjectRow } from "@/components/project-row";
import { ProjectDetailModal } from "@/components/project-detail-modal";
import { ChannelLinks } from "@/components/channel-links";
import type { Project } from "@/lib/types";

const SiteEditorModal = import.meta.env.DEV
  ? lazy(() => import("@/components/dev/site-editor-modal").then((m) => ({ default: m.SiteEditorModal })))
  : null;

const MOTIFS: ("layers" | "link" | "signal")[] = ["layers", "link", "signal"];

export function HomePage() {
  const { lang, t, content, projectsData, devToolsActive } = useApp();
  const [editingHome, setEditingHome] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  usePageSeo(t.meta.title, t.meta.desc, "/", content.site.siteUrl);

  const Arrow = lang === "fa" ? ArrowLeft : ArrowRight;
  const featured = projectsData.projects.slice(0, 4);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 16, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.7, delay, ease: EASE_EXPO },
  });

  return (
    <PageShell>
      {/* ═══ Hero scene ═══ */}
      <section className="hero">
        <div className="wrap">
          {import.meta.env.DEV && devToolsActive && (
            <div className="dev-page-bar">
              <button type="button" className="dev-btn" onClick={() => setEditingHome(true)}>
                <Pencil size={12} />
                <span>{lang === "fa" ? "ویرایش صفحه اصلی و اعلان‌ها" : "Edit Home & Notifications"}</span>
              </button>
            </div>
          )}

          <div className="hero-inner">
            <div>
              <motion.div className="hero-badges" {...rise(0.05)}>
                {t.hero.facts.map((fact, idx) => (
                  <span key={fact} className={`hero-badge ${idx === 1 ? "sq-dot-blue" : ""}`}>
                    {idx === 1 && <span className="sq-dot" />}
                    {fact}
                  </span>
                ))}
              </motion.div>

              <h1 className="hero-title">
                <MaskLine delay={0.12} className="tone-muted">
                  {t.hero.line1}
                </MaskLine>
                <MaskLine delay={0.24}>
                  <MorphingIdentity
                    primary={t.hero.headline}
                    secondary={content.site.handle}
                    intervalMs={4600}
                  />
                </MaskLine>
              </h1>

              <motion.p className="hero-sub" {...rise(0.42)}>
                {t.hero.tagline}
              </motion.p>
              <motion.p
                className="hero-sub"
                style={{ marginTop: 10, fontSize: "0.92rem", opacity: 0.76 }}
                {...rise(0.5)}
              >
                {t.hero.sub}
              </motion.p>

              <motion.div className="hero-cta" {...rise(0.6)}>
                <Link to="/projects" className="btn btn-primary">
                  <span>{t.hero.ctaWork}</span>
                  <span className="btn-arrow">
                    <Arrow size={15} />
                  </span>
                </Link>
                <Link to="/about" className="btn">
                  {t.hero.ctaAbout}
                </Link>
              </motion.div>
            </div>

            <motion.div {...rise(0.3)}>
              <HeroVisual />
            </motion.div>
          </div>

          <motion.div className="fields-row" {...rise(0.75)}>
            <span className="mono-label">{t.hero.fieldsLabel}</span>
            {t.hero.fields.map((f, idx) => (
              <span key={f} className="field-item">
                <span className="f-idx">{String(idx + 1).padStart(2, "0")}</span>
                {f}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ Selected Projects & Portfolio: reveal on scroll ═══ */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="mono-label">{t.work.eyebrow}</span>
                <h2 className="h2" style={{ marginTop: 10 }}>
                  {t.work.title}
                </h2>
              </div>
              <Link to="/projects" className="text-link">
                <span>{t.work.all}</span>
                <span className="btn-arrow">
                  <Arrow size={14} />
                </span>
              </Link>
            </div>
          </Reveal>

          <Reveal>
            <div>
              {featured.map((p, idx) => (
                <ProjectRow
                  key={p.slug}
                  project={p}
                  index={idx}
                  onOpen={(proj) => setSelectedProject(proj)}
                />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Focus: columns separated by rules, reveal on scroll ═══ */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="mono-label">{t.focus.eyebrow}</span>
                <h2 className="h2" style={{ marginTop: 10 }}>
                  {t.focus.title}
                </h2>
              </div>
              <Link to="/about" className="text-link">
                <span>{t.focus.more}</span>
                <span className="btn-arrow">
                  <Arrow size={14} />
                </span>
              </Link>
            </div>
          </Reveal>

          <div className="cols cols-3" style={{ borderTop: "1px solid var(--border)" }}>
            {t.focus.items.map((item, idx) => (
              <Reveal key={item.i} delay={idx * 0.1} className="col" style={{ height: "100%" }}>
                <div className="col-visual">
                  <IsoMini motif={MOTIFS[idx % MOTIFS.length]} />
                </div>
                <span className="col-idx">{item.i}</span>
                <h3 className="h3 col-title">{item.t}</h3>
                <p className="col-desc">{item.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Teasers: Blog (writing & reflections) vs Gallery (visuals) ═══ */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cols cols-2" style={{ borderTop: "1px solid var(--border)" }}>
            <Reveal className="col" style={{ height: "100%", padding: 0 }}>
              <Link to="/blog" className="teaser-link" style={{ display: "block", height: "100%" }}>
                <div style={{ height: "100%", padding: "clamp(22px, 3vw, 36px) clamp(20px, 2.6vw, 32px)" }}>
                  <span className="col-idx">{t.teasers.blog.eyebrow}</span>
                  <h3 className="h3 col-title">{t.teasers.blog.title}</h3>
                  <p className="col-desc">{t.teasers.blog.empty}</p>
                  <span className="text-link" style={{ marginTop: 18 }}>
                    <span>{t.teasers.blog.cta}</span>
                    <span className="btn-arrow">
                      <Arrow size={14} />
                    </span>
                  </span>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="col" style={{ height: "100%", padding: 0 }}>
              <Link to="/sketchbook" className="teaser-link" style={{ display: "block", height: "100%" }}>
                <div style={{ height: "100%", padding: "clamp(22px, 3vw, 36px) clamp(20px, 2.6vw, 32px)" }}>
                  <span className="col-idx">{t.teasers.gallery.eyebrow}</span>
                  <h3 className="h3 col-title">{t.teasers.gallery.title}</h3>
                  <p className="col-desc">{t.teasers.gallery.empty}</p>
                  <span className="text-link" style={{ marginTop: 18 }}>
                    <span>{t.teasers.gallery.cta}</span>
                    <span className="btn-arrow">
                      <Arrow size={14} />
                    </span>
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Contact ═══ */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="contact-band">
              <div>
                <span className="mono-label">{t.contact.eyebrow}</span>
                <h2 className="h2" style={{ marginTop: 10, fontSize: "clamp(1.35rem, 2.4vw, 1.7rem)" }}>
                  {t.contact.title}
                </h2>
                <p className="col-desc" style={{ marginTop: 8, maxWidth: "48ch" }}>
                  {t.contact.note}
                </p>
              </div>
              <ChannelLinks />
            </div>
          </Reveal>
        </div>
      </section>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      {import.meta.env.DEV && editingHome && SiteEditorModal && (
        <Suspense fallback={null}>
          <SiteEditorModal onClose={() => setEditingHome(false)} />
        </Suspense>
      )}
    </PageShell>
  );
}
