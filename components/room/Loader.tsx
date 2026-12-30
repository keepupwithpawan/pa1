"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { projector } from "./framing";
import lights from "./loaderLights.json";

/** On a very slow connection, waiting shouldn't be the only choice. */
const PATIENCE = 10_000;

/** The same soft dot the room draws for a bulb (useGlows in Room.tsx), as a CSS gradient. */
const GLOW = `radial-gradient(closest-side,${[0, 0.08, 0.1, 0.125, 0.15, 0.17, 0.22, 0.3, 0.4, 0.5, 0.65, 0.8, 1]
  .map((d) => {
    const t = Math.min(1, Math.max(0, (0.17 - d) / 0.09));
    const core = t * t * (3 - 2 * t);
    const halo = (1 - d) ** 2.6 * 0.42;
    const color = [halo + core, 0.62 * halo + 0.9 * core, 0.27 * halo + 0.7 * core].map((v) => Math.min(1, v));
    const alpha = Math.max(...color);
    const [r, g, b] = color.map((v) => Math.round((v / (alpha || 1)) * 255));
    return `rgb(${r} ${g} ${b}/${alpha.toFixed(3)}) ${d * 100}%`;
  })
  .join()})`;

interface Props {
  name: string;
  /** From 0 to 1. */
  progress: number;
  /** The room is drawn and waiting underneath. */
  ready: boolean;
  onLit: () => void;
  onSkip: () => void;
}

/**
 * The room in the dark. Its fairy lights come on one by one as it loads, each
 * where it hangs in the room, so in the end only the darkness has to fade.
 */
export function Loader({ name, progress, ready, onLit, onSkip }: Props) {
  const [size, setSize] = useState<[number, number]>();
  const [slow, setSlow] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const string = useRef<HTMLDivElement>(null);
  const latest = useRef({ progress, ready, onLit });
  latest.current = { progress, ready, onLit };

  useLayoutEffect(() => {
    const measure = () => setSize([box.current!.clientWidth, box.current!.clientHeight]);
    measure();
    window.addEventListener("resize", measure);
    const timer = setTimeout(() => setSlow(true), PATIENCE);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(timer);
    };
  }, []);

  // Files arrive in bursts; the lights catch up at an even pace. Set directly on
  // the elements, as the browser has enough to do.
  useEffect(() => {
    let lit = 0;
    let last = performance.now();
    let frame = requestAnimationFrame(function light(now) {
      const { progress: p, ready: done, onLit: finish } = latest.current;
      // The first frame can be stamped earlier than the moment it was asked for.
      const dt = Math.min(Math.max(now - last, 0), 50) / 1000;
      last = now;
      // The last few wait until the room is really there.
      const target = done ? lights.length : Math.min(p, 0.94) * lights.length;
      const was = Math.floor(lit);
      lit = Math.min(target, lit + dt * (done ? 130 : 12 + (target - lit) * 3));
      for (let i = was; i < Math.floor(lit); i++) (string.current!.children[i] as HTMLElement).style.opacity = "1";
      if (lit < lights.length) frame = requestAnimationFrame(light);
      else finish();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const place = size && projector(...size);
  return (
    <motion.div
      ref={box}
      data-loader
      exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 2.2, delay: 0.35, ease: "easeInOut" } }}
      className="absolute inset-0 z-30 overflow-hidden bg-[#0d0b0a] text-white"
    >
      <div ref={string} aria-hidden>
        {lights.map((light, i) => {
          const at = place?.(light as [number, number, number]);
          const wide = at ? Math.max(at.metre * 0.1, 3) : 0;
          return (
            <i
              key={i}
              className="absolute transition-opacity duration-300"
              style={{ opacity: 0, left: at && at.x - wide / 2, top: at && at.y - wide / 2, width: wide, height: wide, background: GLOW }}
            />
          );
        })}
      </div>
      {/* The name and this line sit where the room has its own. */}
      <p className="absolute left-5 top-5 font-serif text-2xl italic tracking-wide md:left-8 md:top-8 md:text-3xl">{name}</p>
      <motion.div exit={{ opacity: 0, transition: { duration: 0.3 } }} className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-7 text-[13px] text-white/85">
        <button
          onClick={onSkip}
          className={`cursor-pointer underline underline-offset-4 transition-opacity duration-700 hover:text-white ${slow ? "" : "invisible opacity-0"}`}
        >
          Taking a while? Go straight to the projects
        </button>
        <p
          role="progressbar"
          aria-label="Loading the room"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="motion-safe:animate-pulse"
        >
          Switching on the lights
        </p>
      </motion.div>
    </motion.div>
  );
}
