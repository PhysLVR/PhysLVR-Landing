/* Monogram: three strata in a rounded square — surface, structure (accent), core. */

export function Monogram({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="42" height="42" rx="12.5" fill="#101216" stroke="rgba(94,234,212,0.4)" strokeWidth="1.4" />
      <rect x="13" y="14.5" width="21" height="3.4" rx="1.7" fill="#e9ecef" />
      <rect x="13" y="22.3" width="27" height="3.4" rx="1.7" fill="#5eead4" />
      <rect x="13" y="30.1" width="13.5" height="3.4" rx="1.7" fill="#67707d" />
    </svg>
  );
}

export function IconGitHub({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 2.89-.39c.98 0 1.97.13 2.89.39 2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function IconTelegram({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.91 3.79 20.3 20.84c-.25 1.21-.98 1.5-2 .94l-5.5-4.07-2.66 2.57c-.3.3-.55.55-1.1.55-.72 0-.6-.27-.84-.95L6.3 13.7l-5.45-1.7c-1.18-.35-1.18-1.16.25-1.72l21.26-8.2c.97-.43 1.9.24 1.55 1.71Z" />
    </svg>
  );
}

export function IconLock({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function IconGlobe({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

export function IconArrow({ size = 14 }: { size?: number }) {
  return (
    <svg className="btn-arrow" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconArrowPlain({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* Isometric strata stack for the hero */
export function StrataArt() {
  return (
    <svg viewBox="0 0 440 350" aria-hidden="true">
      <defs>
        <linearGradient id="pTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(94,234,212,0.14)" />
          <stop offset="1" stopColor="rgba(94,234,212,0.03)" />
        </linearGradient>
        <linearGradient id="pMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.055)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.015)" />
        </linearGradient>
      </defs>
      {/* connectors */}
      <g stroke="rgba(255,255,255,0.14)" strokeDasharray="3 5">
        <line x1="220" y1="196" x2="220" y2="252" />
        <line x1="396" y1="122" x2="396" y2="178" />
        <line x1="44" y1="122" x2="44" y2="178" />
        <line x1="220" y1="118" x2="220" y2="174" />
      </g>
      {/* bottom plane */}
      <g>
        <polygon points="220,174 396,250 220,326 44,250" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
        <polygon points="220,174 396,250 220,326 44,250" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
      </g>
      {/* middle plane (floats) */}
      <g className="float">
        <polygon points="220,118 396,194 220,270 44,194" fill="url(#pMid)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <line x1="220" y1="118" x2="220" y2="106" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
      </g>
      {/* top plane — the accent surface */}
      <g>
        <polygon points="220,40 396,116 220,192 44,116" fill="url(#pTop)" stroke="rgba(94,234,212,0.5)" strokeWidth="1.4" />
        {/* strata marks on top plane */}
        <line x1="150" y1="103" x2="250" y2="103" stroke="rgba(94,234,212,0.65)" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="165" y1="114" x2="235" y2="114" stroke="rgba(94,234,212,0.4)" strokeWidth="2" strokeLinecap="round" />
        <line x1="178" y1="125" x2="222" y2="125" stroke="rgba(94,234,212,0.25)" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
