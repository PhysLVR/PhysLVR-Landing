import { useState, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { Pencil } from "lucide-react";
import { useApp } from "@/context/app-context";
import { usePageSeo } from "@/lib/seo";
import { Reveal, PageShell } from "@/components/motion-primitives";
import { ChannelLinks } from "@/components/channel-links";

const AboutEditorModal = import.meta.env.DEV
  ? lazy(() =>
      import("@/components/dev/about-editor-modal").then((m) => ({
        default: m.AboutEditorModal,
      }))
    )
  : null;

export function AboutPage() {
  const { lang, t, content, devToolsActive } = useApp();
  const [editing, setEditing] = useState(false);

  usePageSeo(
    `${t.aboutPage.title} — ${t.nav.about}`,
    t.aboutPage.lead,
    "/about",
    content.site.siteUrl
  );

  return (
    <PageShell>
      <section className="section">
        <div className="wrap">
          {import.meta.env.DEV && devToolsActive && (
            <div className="dev-page-bar">
              <button type="button" className="dev-btn" onClick={() => setEditing(true)}>
                <Pencil size={13} />
                {lang === "fa" ? "ویرایش درباره من" : "Edit About"}
              </button>
            </div>
          )}

          <Reveal>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div>
                <span className="mono-label">{t.aboutPage.eyebrow}</span>
                <h1 className="h1" style={{ marginTop: 12 }}>
                  {t.aboutPage.title}
                </h1>
                <p className="lead">{t.aboutPage.lead}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bio: two columns — label rail + text */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cols" style={{ borderTop: "1px solid var(--border)" }}>
            <Reveal className="col">
              <span className="col-idx">{t.aboutPage.bioTitle}</span>
            </Reveal>
            <Reveal delay={0.08} className="col" style={{ gridColumn: "span 2" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: "68ch" }}>
                {t.aboutPage.bioParagraphs.map((p, i) => (
                  <p key={i} style={{ margin: 0, color: "var(--text-muted)", fontSize: 15, lineHeight: 1.95 }}>
                    {p}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Timeline rows */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <span className="mono-label">{t.aboutPage.tlEyebrow}</span>
            <h2 className="h2" style={{ marginTop: 10, marginBottom: 26 }}>
              {t.aboutPage.tlTitle}
            </h2>
          </Reveal>

          <div>
            {t.aboutPage.timeline.map((item, idx) => (
              <Reveal key={`${item.when}-${idx}`} delay={Math.min(idx * 0.05, 0.2)} y={14} blur={5}>
                <div className={`tl-item ${item.now ? "now" : ""}`}>
                  <span className="tl-when">
                    {item.now ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <span className="sq-dot" style={{ width: 6, height: 6, background: "var(--blue-bright)", display: "inline-block" }} />
                        {item.when}
                      </span>
                    ) : (
                      item.when
                    )}
                  </span>
                  <div>
                    <div className="tl-what">{item.what}</div>
                    <p className="tl-note">{item.note}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Skills: columns + square meters */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <span className="mono-label">{t.aboutPage.skEyebrow}</span>
            <h2 className="h2" style={{ marginTop: 10, marginBottom: 26 }}>
              {t.aboutPage.skTitle}
            </h2>
          </Reveal>

          <div className="cols cols-3" style={{ borderTop: "1px solid var(--border)" }}>
            {t.aboutPage.skills.map((group, gIdx) => (
              <Reveal key={group.group} delay={gIdx * 0.08} className="col" style={{ height: "100%" }}>
                <span className="col-idx">{group.group}</span>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {group.items.map(([label, pct]) => (
                    <div key={String(label)}>
                      <div className="skill-row">
                        <span>{label}</span>
                        <span className="skill-pct">{pct}%</span>
                      </div>
                      <div className="skill-track">
                        <motion.div
                          className="skill-fill"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.15 + gIdx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>

          <p style={{ marginTop: 18, fontSize: 12.5, color: "var(--text-faint)" }}>{t.aboutPage.note}</p>
        </div>
      </section>

      {/* Contact band */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="contact-band">
              <div>
                <span className="mono-label">{t.contact.eyebrow}</span>
                <h2 className="h2" style={{ marginTop: 10, fontSize: "clamp(1.3rem, 2.2vw, 1.6rem)" }}>
                  {t.contact.title}
                </h2>
              </div>
              <ChannelLinks />
            </div>
          </Reveal>
        </div>
      </section>

      {import.meta.env.DEV && editing && AboutEditorModal && (
        <Suspense fallback={null}>
          <AboutEditorModal onClose={() => setEditing(false)} />
        </Suspense>
      )}
    </PageShell>
  );
}
