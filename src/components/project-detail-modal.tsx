import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, GitBranch, Lock, Sparkles, Terminal, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { useScrollLock } from "@/lib/hooks";
import { EASE_EXPO } from "@/components/motion-primitives";
import { Portal } from "@/components/portal";
import { withBase } from "@/lib/assets";
import type { Project } from "@/lib/types";

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { lang, t } = useApp();
  const [activeShot, setActiveShot] = useState(0);

  useScrollLock(Boolean(project));

  useEffect(() => {
    setActiveShot(0);
  }, [project?.slug]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  const shots = project?.screenshots?.filter(Boolean) || [];

  return (
    <Portal>
      <AnimatePresence>
        {project && (
          <motion.div
            className="dev-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.name}
        >
          <motion.div
            className="dev-modal project-detail-modal"
            initial={{ opacity: 0, y: 16, scale: 0.975, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, scale: 0.985, filter: "blur(4px)", transition: { duration: 0.18 } }}
            transition={{ duration: 0.36, ease: EASE_EXPO }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dev-modal-head" style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 className="h2" style={{ fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)" }}>
                    {project.name}
                  </h2>
                  {project.version && (
                    <span className="mono-label" style={{ fontSize: 11 }}>
                      v{project.version}
                    </span>
                  )}
                </div>

                <div className="project-detail-badges">
                  <span className="tag">
                    {project.origin === "vibe" ? <Sparkles size={11} /> : <Terminal size={11} />}
                    {t.projectsPage[project.origin === "vibe" ? "vibe" : "hand"]}
                  </span>
                  <span className="tag">
                    {project.visibility === "public" ? <GitBranch size={11} /> : <Lock size={11} />}
                    {t.projectsPage[project.visibility === "public" ? "pub" : "priv"]}
                  </span>
                  {project.status && <span className="tag">{project.status}</span>}
                  <span className="tag">{t.projectsPage.cats[project.category]}</span>
                </div>
              </div>

              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            {shots.length > 0 && (
              <div className="project-shots-wrap">
                <div className="project-shot-stage">
                  <img
                    src={withBase(shots[activeShot] || shots[0])}
                    alt={`${project.name} screenshot ${activeShot + 1}`}
                    loading="lazy"
                  />
                </div>
                {shots.length > 1 && (
                  <div className="project-shot-thumbs">
                    {shots.map((src, idx) => (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        className={`project-shot-thumb ${idx === activeShot ? "active" : ""}`}
                        onClick={() => setActiveShot(idx)}
                      >
                        <img src={withBase(src)} alt={`${project.name} thumbnail ${idx + 1}`} loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="project-detail-body">
              <p className="project-detail-lead">{project.desc[lang]}</p>
              {project.detail[lang] && (
                <p className="project-detail-text">{project.detail[lang]}</p>
              )}

              {project.tags.length > 0 && (
                <div className="tag-row" style={{ marginTop: 18 }}>
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="project-detail-foot">
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {project.visibility === "public" && project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn btn-sm">
                    <span>{t.projectsPage.repo}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                    <span>{t.projectsPage.demo}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
              <button type="button" className="btn btn-sm" onClick={onClose}>
                {lang === "fa" ? "بستن" : "Close"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </Portal>
  );
}
