"use client";

import { useState } from "react";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";

export function AboutView() {
  const { t } = useLang();
  const [open, setOpen] = useState<number>(0);

  return (
    <div className="wrap page-head">
      <Reveal>
        <span className="eyebrow">{t.about.eyebrow}</span>
        <h1 className="h1">{t.about.title}</h1>
        <p className="lead">{t.about.lead}</p>
      </Reveal>

      {/* ─── layer stack ─── */}
      <Reveal delay={90}>
        <div className="section-head" style={{ marginTop: 44, marginBottom: 18 }}>
          <span className="eyebrow">{t.about.layersEyebrow}</span>
        </div>
      </Reveal>
      <Reveal delay={120}>
        <div className="lstack">
          {t.about.layers.map((l, i) => (
            <div key={l.i} className={`layer ${open === i ? "open" : ""}`}>
              <button className="layer-btn" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                <span className="layer-idx">{l.i}</span>
                <span className="layer-title">{l.t}</span>
                <span className="layer-hint">{open === i ? t.about.closeHint : t.about.openHint}</span>
              </button>
              <div className="layer-body">
                <div>
                  <p className="layer-inner">{l.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ─── timeline ─── */}
      <Reveal>
        <div className="section-head" style={{ marginTop: 64, marginBottom: 10 }}>
          <span className="eyebrow">{t.about.tlEyebrow}</span>
          <h2 className="h2">{t.about.tlTitle}</h2>
        </div>
      </Reveal>
      <Reveal delay={100}>
        <ul className="timeline">
          {t.about.timeline.map((e) => (
            <li key={e.what} className={`tl-item ${e.now ? "now" : ""}`}>
              <span className="tl-when" dir="ltr" style={{ display: "inline-block" }}>
                {e.when}
              </span>
              <div className="tl-what">{e.what}</div>
              <p className="tl-note">{e.note}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      {/* ─── skills ─── */}
      <Reveal>
        <div className="section-head" style={{ marginTop: 64, marginBottom: 10 }}>
          <span className="eyebrow">{t.about.skEyebrow}</span>
          <h2 className="h2">{t.about.skTitle}</h2>
        </div>
      </Reveal>
      <div className="skgrid">
        {t.about.skills.map((g, i) => (
          <Reveal key={g.group} delay={i * 90}>
            <div className="card" style={{ height: "100%" }}>
              <div className="sk-group">
                <div className="sk-gt">{g.group}</div>
                {g.items.map(([name, v]) => (
                  <div key={name} className="sk-row">
                    {name}
                    <div className="sk-bar">
                      <i style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={120}>
        <p className="about-note">{t.about.note}</p>
      </Reveal>
      <div style={{ height: 30 }} />
    </div>
  );
}
