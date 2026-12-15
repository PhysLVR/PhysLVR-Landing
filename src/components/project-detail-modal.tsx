import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  FlaskConical,
  GitBranch,
  Lightbulb,
  Lock,
  Maximize2,
  Palette,
  Share2,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { useApp } from "@/context/app-context";
import { useScrollLock } from "@/lib/hooks";
import { EASE_EXPO } from "@/components/motion-primitives";
import { Portal } from "@/components/portal";
import { GalleryModal } from "@/components/gallery-modal";
import { withBase } from "@/lib/assets";
import {
  getOriginLabel,
  getStatusLabel,
  supportsVersion,
  supportsVisibility,
} from "@/lib/project-meta";
import type { Project } from "@/lib/types";

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { lang, t, content } = useApp();
  const [activeShot, setActiveShot] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const backdropMouseDown = useRef(false);

  useScrollLock(Boolean(project));

  useEffect(() => {
    setActiveShot(0);
    setGalleryOpen(false);
    setCopied(false);
  }, [project?.slug]);

  async function handleShare() {
    if (!project) return;
    const shareUrl = `${window.location.origin}${withBase(`/projects/${project.slug}`)}`;
    const isTouch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    if (isTouch && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${project.name} — ${content.site.handle}`,
          text: `${project.desc[lang]} — ${content.site.nameEn} (@${content.site.handle})`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  useEffect(() => {
    if (!project || galleryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, galleryOpen, onClose]);

  const shots = project?.screenshots?.filter(Boolean) || [];
  const originLabel = project ? getOriginLabel(project.category, project.origin, lang) : null;
  const statusLabel = project ? getStatusLabel(project.status, lang) : null;
  const showVersion = Boolean(project && supportsVersion(project.category) && project.version);
  const showVisibility = Boolean(project && supportsVisibility(project.category) && project.visibility);

  return (
    <Portal>
      <AnimatePresence>
        {project && (
          <motion.div
            className="dev-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            onMouseDown={(e) => {
              backdropMouseDown.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (backdropMouseDown.current && e.target === e.currentTarget) onClose();
              backdropMouseDown.current = false;
            }}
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
            <div className="dev-modal-head">
              <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 className="h2" style={{ fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)" }}>
                    {project.name}
                  </h2>
                  {showVersion && (
                    <span className="mono-label" style={{ fontSize: 11 }}>
                      v{project.version}
                    </span>
                  )}
                </div>

                <div className="project-detail-badges">
                  <span className="tag">
                    {project.category === "code" ? (
                      <Code2 size={11} />
                    ) : project.category === "design" ? (
                      <Palette size={11} />
                    ) : (
                      <FileText size={11} />
                    )}
                    {t.projectsPage.cats[project.category]}
                  </span>
                  {originLabel && (
                    <span className="tag">
                      {project.origin === "vibe" ? <Sparkles size={11} /> : <Terminal size={11} />}
                      {originLabel}
                    </span>
                  )}
                  {showVisibility && (
                    <span className="tag">
                      {project.visibility === "public" ? <GitBranch size={11} /> : <Lock size={11} />}
                      {t.projectsPage[project.visibility === "public" ? "pub" : "priv"]}
                    </span>
                  )}
                  {statusLabel && (
                    <span className="tag">
                      {project.status === "alpha" ? (
                        <FlaskConical size={11} />
                      ) : project.status === "beta" || project.status === "wip" ? (
                        <Activity size={11} />
                      ) : project.status === "concept" ? (
                        <Lightbulb size={11} />
                      ) : (
                        <CheckCircle2 size={11} />
                      )}
                      {statusLabel}
                    </span>
                  )}
                </div>
              </div>

              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className={`project-detail-scroll ${shots.length > 0 ? "has-shots" : ""}`}>
              {shots.length > 0 && (
                <div className="project-shots-wrap">
                  <div
                    className="project-shot-stage"
                    role="button"
                    tabIndex={0}
                    onClick={() => setGalleryOpen(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setGalleryOpen(true);
                      }
                    }}
                    aria-label={lang === "fa" ? "باز کردن در نمای گالری" : "Open in gallery view"}
                  >
                    <img
                      className="project-shot-ambient"
                      src={withBase(shots[activeShot] || shots[0])}
                      alt=""
                      aria-hidden="true"
                    />
                    <img
                      className="project-shot-main"
                      src={withBase(shots[activeShot] || shots[0])}
                      alt={`${project.name} screenshot ${activeShot + 1}`}
                      loading="lazy"
                    />
                    <span className="project-shot-expand">
                      <Maximize2 size={13} />
                      <span>{lang === "fa" ? "نمای گالری" : "Gallery"}</span>
                    </span>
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
            </div>

            <div className="project-detail-foot">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void handleShare()}
                  aria-label={lang === "fa" ? "اشتراک‌گذاری لینک پروژه" : "Share project link"}
                >
                  {copied ? <Check size={13} /> : <Share2 size={13} />}
                  <span>
                    {copied
                      ? lang === "fa"
                        ? "کپی شد"
                        : "Copied"
                      : lang === "fa"
                      ? "اشتراک‌گذاری"
                      : "Share"}
                  </span>
                </button>
              </div>
              <button type="button" className="btn btn-sm" onClick={onClose}>
                {lang === "fa" ? "بستن" : "Close"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    {project && shots.length > 0 && (
      <GalleryModal
        open={galleryOpen}
        initialIndex={activeShot}
        onClose={() => setGalleryOpen(false)}
        lockScroll={false}
        items={shots.map((src, idx) => ({
          src,
          title: project.name,
          subtitle: `${idx + 1} / ${shots.length}`,
          alt: `${project.name} ${idx + 1}`,
        }))}
      />
    )}
    </Portal>
  );
}
