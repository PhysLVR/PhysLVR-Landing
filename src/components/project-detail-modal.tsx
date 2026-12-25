import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  FileText,
  FlaskConical,
  GitBranch,
  Layers,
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
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useScrollLock(Boolean(project));

  useEffect(() => {
    setActiveShot(0);
    setGalleryOpen(false);
    setCopied(false);
  }, [project?.slug]);

  const shots = project?.screenshots?.filter(Boolean) || [];
  const originLabel = project ? getOriginLabel(project.category, project.origin, lang) : null;
  const statusLabel = project ? getStatusLabel(project.status, lang) : null;
  const showVersion = Boolean(project && supportsVersion(project.category) && project.version);
  const showVisibility = Boolean(project && supportsVisibility(project.category) && project.visibility);
  const isRtl = lang === "fa";

  const goPrev = useCallback(() => {
    if (shots.length < 2) return;
    setActiveShot((prev) => (prev - 1 + shots.length) % shots.length);
  }, [shots.length]);

  const goNext = useCallback(() => {
    if (shots.length < 2) return;
    setActiveShot((prev) => (prev + 1) % shots.length);
  }, [shots.length]);

  useEffect(() => {
    const activeThumb = thumbRefs.current[activeShot];
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeShot]);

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
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === "ArrowRight") {
        if (isRtl) goPrev();
        else goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, galleryOpen, onClose, isRtl, goNext, goPrev]);

  const currentShot = shots[activeShot] || shots[0];

  return (
    <Portal>
      <AnimatePresence>
        {project && (
          <motion.div
            className="dev-modal-backdrop project-detail-backdrop"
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
              className={`dev-modal project-detail-modal ${shots.length > 0 ? "has-shots" : ""}`}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.985, transition: { duration: 0.18 } }}
              transition={{ duration: 0.34, ease: EASE_EXPO }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="project-detail-handle" aria-hidden="true" />

              <div className="dev-modal-head project-detail-head">
                <div className="project-detail-title-wrap">
                  <div className="project-detail-title-row">
                    <h2 className="h2 project-detail-title">{project.name}</h2>
                    {showVersion && <span className="project-detail-version">v{project.version}</span>}
                    {project.year && <span className="project-detail-version">{project.year}</span>}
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
                      <span className={`tag ${project.origin === "vibe" || project.origin === "hybrid" ? "tag-accent" : ""}`}>
                        {project.origin === "vibe" ? (
                          <Sparkles size={11} />
                        ) : project.origin === "hybrid" ? (
                          <Layers size={11} />
                        ) : (
                          <Terminal size={11} />
                        )}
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

                <button
                  type="button"
                  className="icon-btn project-detail-close"
                  onClick={onClose}
                  aria-label={lang === "fa" ? "بستن" : "Close"}
                >
                  <X size={16} />
                </button>
              </div>

              <div className={`project-detail-scroll ${shots.length > 0 ? "has-shots" : ""}`}>
                {shots.length > 0 && currentShot && (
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
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={`ambient-${currentShot}-${activeShot}`}
                          className="project-shot-ambient"
                          src={withBase(currentShot)}
                          alt=""
                          aria-hidden="true"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.24 }}
                        />
                      </AnimatePresence>

                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={`main-${currentShot}-${activeShot}`}
                          className="project-shot-main"
                          src={withBase(currentShot)}
                          alt={`${project.name} screenshot ${activeShot + 1}`}
                          loading="eager"
                          initial={{ opacity: 0, scale: 0.99 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 1.01 }}
                          transition={{ duration: 0.22, ease: EASE_EXPO }}
                        />
                      </AnimatePresence>

                      {shots.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="project-shot-nav project-shot-prev"
                            onClick={(e) => {
                              e.stopPropagation();
                              goPrev();
                            }}
                            aria-label={lang === "fa" ? "تصویر قبلی" : "Previous screenshot"}
                          >
                            {isRtl ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                          </button>
                          <button
                            type="button"
                            className="project-shot-nav project-shot-next"
                            onClick={(e) => {
                              e.stopPropagation();
                              goNext();
                            }}
                            aria-label={lang === "fa" ? "تصویر بعدی" : "Next screenshot"}
                          >
                            {isRtl ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                          </button>
                        </>
                      )}

                      <div className="project-shot-overlay-bar">
                        {shots.length > 1 && (
                          <span className="project-shot-counter">
                            {activeShot + 1} / {shots.length}
                          </span>
                        )}
                        <span className="project-shot-expand">
                          <Maximize2 size={12} />
                          <span>{lang === "fa" ? "نمای گالری" : "Gallery"}</span>
                        </span>
                      </div>
                    </div>

                    {shots.length > 1 && (
                      <div className="project-shot-thumbs" role="tablist" aria-label={t.projectsPage.screenshotsLabel}>
                        {shots.map((src, idx) => (
                          <button
                            key={`${src}-${idx}`}
                            ref={(el) => {
                              thumbRefs.current[idx] = el;
                            }}
                            type="button"
                            role="tab"
                            aria-selected={idx === activeShot}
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
                  {project.role?.[lang] && (
                    <div className="project-detail-role">
                      <span className="project-detail-section-label">
                        {lang === "fa" ? "نقش من" : "My role"}
                      </span>
                      <span style={{ fontSize: 13.5, color: "var(--text)" }}>{project.role[lang]}</span>
                    </div>
                  )}
                  {project.detail[lang] && (
                    <p className="project-detail-text">{project.detail[lang]}</p>
                  )}
                  {project.highlights?.[lang] && project.highlights[lang].length > 0 && (
                    <div className="project-detail-highlights">
                      <span className="project-detail-section-label">
                        {lang === "fa" ? "نکات کلیدی و معماری" : "Key highlights"}
                      </span>
                      <ul>
                        {project.highlights[lang].map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {project.tags.length > 0 && (
                    <div className="project-detail-tags-section">
                      <span className="project-detail-section-label">
                        {lang === "fa" ? "ابزارها و برچسب‌ها" : "Stack & tags"}
                      </span>
                      <div className="tag-row">
                        {project.tags.map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="project-detail-foot">
                <div className="project-detail-actions">
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <span>{t.projectsPage.demo}</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                  {project.visibility === "public" && project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn btn-sm">
                      <span>{t.projectsPage.repo}</span>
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
                <button type="button" className="btn btn-sm project-detail-foot-close" onClick={onClose}>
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
