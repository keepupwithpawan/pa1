import Image from "next/image";
import type { Img } from "@/data/events/types";

/* Cusped Rajasthani arch, drawn in a 100 x 150 box. */
const side = [[8, 64], [8.5, 46], [14.5, 31], [24.5, 19.5], [36, 12]] as const;
export function archPath(sx: number, sy: number) {
  const f = (x: number, y: number) => `${+(x * sx).toFixed(4)} ${+(y * sy).toFixed(4)}`;
  const arc = (a: readonly [number, number], b: readonly [number, number]) => {
    const r = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.58;
    return `A${f(r, r)} 0 0 1 ${f(b[0], b[1])}`;
  };
  const right = [...side].reverse().map(([x, y]) => [100 - x, y] as const);
  let d = `M${f(8, 150)}L${f(8, 64)}`;
  for (let i = 1; i < side.length; i++) d += arc(side[i - 1], side[i]);
  d += `C${f(39, 4)} ${f(46, 7)} ${f(50, 0)}C${f(54, 7)} ${f(61, 4)} ${f(64, 12)}`;
  for (let i = 1; i < right.length; i++) d += arc(right[i - 1], right[i]);
  return `${d}L${f(92, 150)}Z`;
}

/** Render once per page; every Arch refers to it. */
export function ArchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <clipPath id="jharokha" clipPathUnits="objectBoundingBox"><path d={archPath(0.01, 1 / 150)} /></clipPath>
    </svg>
  );
}
export function Arch({ image, sizes, eager, className = "", line = "#b98a3c" }: { image: Img; sizes: string; eager?: boolean; className?: string; line?: string }) {
  return (
    <div className={`arch ${className}`}>
      <div className="arch-clip">
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: image.focus }} preload={eager} />
      </div>
      <svg className="arch-line" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
        <path d={archPath(1, 1)} fill="none" stroke={line} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
