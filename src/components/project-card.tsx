"use client";

import { useLang, } from "@/components/lang";
import { IconGitHub, IconGlobe, IconLock, IconArrowPlain } from "@/components/icons";
import type { Project } from "@/data/projects";

export function OriginChip({ origin }: { origin: "vibe" | "hand" }) {
  const { t } = useLang();
  if (origin === "vibe") return <span className="chip chip-vibe">{t.projects.vibe}</span>;
  return <span className="chip chip-hand">{t.projects.hand}</span>;
}

export function VisibilityChip({ visibility }: { visibility: "public" | "private" }) {
  const { t } = useLang();
  if (visibility === "private")
    return (
      <span className="chip chip-priv">
        <IconLock />
        {t.projects.private}
      </span>
    );
  return (
    <span className="chip">
      <IconGlobe />
      {t.projects.public}
    </span>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  const { lang, t } = useLang();
  const desc = lang === "fa" ? p.desc.fa : p.desc.en;
  const detail = lang === "fa" ? p.detail.fa : p.detail.en;
  const catLabel = t.projects.cats[p.category];

  return (
    <article className="card card-hover">
      <div className="pcard-head">
        <h3 className="pcard-name">{p.name}</h3>
        <span className="chip chip-cat">{catLabel}</span>
      </div>
      <p className="pcard-desc">{desc}</p>
      <p className="pcard-detail">{detail}</p>
      <div className="pcard-tags">
        {p.tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>
      <div className="pcard-foot">
        <div className="pcard-meta">
          <span className="status-dot" aria-hidden="true" />
          <span className="chip-row">
            <OriginChip origin={p.origin} />
            <VisibilityChip visibility={p.visibility} />
          </span>
        </div>
        <div className="pcard-links">
          {p.version ? <span dir="ltr">v{p.version}</span> : null}
          {p.repoUrl ? (
            <a className="plink" href={p.repoUrl} target="_blank" rel="noreferrer">
              <IconGitHub size={14} />
              {t.projects.repo}
            </a>
          ) : null}
          {p.demoUrl ? (
            <a className="plink" href={p.demoUrl} target="_blank" rel="noreferrer">
              <IconArrowPlain size={13} />
              Demo
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
