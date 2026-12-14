"use client";

import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";
import { SketchShelf } from "@/components/sketch-shelf";

export function SketchView() {
  const { t } = useLang();
  return (
    <div className="wrap page-head">
      <Reveal>
        <span className="eyebrow">{t.sketch.eyebrow}</span>
        <h1 className="h1">{t.sketch.title}</h1>
        <p className="lead sketch-lead">{t.sketch.lead}</p>
      </Reveal>
      <div style={{ marginTop: 52, paddingBottom: 40 }}>
        <SketchShelf />
      </div>
    </div>
  );
}
