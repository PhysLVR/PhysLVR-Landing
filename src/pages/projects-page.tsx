import { useState, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useApp } from "@/context/app-context";
import { usePageSeo } from "@/lib/seo";
import { saveProjectsData } from "@/lib/cms-client";
import { Reveal, PageShell } from "@/components/motion-primitives";
import { ProjectRow } from "@/components/project-row";
import { ProjectDetailModal } from "@/components/project-detail-modal";
import type { Category, Project } from "@/lib/types";

const ProjectEditorModal = import.meta.env.DEV
  ? lazy(() =>
      import("@/components/dev/project-editor-modal").then((m) => ({
        default: m.ProjectEditorModal,
      }))
    )
  : null;

export function ProjectsPage() {
  const { lang, t, content, projectsData, setProjectsData, devToolsActive } = useApp();
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [cat, setCat] = useState<"all" | Category>("all");
  const [editing, setEditing] = useState<Project | null | undefined>(undefined);

  const selectedProject = slug
    ? projectsData.projects.find((p) => p.slug === slug) || null
    : null;

  const siteOwner = lang === "fa" ? content.site.nameFa : content.site.nameEn;

  usePageSeo(
    selectedProject
      ? `${selectedProject.name} — ${siteOwner} (@${content.site.handle})`
      : `${t.projectsPage.title} — ${siteOwner}`,
    selectedProject ? selectedProject.desc[lang] : t.projectsPage.lead,
    selectedProject ? `/projects/${selectedProject.slug}` : "/projects",
    content.site.siteUrl
  );

  const filtered =
    cat === "all"
      ? projectsData.projects
      : projectsData.projects.filter((p) => p.category === cat);

  async function handleDelete(slug: string) {
    if (!confirm(lang === "fa" ? "این پروژه حذف شود؟" : "Delete this project?")) return;
    const nextData = {
      ...projectsData,
      projects: projectsData.projects.filter((p) => p.slug !== slug),
    };
    await saveProjectsData(nextData);
    setProjectsData(nextData);
  }

  return (
    <PageShell>
      <section className="section">
        <div className="wrap">
          {import.meta.env.DEV && devToolsActive && (
            <div className="dev-page-bar">
              <button type="button" className="dev-btn" onClick={() => setEditing(null)}>
                <Plus size={14} />
                {lang === "fa" ? "پروژه / نمونه‌کار جدید" : "New Project"}
              </button>
            </div>
          )}

          <Reveal>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div>
                <span className="mono-label">{t.projectsPage.eyebrow}</span>
                <h1 className="h1" style={{ marginTop: 12 }}>
                  {t.projectsPage.title}
                </h1>
                <p className="lead">{t.projectsPage.lead}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="filter-row" style={{ marginTop: "clamp(30px, 4vw, 48px)" }}>
              {(["all", "code", "design", "content"] as const).map((key) => {
                const active = cat === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`filter-btn ${active ? "active" : ""}`}
                    onClick={() => setCat(key)}
                  >
                    {t.projectsPage.cats[key]}
                    {active && (
                      <motion.span
                        layoutId="filter-ind"
                        className="filter-ind"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div>
            {filtered.map((p, idx) => (
              <Reveal key={p.slug} delay={Math.min(idx * 0.06, 0.24)} y={14} blur={5}>
                <ProjectRow
                  project={p}
                  index={idx}
                  onOpen={(proj) => navigate(`/projects/${proj.slug}`)}
                  onEdit={(proj) => setEditing(proj)}
                  onDelete={handleDelete}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {projectsData.comingSoon.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal>
              <span className="mono-label">{t.projectsPage.soonEyebrow}</span>
              <h2 className="h2" style={{ marginTop: 10, marginBottom: 20 }}>
                {t.projectsPage.soonTitle}
              </h2>
            </Reveal>
            <div className="cols cols-3" style={{ borderTop: "1px solid var(--border)" }}>
              {projectsData.comingSoon.map((item, idx) => (
                <Reveal key={item.slug} delay={idx * 0.08} className="col">
                  <span className="col-idx">{item.slug}</span>
                  <h3 className="h3 col-title">{item.name}</h3>
                  <p className="col-desc">{item.hint[lang]}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProjectDetailModal project={selectedProject} onClose={() => navigate("/projects")} />

      {import.meta.env.DEV && editing !== undefined && ProjectEditorModal && (
        <Suspense fallback={null}>
          <ProjectEditorModal project={editing} onClose={() => setEditing(undefined)} />
        </Suspense>
      )}
    </PageShell>
  );
}
