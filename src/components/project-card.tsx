import { ExternalLink, GitBranch, Layers, Lock, Pencil, Sparkles, Terminal, Trash2 } from "lucide-react";
import { useApp } from "@/context/app-context";
import {
  getOriginLabel,
  getStatusLabel,
  supportsVersion,
  supportsVisibility,
} from "@/lib/project-meta";
import type { Project } from "@/lib/types";

export function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit?: (p: Project) => void;
  onDelete?: (slug: string) => void;
}) {
  const { lang, t, devToolsActive } = useApp();
  const p = project;
  const originLabel = getOriginLabel(p.category, p.origin, lang);
  const statusLabel = getStatusLabel(p.status, lang);
  const showVersion = supportsVersion(p.category) && Boolean(p.version);
  const showVisibility = supportsVisibility(p.category) && Boolean(p.visibility);

  return (
    <article className="card card-hover project-card">
      <div className="project-top">
        <div>
          <h3 className="card-title" style={{ marginBottom: 4 }}>
            {p.name}
          </h3>
          {showVersion && (
            <span style={{ fontSize: 12, fontFamily: "var(--font-en)", color: "var(--text-faint)" }}>
              v{p.version}
            </span>
          )}
        </div>

        <div className="project-badges">
          {originLabel && (
            <span className={`badge ${p.origin === "vibe" || p.origin === "hybrid" ? "badge-accent" : ""}`}>
              {p.origin === "vibe" ? <Sparkles size={11} /> : p.origin === "hybrid" ? <Layers size={11} /> : <Terminal size={11} />}
              {originLabel}
            </span>
          )}
          {showVisibility && (
            <span className={`badge ${p.visibility === "public" ? "badge-green" : ""}`}>
              {p.visibility === "public" ? <GitBranch size={11} /> : <Lock size={11} />}
              {p.visibility === "public" ? t.projectsPage.pub : t.projectsPage.priv}
            </span>
          )}
          {statusLabel && <span className="badge badge-amber">{statusLabel}</span>}
        </div>
      </div>

      <p className="card-desc" style={{ color: "var(--text)", fontWeight: 500 }}>
        {p.desc[lang]}
      </p>
      <p className="card-desc" style={{ fontSize: 13.5 }}>
        {p.detail[lang]}
      </p>

      <div className="tag-row">
        {p.tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>

      <div className="project-footer">
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {p.visibility === "public" && p.repoUrl && (
            <a href={p.repoUrl} target="_blank" rel="noreferrer" className="text-link">
              {t.projectsPage.repo}
              <ExternalLink size={13} />
            </a>
          )}
          {p.demoUrl && (
            <a href={p.demoUrl} target="_blank" rel="noreferrer" className="text-link">
              {t.projectsPage.demo}
              <ExternalLink size={13} />
            </a>
          )}
          {p.visibility === "private" && !p.demoUrl && (
            <span style={{ color: "var(--text-faint)", fontSize: 12.5 }}>
              {t.projectsPage.priv}
            </span>
          )}
        </div>

        {import.meta.env.DEV && devToolsActive && (onEdit || onDelete) && (
          <div className="dev-action-strip">
            {onEdit && (
              <button type="button" className="dev-btn" onClick={() => onEdit(p)}>
                <Pencil size={12} />
                {lang === "fa" ? "ویرایش" : "Edit"}
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="dev-btn"
                style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                onClick={() => onDelete(p.slug)}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
