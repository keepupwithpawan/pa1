import type { CSSProperties } from "react";

/** The whole identity: a compass needle with one lit and one shaded face. */
export function Needle({ north = "#ff3d14", south = "#141210", className, style }: { north?: string; south?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 1000" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M50 0L100 500H0z" fill={north} /><path d="M50 0L100 500H50z" fill="#000" fillOpacity=".16" />
      <path d="M50 1000L100 500H0z" fill={south} /><path d="M50 1000L0 500H50z" fill={south === "#141210" ? "#fff" : "#000"} fillOpacity=".13" />
      <circle cx="50" cy="500" r="15" fill="#e7e8e2" />
    </svg>
  );
}
