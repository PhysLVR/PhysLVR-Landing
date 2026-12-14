import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpLeft, ArrowUpRight, ExternalLink, Images, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/context/app-context";
import { useHoverable } from "@/lib/hooks";
import { EASE_EXPO } from "@/components/motion-primitives";
import { getOriginLabel, getStatusLabel, supportsVersion } from "@/lib/project-meta";
import type { Project } from "@/lib/types";

/**
 * A full-width row that expands smoothly on hover (pointer devices) or
 * tap, and opens the full project detail + screenshots modal on click.
 */
export function ProjectRow({
  project,
  index,
  onOpen,
  onEdit,
  onDelete,
}: {
  project: Project;
  index: number;
  onOpen?: (p: Project) => void;
  onEdit?: (p: Project) => void;
  onDelete?: (slug: string) => void;
}) {
  const { lang, t, devToolsActive } = useApp();
  const hoverable = useHoverable();
  const [pinned, setPinned] = useState(false);
  const p = project;

  const [hovering, setHovering] = useState(false);
  const isOpen = hoverable ? hovering : pinned;

  const Arrow = lang === "fa" ? ArrowUpLeft : ArrowUpRight;
  const shotCount = p.screenshots?.length || 0;

  const meta = useMemo(
    () =>
      [
        supportsVersion(p.category) && p.version ? `v${p.version}` : null,
        getStatusLabel(p.status, lang),
        getOriginLabel(p.category, p.origin, lang),
        shotCount > 0 ? `${shotCount} ${lang === "fa" ? "تصویر" : "shots"}` : null,
      ].filter(Boolean) as string[],
    [p.category, p.version, p.status, p.origin, shotCount, lang]
  );

  const handlers = hoverable
    ? {
        onMouseEnter: () => setHovering(true),
        onMouseLeave: () => setHovering(false),
        onFocus: () => setHovering(true),
        onBlur: () => setHovering(false),
      }
    : {};

  function handleHeadClick() {
    if (hoverable) {
      if (onOpen) {
        onOpen(p);
      } else {
        setHovering((v) => !v);
      }
    } else {
      if (pinned && onOpen) {
        onOpen(p);
      } else {
        setPinned((v) => !v);
      }
    }
  }

  return (
    <article
      className={`prow ${isOpen ? "open" : ""}`}
      {...handlers}
      aria-expanded={isOpen}
    >
      <button
        type="button"
        className="prow-head"
        aria-expanded={isOpen}
        onClick={handleHeadClick}
      >
        <span className="prow-idx">{String(index + 1).padStart(2, "0")}</span>
        <span className="prow-name">{p.name}</span>
        <span className="prow-meta">
          {meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </span>
        <span className="prow-arrow">
          <Arrow size={17} strokeWidth={1.7} />
        </span>
      </button>

      <motion.div
        className="prow-body"
        initial={false}
        animate={{
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          height: { duration: isOpen ? 0.55 : 0.4, ease: EASE_EXPO },
          opacity: { duration: isOpen ? 0.4 : 0.2, delay: isOpen ? 0.08 : 0 },
        }}
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
      >
        <div className="prow-body-inner">
          <span className="prow-spacer" />
          <div>
            <p className="prow-desc">{p.desc[lang]}</p>
            <p className="prow-desc" style={{ fontSize: 13.5, marginTop: 8, color: "var(--text-faint)" }}>
              {p.detail[lang]}
            </p>
            <div className="tag-row" style={{ marginTop: 16 }}>
              {p.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="prow-side">
            <div className="prow-links">
              {onOpen && (
                <button
                  type="button"
                  className="text-link"
                  style={{ background: "none", border: 0, padding: "0 0 2px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(p);
                  }}
                >
                  <span>{t.projectsPage.openDetails}</span>
                  <span className="btn-arrow">
                    <Images size={13} />
                  </span>
                </button>
              )}
              {p.visibility === "public" && p.repoUrl && (
                <a
                  href={p.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{t.projectsPage.repo}</span>
                  <span className="btn-arrow">
                    <ExternalLink size={13} />
                  </span>
                </a>
              )}
              {p.demoUrl && (
                <a
                  href={p.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{t.projectsPage.demo}</span>
                  <span className="btn-arrow">
                    <Arrow size={13} />
                  </span>
                </a>
              )}
              {p.visibility === "private" && !p.demoUrl && !p.repoUrl && !onOpen && (
                <span className="mono-label" style={{ display: "inline-flex", gap: 8 }}>
                  <span className="sq-dot" style={{ background: "var(--warn)" }} />
                  {t.projectsPage.priv}
                </span>
              )}
            </div>

            {import.meta.env.DEV && devToolsActive && (onEdit || onDelete) && (
              <div className="dev-action-strip">
                {onEdit && (
                  <button
                    type="button"
                    className="dev-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(p);
                    }}
                  >
                    <Pencil size={12} />
                    {lang === "fa" ? "ویرایش" : "Edit"}
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="dev-btn"
                    style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(p.slug);
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </article>
  );
}
