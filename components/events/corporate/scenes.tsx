"use client";
import { useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useProgress, useStill } from "@/components/events/shared/motion";
import { corporate as c } from "@/data/events/corporate";
import { Needle } from "./needle";
import { Portrait } from "./portrait";

/** Swings after the pointer like a real needle, then gives up and finds north. */
export function HeroNeedle() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  const aim = useRef(0);
  const angle = useSpring(0, { stiffness: 38, damping: 5, mass: 1.1 });
  const p = useProgress(ref, ["start start", "end start"]);
  useEffect(() => {
    if (still) return;
    const point = (deg: number) => { aim.current = deg; angle.set(deg); };
    angle.jump(-130);
    const start = setTimeout(() => point(0), 250);
    let home: ReturnType<typeof setTimeout>;
    const host = ref.current!.parentElement!;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.type === "pointermove") return;
      const r = ref.current!.getBoundingClientRect();
      const to = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
      const from = aim.current;
      point(from + ((((to - from) % 360) + 540) % 360) - 180);
      clearTimeout(home);
      home = setTimeout(() => point(Math.round(aim.current / 360) * 360), 1300);
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    return () => { clearTimeout(start); clearTimeout(home); host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", move); };
  }, [angle, still]);
  const rotate = useTransform(() => angle.get() + p.get() * 75);
  return <div ref={ref} className="n-hero-needle"><m.div style={{ rotate: still ? 0 : rotate }}><Needle south="#a9c9f5" /></m.div></div>;
}

const scatter = [[-38, -40, -50], [30, -46, 35], [44, 18, 80], [-46, 26, -75], [14, 44, 40], [40, -20, -60], [-26, 46, 95], [-42, -12, 50], [36, 40, -35]];
function Loose({ word, i, p }: { word: string; i: number; p: MotionValue<number> }) {
  const [x, y, r] = scatter[i % scatter.length];
  const t = useTransform(p, (v) => Math.pow(1 - Math.min(1, Math.max(0, (v - i * 0.025) / 0.55)), 2));
  return <m.span style={{ x: useTransform(t, (v) => `${v * x}vw`), y: useTransform(t, (v) => `${v * y}svh`), rotate: useTransform(t, (v) => v * r) }}>{word}</m.span>;
}
/** Everything on screen wanders except the needle. Scrolling brings the sentence home. */
export function FixedPoint() {
  const ref = useRef<HTMLElement>(null);
  const still = useStill();
  const p = useProgress(ref, ["start 0.6", "end end"]);
  return (
    <section ref={ref} className={`n-fixed ${still ? "still" : ""}`}>
      <div className="n-fixed-in">
        <Needle north="#e7e8e2" south="#f3b4d4" />
        <h2>{c.about.title.split(" ").map((w, i) => <span key={i}>{still ? <span>{w}</span> : <Loose word={w} i={i} p={p} />} </span>)}</h2>
      </div>
    </section>
  );
}

const pad = (n: number) => String(n).padStart(3, "0");

/** One needle, three bearings. */
export function Tracks() {
  const ref = useRef<HTMLElement>(null);
  const still = useStill();
  const [on, setOn] = useState(0);
  const p = useProgress(ref, ["start start", "end end"]);
  useMotionValueEvent(p, "change", (v) => setOn(Math.min(2, Math.max(0, Math.floor(v * 3)))));
  const aim = useTransform(p, [0, 0.26, 0.4, 0.6, 0.73, 1], [0, 0, 120, 120, 240, 240]);
  const swing = useSpring(aim, { stiffness: 70, damping: 9 });
  const deg = useTransform(aim, (v) => `${pad(Math.round(v))}°`);
  const now = c.tracks[on];
  return (
    <section ref={ref} className="n-tracks" aria-label="Themes">
      <div className={`n-tracks-in t-${now.id}`}>
        <m.p className="n-deg" aria-hidden="true">{deg}</m.p>
        <div className="n-tracks-needle"><m.div style={{ rotate: still ? aim : swing }}><Needle south="#fbfbf8" /></m.div></div>
        <ul>
          {c.tracks.map((t, i) => (
            <li key={t.id} data-pos={i === on ? "on" : i < on ? "past" : "next"}>
              <h3>{t.name}</h3>
              <p>{t.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Cut({ cut, why }: { cut: string; why: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const still = useStill();
  const p = useProgress(ref, ["start 0.82", "start 0.42"]);
  const x = useTransform(p, [0, 1], [-60, 0]);
  return (
    <li ref={ref}>
      <m.p className="cut" style={still ? undefined : { x }}><s>{cut}</s><m.i aria-hidden="true" style={{ scaleX: still ? 1 : p }} /></m.p>
      <p className="why">{why}</p>
    </li>
  );
}
export function Cuts() {
  return <ul className="n-cuts">{c.cuts.items.map((x) => <Cut key={x.cut} {...x} />)}</ul>;
}

/** The speakers keep an eye on your pointer. Without one they watch the middle of the screen. */
export function Speakers() {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = ref.current!;
    let frame = 0;
    let at: { x: number; y: number } | null = null;
    const look = () => {
      frame = 0;
      const box = list.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const to = at ?? { x: innerWidth / 2, y: innerHeight / 2 };
      for (const el of list.querySelectorAll<SVGElement>(".portrait")) {
        const r = el.getBoundingClientRect();
        const dx = to.x - (r.left + r.width / 2), dy = to.y - (r.top + r.height * 0.45);
        const d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, d / 120);
        el.style.setProperty("--ex", ((dx / d) * k).toFixed(3));
        el.style.setProperty("--ey", ((dy / d) * k).toFixed(3));
      }
    };
    const ask = () => { frame ||= requestAnimationFrame(look); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") at = { x: e.clientX, y: e.clientY }; ask(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", ask, { passive: true });
    ask();
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", ask); };
  }, []);
  return (
    <ul ref={ref} className="n-speakers">
      {c.speakers.map((s, i) => (
        <li key={s.name}>
          <m.div data-reveal className="pic" initial={{ opacity: 0, y: "35%" }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "100000px 0px 10% 0px" }} transition={{ duration: 0.8, delay: (i % 4) * 0.09, ease: [0.2, 0.8, 0.2, 1] }}><Portrait name={s.name} /></m.div>
          <h3>{s.name}</h3>
          <p>{s.role}, {s.org}</p>
          <p className="topic">{s.topic}</p>
        </li>
      ))}
    </ul>
  );
}

/** Small dial that spins to a direction when it scrolls into view. */
export function Dial({ bearing, south = "#e7e8e2" }: { bearing: number; south?: string }) {
  return (
    <span className="n-dial" aria-hidden="true">
      <m.span initial={{ rotate: bearing - 300 }} whileInView={{ rotate: bearing }} viewport={{ once: true, margin: "100000px 0px -12% 0px" }} transition={{ type: "spring", stiffness: 45, damping: 7 }}><Needle south={south} /></m.span>
    </span>
  );
}

/** Hangs from its strap. A new letter in the name, or a passing pointer, sets it swinging. */
export function Lanyard({ nudge, children }: { nudge: string; children: ReactNode }) {
  const still = useStill();
  const aim = useMotionValue(0);
  const rotate = useSpring(aim, { stiffness: 60, damping: 4, mass: 1.2 });
  const side = useRef(1);
  useEffect(() => {
    if (still) return;
    side.current *= -1;
    rotate.jump(rotate.get() + side.current * 3.5);
    aim.set(aim.get() === 0 ? 0.001 : 0);
  }, [nudge, still, aim, rotate]);
  return (
    <m.div style={{ rotate: still ? 0 : rotate, transformOrigin: "50% 0%" }}
      onPointerMove={(e) => { if (!still && e.pointerType !== "touch") aim.set(Math.max(-9, Math.min(9, e.movementX * 0.9))); }}
      onPointerLeave={() => aim.set(0)}>
      {children}
    </m.div>
  );
}
