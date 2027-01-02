/** Doorway garland: marigold swags and mango leaves. Repeats across any width. */
export function Toran({ className = "" }: { className?: string }) {
  const beads = Array.from({ length: 11 }, (_, i) => {
    const t = i / 11;
    return { x: 120 * t, y: 8 + 4 * 26 * t * (1 - t) };
  });
  return (
    <svg className={`toran block h-[74px] w-full ${className}`} aria-hidden="true">
      <defs>
        <pattern id="toran" width="120" height="74" patternUnits="userSpaceOnUse">
          <path d="M0 8Q60 60 120 8" fill="none" stroke="#4f6b3a" strokeWidth="1.5" />
          {beads.map((b, i) => (
            <g key={i}>
              <circle cx={b.x} cy={b.y} r="6.6" fill={i % 2 ? "#d9701c" : "#eda52f"} />
              <circle cx={b.x} cy={b.y} r="3.6" fill={i % 2 ? "#eda52f" : "#d9701c"} />
            </g>
          ))}
          <circle cx="120" cy="8" r="6.6" fill="#eda52f" /><circle cx="120" cy="8" r="3.6" fill="#d9701c" />
          {[0, 120].map((x) => (
            <g key={x}>
              <path d={`M${x} 14q-9 16 0 40q9-24 0-40z`} fill="#4f6b3a" />
              <circle cx={x} cy="60" r="5.5" fill="#d9701c" /><circle cx={x} cy="60" r="2.8" fill="#eda52f" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="74" fill="url(#toran)" />
    </svg>
  );
}
