import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useReducedMotion } from "framer-motion";

/* ── Motion vocabulary ────────────────────────────────────
   One shared easing family; nothing bounces randomly.
   Expo for entrances (arrives, then settles),
   smooth for micro-interactions.
   ────────────────────────────────────────────────────────── */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

/* ── Page transition: the page drifts in out of focus ───── */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        y: -12,
        filter: "blur(8px)",
        transition: { duration: 0.26, ease: EASE_SMOOTH },
      }}
      transition={{ duration: 0.55, ease: EASE_EXPO }}
    >
      {children}
    </motion.main>
  );
}

/* ── Scroll reveal: rise + de-blur, once ────────────────── */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  blur = 8,
  className = "",
  amount = "some",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  blur?: number;
  className?: string;
  amount?: "some" | "all" | number;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.75, delay, ease: EASE_EXPO }}
    >
      {children}
    </motion.div>
  );
}

/* ── Masked line reveal (headline entrance) ─────────────── */
export function MaskLine({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className="line-mask">
      <motion.span
        className={`line-inner ${className}`}
        initial={{ y: "112%", filter: "blur(7px)" }}
        animate={{ y: "0%", filter: "blur(0px)" }}
        transition={{ duration: 0.95, delay, ease: EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ── Periodic character/word blur + fade identity switcher ── */
export function MorphingIdentity({
  primary,
  secondary,
  intervalMs = 4600,
}: {
  primary: string;
  secondary: string;
  intervalMs?: number;
}) {
  const reduce = useReducedMotion();
  const [showSecondary, setShowSecondary] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => {
      setShowSecondary((prev) => !prev);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, paused, reduce]);

  const current = showSecondary ? secondary : primary;
  const isLatin = /^[A-Za-z0-9@._-\s]+$/.test(current);
  // For Latin (e.g. PhysLVR): letter-by-letter; for Persian/Arabic: word-by-word to preserve cursive joining
  const tokens = isLatin
    ? Array.from(current)
    : current.split(/(\s+)/).filter((tok) => tok.length > 0);

  return (
    <span
      className="morph-id-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => setShowSecondary((v) => !v)}
      title={showSecondary ? primary : secondary}
    >
      <span className="morph-id-sizer" aria-hidden="true">
        {primary}
      </span>
      <span className="morph-id-sizer is-handle" aria-hidden="true">
        {secondary}
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={current}
          className={`morph-id-text ${showSecondary ? "is-handle" : ""}`}
          dir={isLatin ? "ltr" : undefined}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: isLatin ? 0.035 : 0.09,
              },
            },
            exit: {
              transition: {
                staggerChildren: isLatin ? 0.02 : 0.05,
                staggerDirection: -1,
              },
            },
          }}
        >
          {tokens.map((tok, i) => (
            <motion.span
              key={`${current}-${i}`}
              style={{
                display: "inline-block",
                whiteSpace: tok === " " || /^\s+$/.test(tok) ? "pre" : undefined,
              }}
              variants={
                reduce
                  ? {
                      hidden: { opacity: 0 },
                      visible: { opacity: 1, transition: { duration: 0.25 } },
                      exit: { opacity: 0, transition: { duration: 0.15 } },
                    }
                  : {
                      hidden: { opacity: 0, y: 9, filter: "blur(8px)" },
                      visible: {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.5, ease: EASE_EXPO },
                      },
                      exit: {
                        opacity: 0,
                        y: -7,
                        filter: "blur(8px)",
                        transition: { duration: 0.28, ease: EASE_SMOOTH },
                      },
                    }
              }
            >
              {tok}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ══════════════════════════════════════════════════════════
   Isometric wave field — the hero visual.
   Neutral architectural slate & cloudy-silver tones.
   ══════════════════════════════════════════════════════════ */

const S = 25;
const N = 7;
const CX = 210;
const CY = 96;

function iso(i: number, j: number, z: number): [number, number] {
  return [CX + (i - j) * S, CY + (i + j) * S * 0.5 - z];
}

function planePoints(z: number, inset = 0): string {
  const pts = [
    iso(inset, inset, z),
    iso(N - inset, inset, z),
    iso(N - inset, N - inset, z),
    iso(inset, N - inset, z),
  ];
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function facePoints(a: [number, number], b: [number, number], depth: number): string {
  const [i1, j1] = a;
  const [i2, j2] = b;
  const pts = [
    iso(i1, j1, 0),
    iso(i2, j2, 0),
    iso(i2, j2, -depth),
    iso(i1, j1, -depth),
  ];
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

export function HeroVisual() {
  const reduce = useReducedMotion();
  const waveRefs = useRef<(SVGPolylineElement | null)[]>([]);
  const LINES = 6;

  useAnimationFrame((t) => {
    if (reduce) return;
    const time = t / 1000;
    for (let l = 0; l < LINES; l++) {
      const el = waveRefs.current[l];
      if (!el) continue;
      const j = 1 + l * 1.0;
      const pts: string[] = [];
      for (let i = 0; i <= N; i += 0.25) {
        const env = 0.35 + 0.65 * Math.sin((Math.PI * i) / N);
        const z =
          17 *
          Math.sin(i * 0.82 + j * 0.62 + time * 0.9) *
          Math.cos(time * 0.35 + j * 0.3) *
          env;
        const [x, y] = iso(i, j, z);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      el.setAttribute("points", pts.join(" "));
    }
  });

  const staticLine = (j: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= N; i += 0.25) {
      const env = 0.35 + 0.65 * Math.sin((Math.PI * i) / N);
      const z = 17 * Math.sin(i * 0.82 + j * 0.62) * env;
      const [x, y] = iso(i, j, z);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <div className="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 420 400" fill="none" style={{ direction: "ltr" }}>
        <defs>
          <linearGradient id="hv-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--scene-vis-top)" />
            <stop offset="60%" stopColor="var(--scene-vis-mid)" />
            <stop offset="100%" stopColor="var(--scene-vis-deep)" />
          </linearGradient>
          <linearGradient id="hv-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-vis-mid)" />
            <stop offset="100%" stopColor="var(--scene-vis-deep)" />
          </linearGradient>
          <radialGradient id="hv-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="var(--scene-vis-top)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--scene-vis-top)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ground glow */}
        <motion.ellipse
          cx={CX}
          cy={CY + N * S * 0.5 + 34}
          rx="150"
          ry="34"
          fill="url(#hv-glow)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.5, ease: EASE_SMOOTH }}
        />

        {/* lower plate */}
        <motion.g
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.55, ease: EASE_EXPO }}
          style={{ transformOrigin: "210px 210px" }}
        >
          <polygon points={facePoints([1.4, N - 1.4], [1.4, 1.4], 9)} fill="url(#hv-side)" opacity="0.5" />
          <polygon points={facePoints([N - 1.4, N - 1.4], [1.4, N - 1.4], 9)} fill="url(#hv-side)" opacity="0.62" />
          <polygon
            points={planePoints(0, 1.4)}
            transform="translate(0 9)"
            fill="none"
            stroke="var(--scene-border)"
            strokeWidth="1"
          />
          <text
            x={iso(N - 1.4, 1.4, 0)[0] + 10}
            y={iso(N - 1.4, 1.4, 0)[1] + 20}
            fill="var(--scene-text-muted)"
            fontSize="8.5"
            fontFamily="ui-monospace, Menlo, monospace"
            letterSpacing="1.5"
          >
            L-01 · BASE
          </text>
        </motion.g>

        {/* main plate — sides */}
        <motion.g
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: EASE_EXPO }}
          style={{ transformOrigin: "210px 190px" }}
        >
          <polygon points={facePoints([0, N], [0, 0], 13)} fill="url(#hv-side)" />
          <polygon points={facePoints([N, N], [0, N], 13)} fill="url(#hv-side)" opacity="0.85" />
          {/* top face */}
          <polygon points={planePoints(0)} fill="url(#hv-face)" />
          <polygon points={planePoints(0)} fill="none" stroke="var(--scene-vis-stroke)" strokeWidth="1.2" />

          {/* technical labels on the face edges */}
          <text
            x={iso(0, 1.1, 2)[0] - 12}
            y={iso(0, 1.1, 2)[1] + 3}
            fill="var(--scene-text)"
            opacity="0.82"
            fontSize="9"
            fontFamily="ui-monospace, Menlo, monospace"
            letterSpacing="1.6"
          >
            ψ(x, t)
          </text>
          <text
            x={iso(5.4, N, 2)[0] - 34}
            y={iso(5.4, N, 2)[1] + 14}
            fill="var(--scene-text-muted)"
            fontSize="8.5"
            fontFamily="ui-monospace, Menlo, monospace"
            letterSpacing="1.4"
          >
            WAVE FIELD
          </text>

          {/* square corner nodes */}
          {[
            iso(0, 0, 1),
            iso(N, 0, 1),
            iso(N, N, 1),
            iso(0, N, 1),
          ].map(([x, y], idx) => (
            <motion.rect
              key={idx}
              x={x - 2.6}
              y={y - 2.6}
              width="5.2"
              height="5.2"
              fill="var(--scene-text)"
              opacity="0.88"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.88, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.9 + idx * 0.08, ease: EASE_EXPO }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            />
          ))}
        </motion.g>

        {/* wave lines riding the plane */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.75 }}
        >
          {Array.from({ length: LINES }).map((_, l) => (
            <polyline
              key={l}
              ref={(el) => {
                waveRefs.current[l] = el;
              }}
              points={staticLine(1 + l)}
              fill="none"
              stroke={l === LINES - 1 ? "var(--scene-vis-wave)" : "var(--scene-vis-wave-dim)"}
              strokeWidth={l === LINES - 1 ? 1.6 : 1}
              strokeLinecap="round"
            />
          ))}
        </motion.g>

        {/* vertical measure line */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          stroke="var(--scene-text-muted)"
          strokeWidth="1"
        >
          <line
            x1={iso(N, 0, 0)[0] + 14}
            y1={iso(N, 0, 0)[1] - 30}
            x2={iso(N, 0, 0)[0] + 14}
            y2={iso(N, 0, -13)[1] + 6}
          />
          <line x1={iso(N, 0, 0)[0] + 8} y1={iso(N, 0, 0)[1] - 30} x2={iso(N, 0, 0)[0] + 20} y2={iso(N, 0, 0)[1] - 30} />
          <line x1={iso(N, 0, -13)[0] + 8} y1={iso(N, 0, -13)[1] + 6} x2={iso(N, 0, -13)[0] + 20} y2={iso(N, 0, -13)[1] + 6} />
          <text
            x={iso(N, 0, 0)[0] + 22}
            y={iso(N, 0, 0)[1] - 10}
            fill="var(--scene-text-muted)"
            fontSize="8.5"
            fontFamily="ui-monospace, Menlo, monospace"
            letterSpacing="1.2"
          >
            Δh
          </text>
        </motion.g>
      </svg>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   Miniature isometric illustrations for columns.
   Three motifs, one grammar: thin strokes, plates, squares.
   ══════════════════════════════════════════════════════════ */

function MiniPlate({
  ox,
  oy,
  w = 46,
  h = 46,
  fill = "none",
  stroke = "var(--border-strong)",
  className = "",
  opacity = 1,
}: {
  ox: number;
  oy: number;
  w?: number;
  h?: number;
  fill?: string;
  stroke?: string;
  className?: string;
  opacity?: number;
}) {
  const hw = w / 2;
  const hh = h / 4;
  const pts = `${ox},${oy - hh} ${ox + hw},${oy} ${ox},${oy + hh} ${ox - hw},${oy}`;
  return (
    <polygon
      points={pts}
      fill={fill}
      stroke={stroke}
      strokeWidth="1"
      className={className}
      opacity={opacity}
    />
  );
}

export function IsoMini({ motif }: { motif: "layers" | "link" | "signal" }) {
  if (motif === "layers") {
    return (
      <svg viewBox="0 0 180 130" fill="none" aria-hidden="true" style={{ direction: "ltr" }}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} className={`iso-plate iso-lift-${k + 1}`} opacity={1 - k * 0.16}>
            <MiniPlate ox={90} oy={88 - k * 17} fill={k === 0 ? "var(--blue-dim)" : "none"} stroke="var(--border-strong)" />
          </g>
        ))}
        <rect x="87" y="34" width="6" height="6" fill="var(--blue-bright)" opacity="0.9" />
        <line x1="90" y1="37" x2="150" y2="24" stroke="var(--border)" strokeDasharray="3 3" />
        <rect x="148" y="21" width="5" height="5" fill="var(--text-faint)" />
      </svg>
    );
  }

  if (motif === "link") {
    return (
      <svg viewBox="0 0 180 130" fill="none" aria-hidden="true" style={{ direction: "ltr" }}>
        <g className="iso-plate iso-lift-1">
          <MiniPlate ox={52} oy={44} w={40} h={40} fill="var(--blue-dim)" stroke="var(--border-strong)" />
        </g>
        <g className="iso-plate iso-lift-2">
          <MiniPlate ox={126} oy={58} w={40} h={40} stroke="var(--border-strong)" />
        </g>
        <g className="iso-plate iso-lift-3">
          <MiniPlate ox={92} oy={98} w={40} h={40} stroke="var(--border-strong)" />
        </g>
        <path d="M 70 52 L 108 62" stroke="var(--blue-bright)" strokeWidth="1.2" strokeDasharray="4 3" />
        <path d="M 108 66 L 92 90" stroke="var(--blue-bright)" strokeWidth="1.2" strokeDasharray="4 3" />
        <rect x="104" y="58" width="5" height="5" fill="var(--blue-bright)" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 130" fill="none" aria-hidden="true" style={{ direction: "ltr" }}>
      <g className="iso-plate iso-lift-1">
        <MiniPlate ox={90} oy={82} w={88} h={88} stroke="var(--border-strong)" />
      </g>
      <path
        d="M 58 84 Q 74 62, 90 82 T 122 82"
        stroke="var(--blue-bright)"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="iso-plate iso-lift-2"
      />
      <rect x="87" y="60" width="6" height="6" fill="var(--blue-bright)" className="iso-plate iso-lift-3" />
      <line x1="52" y1="82" x2="128" y2="82" stroke="var(--border)" strokeDasharray="3 3" />
    </svg>
  );
}
