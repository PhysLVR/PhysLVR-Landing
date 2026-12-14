export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-svg"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="5"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.25"
      />
      {/* Architectural wave + vertical axis (physics / minimal monogram) */}
      <path
        d="M9.5 23V9H16.5C19.8 9 22 11.1 22 14C22 16.9 19.8 19 16.5 19H9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M14.5 22.5C16.8 20.6 19.2 20.6 22.5 22.5"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      <rect x="20.2" y="20.8" width="3" height="3" fill="currentColor" />
    </svg>
  );
}
