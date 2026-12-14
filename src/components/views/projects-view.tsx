"use client";

import { useState } from "react";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";
import { OriginChip, VisibilityChip, ProjectCard } from "@/components/project-card";
import { IconGitHub } from "@/components/icons";
import { comingSoon, projects, type Category } from "@/data/projects";
import { site } from "@/data/site";

type Filter = "all" | Category;

export function ProjectsView() {
  const { lang, t } = useLang();
  const [filter, setFilter] = useState<Filter>("all");

  const shown = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  const countFor = (c: Filter) => (c === "all" ? projects.length : projects.filter((p) => p.category === c).length);
  const tabs: Filter[] = ["all", "code", "design", "content"];

  return (
    <div className="wrap page-head">
      <Reveal>
        <span className="eyebrow">{t.projects.eyebrow}</span>
        <h1 className="h1">{t.projects.title}</h1>
        <p className="lead">{t.projects.lead}</p>
      </Reveal>

      {/* legend — the honesty system */}
      <Reveal delay={90}>
        <div className="legend" style={{ marginTop: 28 }}>
          <div className="legend-row">
            <span className="legend-label">{t.projects.legendOrigin}</span>
            <OriginChip origin="vibe" />
            <span>{t.projects.vibeNote}</span>
          </div>
          <div className="legend-row">
            <span className="legend-label" aria-hidden="true" />
            <OriginChip origin="hand" />
            <span>{t.projects.handNote}</span>
          </div>
          <div className="legend-row">
            <span className="legend-label">{t.projects.legendAccess}</span>
            <VisibilityChip visibility="public" />
            <span>{t.projects.pubNote}</span>
          </div>
          <div className="legend-row">
            <span className="legend-label" aria-hidden="true" />
            <VisibilityChip visibility="private" />
            <span>{t.projects.privNote}</span>
          </div>
        </div>
      </Reveal>

      {/* filters */}
      <div className="ftabs" role="tablist">
        {tabs.map((c) => (
          <button
            key={c}
            className={`ftab ${filter === c ? "on" : ""}`}
            onClick={() => setFilter(c)}
            role="tab"
            aria-selected={filter === c}
          >
            {t.projects.cats[c]}
            <span className="n">{countFor(c)}</span>
          </button>
        ))}
      </div>

      {/* grid */}
      <div className="pgrid">
        {shown.map((p, i) => (
          <Reveal key={p.slug} delay={i * 80}>
            <ProjectCard p={p} />
          </Reveal>
        ))}
      </div>

      {/* coming soon — separate, on purpose */}
      <Reveal>
        <div className="section-head" style={{ marginTop: 56, marginBottom: 20 }}>
          <span className="eyebrow">{t.projects.soonEyebrow}</span>
          <h2 className="h2" style={{ fontSize: 24 }}>
            {t.projects.soonTitle}
          </h2>
        </div>
        {comingSoon.length === 0 ? (
          <div className="soon-card">
            <span className="soon-glyph" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span style={{ fontSize: 14 }}>{t.projects.soonEmpty}</span>
          </div>
        ) : (
          <div className="pgrid">
            {comingSoon.map((s) => (
              <div key={s.slug} className="card">
                <div className="pcard-head">
                  <h3 className="pcard-name">{s.name}</h3>
                  <span className="chip chip-cat">{t.projects.cats[s.category]}</span>
                </div>
                <p className="pcard-detail">{lang === "fa" ? s.hint.fa : s.hint.en}</p>
              </div>
            ))}
          </div>
        )}
      </Reveal>

      {/* public repos link */}
      <Reveal delay={80}>
        <p style={{ marginTop: 40, textAlign: "center" }}>
          <a className="plink" href={site.github} target="_blank" rel="noreferrer">
            <IconGitHub size={14} />
            github.com/{site.handle}
          </a>
        </p>
      </Reveal>
    </div>
  );
}
