/** An umbrella seen from directly above: eight scalloped panels. Used by the festival and its card on the hub. */
export function Umbrella({ colors = ["#ff4d8d", "#fff8e6"], className, rim = "#15120e" }: { colors?: string[]; className?: string; rim?: string }) {
  const n = 8, R = 48;
  const p = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)].map((v) => v.toFixed(2)).join(" ");
  };
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M50 50L${p(i, R)}Q${p(i + 0.5, R * 0.9)} ${p(i + 1, R)}Z`} fill={colors[i % colors.length]} stroke={rim} strokeWidth="2.4" strokeLinejoin="round" />
      ))}
      <circle cx="50" cy="50" r="4.5" fill={rim} />
    </svg>
  );
}
