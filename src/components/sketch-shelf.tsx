"use client";

/* Sketchbook shelf — frames render in their true ratios: square (1:1), A5, A4.
   Pieces come from /art/data.json (editable via local Studio or by hand).
   When empty, three quiet frames rest on the shelf — no labels, by design. */

import { useEffect, useState } from "react";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";

type Piece = {
  id: string;
  src: string;
  ratio: "square" | "a5" | "a4";
  title?: string;
  medium?: string;
};

export type ArtData = { pieces: Piece[] };

const EMPTY_FRAMES: Piece["ratio"][] = ["square", "a5", "a4"];

export function SketchShelf() {
  const { lang, t } = useLang();
  const [data, setData] = useState<ArtData | null>(null);

  useEffect(() => {
    fetch("/art/data.json", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ pieces: [] }));
  }, []);

  const pieces = data?.pieces ?? [];
  const has = pieces.length > 0;

  return (
    <div>
      <Reveal>
        <div className="shelf">
          {has
            ? pieces.map((p) => (
                <figure key={p.id} className={`frame ${p.ratio}`} style={{ margin: 0 }}>
                  <div className="in">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.title || "Sketch"} loading="lazy" />
                  </div>
                  {p.title || p.medium ? (
                    <figcaption className="frame-caption">{lang === "fa" && p.medium ? p.medium : p.title || p.medium}</figcaption>
                  ) : null}
                </figure>
              ))
            : EMPTY_FRAMES.map((r) => (
                <div key={r} className={`frame ${r}`}>
                  <div className="in" />
                </div>
              ))}
        </div>
      </Reveal>
      {!has ? (
        <Reveal delay={120}>
          <p style={{ textAlign: "center", color: "var(--text-3)", fontSize: 13.5, marginTop: 26 }}>{t.sketch.empty}</p>
        </Reveal>
      ) : null}
    </div>
  );
}
