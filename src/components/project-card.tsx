import { ExternalLink, GitBranch, Lock, Pencil, Sparkles, Terminal, Trash2 } from "lucide-react";
import { useApp } from "@/context/app-context";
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

  return (
    <article className="card card-hover project-card">
      <div className="project-top">
        <div>
          <h3 className="card-title" style={{ marginBottom: 4 }}>
            {p.name}
          </h3>
          {p.version && (
            <span style={{ fontSize: 12, fontFamily: "var(--font-en)", color: "var(--text-faint)" }}>
              v{p.version}
            </span>
          )}
        </div>

        <div className="project-badges">
          <span className={`badge ${p.origin === "vibe" ? "badge-accent" : ""}`}>
            {p.origin === "vibe" ? <Sparkles size={11} /> : <Terminal size={11} />}
            {p.origin === "vibe" ? t.projectsPage.vibe : t.projectsPage.hand}
          </span>
          <span className={`badge ${p.visibility === "public" ? "badge-green" : ""}`}>
            {p.visibility === "public" ? <GitBranch size={11} /> : <Lock size={11} />}
            {p.visibility === "public" ? t.projectsPage.pub : t.projectsPage.priv}
          </span>
          <span className="badge badge-amber">{p.status}</span>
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
