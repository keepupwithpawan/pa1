"use client";
import { LazyMotion, MotionConfig, domAnimation, useScroll, useTransform, type UseScrollOptions } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type ReactNode, type RefObject } from "react";

const SEEN = "100000px 0px -8% 0px";
const OUT = [0.2, 0.7, 0.2, 1] as const;

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

const QUERY = "(prefers-reduced-motion: reduce)";
/** True when the visitor asked for less motion. Scroll-linked effects check this; MotionConfig covers the rest. */
export function useStill() {
  return useSyncExternalStore(
    (cb) => { const q = matchMedia(QUERY); q.addEventListener("change", cb); return () => q.removeEventListener("change", cb); },
    () => matchMedia(QUERY).matches,
    () => false,
  );
}

/** Scroll reveal. The huge top margin means anything already scrolled past counts as seen, so fast flicks and anchor jumps never leave gaps. */
export function Reveal({
  children, className, y = 28, x = 0, rotate = 0, scale = 1, delay = 0, duration = 0.8,
}: {
  children: ReactNode; className?: string; y?: number; x?: number | string; rotate?: number; scale?: number; delay?: number; duration?: number;
}) {
  return (
    <m.div data-reveal className={className}
      initial={{ opacity: 0, y, x, rotate, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, margin: SEEN }}
      transition={{ duration, delay, ease: OUT }}>
      {children}
    </m.div>
  );
}

/** Words of a heading rise into place, one after another. Put it inside the heading element. */
export function Rise({ text, stagger = 0.06, delay = 0 }: { text: string; stagger?: number; delay?: number }) {
  return (
    <m.span initial="off" whileInView="on" viewport={{ once: true, margin: SEEN }} transition={{ staggerChildren: stagger, delayChildren: delay }}>
      {text.split(" ").map((w, i) => (
        <span key={i}>{i > 0 && " "}
          <span className="rise-w"><m.span data-reveal variants={{ off: { y: "115%", rotate: 5 }, on: { y: 0, rotate: 0, transition: { duration: 0.95, ease: OUT } } }}>{w}</m.span></span>
        </span>
      ))}
    </m.span>
  );
}

/** Scroll progress as a plain value. Going through a function keeps every linked style on the same clock. */
export function useProgress(target: RefObject<HTMLElement | null>, offset: UseScrollOptions["offset"]) {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, (v) => v);
}

type Range = [number | string, number | string];
/** Moves its contents while the block crosses the screen. Ranges run from entering at the bottom to leaving at the top. */
export function Drift({
  children, className, inner, x = [0, 0], y = [0, 0], rotate = [0, 0], scale = [1, 1], offset = ["start end", "end start"],
}: {
  children: ReactNode; className?: string; inner?: string; x?: Range; y?: Range; rotate?: [number, number]; scale?: [number, number]; offset?: UseScrollOptions["offset"];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  const p = useProgress(ref, offset);
  const style = {
    x: useTransform(p, [0, 1], x as string[]), y: useTransform(p, [0, 1], y as string[]),
    rotate: useTransform(p, [0, 1], rotate), scale: useTransform(p, [0, 1], scale),
  };
  return <div ref={ref} className={className}><m.div className={inner} style={still ? { x: 0, y: 0, rotate: 0, scale: 1 } : style}>{children}</m.div></div>;
}

/** Holds the screen while its row travels sideways with the scroll. Falls back to a plain sideways scroller for reduced motion. */
export function Sideways({ children, className = "", head, label }: { children: ReactNode; className?: string; head?: ReactNode; label: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const still = useStill();
  const p = useProgress(outer, ["start start", "end end"]);
  const x = useTransform(p, (v) => -v * dist);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - document.documentElement.clientWidth));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  /* Tabbing to a photo that is off to the side scrolls the page to where it shows. */
  function onFocus(e: FocusEvent<HTMLDivElement>) {
    if (still || !outer.current || !track.current || !e.target.matches(":focus-visible")) return;
    const t = e.target.getBoundingClientRect();
    const left = t.left - track.current.getBoundingClientRect().left;
    const want = Math.min(dist, Math.max(0, left - (innerWidth - t.width) / 2));
    const top = outer.current.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + want, behavior: "instant" });
  }
  return (
    <div ref={outer} className={className} style={still ? undefined : { height: `calc(100svh + ${dist}px)` }}>
      <div className={still ? "py-16" : "sticky top-0 flex h-svh flex-col justify-center overflow-clip"}>
        {head}
        <div className={still ? "overflow-x-auto" : ""} role="group" aria-label={label}>
          <m.div ref={track} className="sideways-track" style={still ? { x: 0 } : { x }} onFocus={onFocus}>{children}</m.div>
        </div>
      </div>
    </div>
  );
}
