"use client";
import Image from "next/image";
import { useMotionValueEvent, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Drift, Reveal, useProgress, useStill } from "@/components/events/shared/motion";
import { wedding as w } from "@/data/events/wedding";
import { icsHref } from "@/lib/events/calendar";
import { time } from "@/lib/events/date";
import { r2, seeded } from "@/lib/events/random";
import { Arch, archPath } from "./arch";

/** Marigold petals. Drawn once on the server, moved only with transforms. */
export function Petals({ count = 16, seed = "genda", burst = false }: { count?: number; seed?: string; burst?: boolean }) {
  const rnd = seeded(seed);
  const petals = Array.from({ length: count }, () => ({
    left: `${r2(rnd() * 100)}%`, size: r2(10 + rnd() * 14), hue: ["#eda52f", "#d9701c", "#f3c45e"][Math.floor(rnd() * 3)],
    dur: r2((burst ? 3.5 : 10) + rnd() * (burst ? 3 : 10)), delay: r2(burst ? rnd() * 1.2 : -rnd() * 20), sway: r2(20 + rnd() * 70),
  }));
  return (
    <div className={`petals ${burst ? "burst" : ""}`} aria-hidden="true">
      {petals.map((p, i) => (
        <i key={i} style={{ left: p.left, "--dur": `${p.dur}s`, "--delay": `${p.delay}s`, "--sway": `${p.sway}px` } as CSSProperties}>
          <b style={{ width: p.size, height: r2(p.size * 1.35), background: p.hue }} />
        </i>
      ))}
    </div>
  );
}

/** The arch opens as you scroll until you are standing on the lake. */
export function WeddingHero({ header, footer }: { header: ReactNode; footer: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const still = useStill();
  const p = useProgress(ref, ["start start", "end end"]);
  const s = useTransform(p, [0, 0.72], [1, 6.2], { ease: (t) => t * t });
  const up = useTransform(p, [0, 0.72], [0, 0.215]);
  const img = useTransform(p, [0, 0.18, 1], [0.7, 1, 1.08]);
  const left = useTransform(p, [0, 0.55], ["0vw", "-46vw"]);
  const right = useTransform(p, [0, 0.55], ["0vw", "46vw"]);
  const names = useTransform(p, [0.2, 0.5], [1, 0]);
  const line = useTransform(p, [0, 0.3], [1, 0]);
  const chrome = useTransform(p, [0, 0.22], [1, 0]);
  const wash = useTransform(p, [0.45, 0.75], [0, 1]);
  const bless = useTransform(p, [0.58, 0.8], [0, 1]);
  const blessY = useTransform(p, [0.58, 1], [90, -20]);
  return (
    <section ref={ref} className={`w-pin ${still ? "still" : ""}`} aria-label="Invitation">
      <div className="w-hero">
        <div className="w-stage">
          <m.div className="w-open" style={still ? undefined : ({ "--s": s, "--u": up } as never)}>
            <div className="w-open-clip"><div className="w-open-in">
              <m.div className="absolute inset-0" style={{ scale: still ? 0.7 : img }}>
                <Image src={w.heroImage.src} alt={w.heroImage.alt} fill sizes="(min-width: 768px) 120vw, 250vw" quality={82} preload className="object-cover" style={{ objectPosition: w.heroImage.focus }} />
              </m.div>
              <m.div className="absolute inset-0 bg-[#0c231c]/45" style={{ opacity: still ? 0 : wash }} />
            </div></div>
            <m.svg className="arch-line" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true" style={{ opacity: still ? 1 : line }}>
              <path d={archPath(1, 1)} fill="none" stroke="#e0b25f" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
            </m.svg>
          </m.div>
        </div>
        <Petals />
        <m.div style={{ opacity: still ? 1 : chrome }} className="relative z-10">{header}</m.div>
        <h1 className="w-names">
          <m.span className="n1" style={still ? undefined : { x: left, opacity: names }}><span>{w.couple.one}</span></m.span>
          <m.span className="amp" style={still ? undefined : { opacity: names }}><span>&amp;</span></m.span>
          <m.span className="n2" style={still ? undefined : { x: right, opacity: names }}><span>{w.couple.two}</span></m.span>
        </h1>
        {!still && (
          <m.p className="w-bless deva" lang="hi" style={{ opacity: bless, y: blessY }}>{w.invitation.blessing}</m.p>
        )}
        <m.div style={{ opacity: still ? 1 : chrome }} className="relative z-10 mt-auto">{footer}</m.div>
      </div>
    </section>
  );
}

/** Garland that threads itself as you read down the story. */
export function Strand() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  const p = useProgress(ref, ["start 0.75", "end 0.6"]);
  const clip = useTransform(p, (v) => `inset(0 0 ${(1 - v) * 100}% 0)`);
  return <div ref={ref} className="absolute inset-y-0 left-0 w-[22px]" aria-hidden="true"><m.div className="strand" style={{ clipPath: still ? "none" : clip }} /></div>;
}

/** Three days told as five changes of light. The background follows whichever function is on screen. */
export function Functions() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const p = useProgress(ref, ["start center", "end center"]);
  const n = w.functions.length;
  useMotionValueEvent(p, "change", (v) => setOn(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));
  const now = w.functions[on];
  return (
    <div ref={ref} className="fns" style={{ "--bg": now.scene.bg, "--fg": now.scene.fg, "--hi": now.scene.hi } as CSSProperties}>
      <nav className="fn-bar" aria-label="Functions by day">
        {w.days.map((d) => (
          <div key={d.label} data-on={d.functions.includes(now.id)}>
            <p><b>{d.label}</b> <span>{d.date}</span></p>
            <p className="names">{d.functions.map((id) => <a key={id} href={`#${id}`} aria-current={id === now.id ? "true" : undefined}>{w.functions.find((f) => f.id === id)!.name}</a>)}</p>
          </div>
        ))}
      </nav>
      <ol>
        {w.functions.map((fn, i) => {
          const day = w.days.find((d) => d.functions.includes(fn.id))!;
          return (
            <li key={fn.id} id={fn.id} className={`fn ${i % 2 ? "flip" : ""}`}>
              <Drift className="fn-pic" y={[70, -70]}>
                <Reveal x={i % 2 ? 120 : -120} y={40} rotate={i % 2 ? 5 : -5} duration={1.3}><Arch image={fn.image} sizes="(min-width: 900px) 36vw, 70vw" line="var(--hi)" /></Reveal>
              </Drift>
              <Drift className="fn-title" x={i % 2 ? ["-7vw", "7vw"] : ["7vw", "-7vw"]}><h3 style={{ "--len": fn.name.length } as CSSProperties}>{fn.name}</h3></Drift>
              <div className="fn-info">
                <Reveal y={40} duration={1} delay={0.1}>
                  <p className="fn-when"><span>{day.label} {day.date}</span><b>{time(fn.start)}</b><span>until {time(fn.end)}</span></p>
                </Reveal>
                <Reveal y={40} duration={1} delay={0.2} className="fn-what">
                  <p className="fn-venue">{fn.venue}</p>
                  <p>{fn.note}</p>
                </Reveal>
                <Reveal y={40} duration={1} delay={0.3} className="fn-wear">
                  <ul aria-label="Suggested colours">
                    {fn.swatches.map((c) => <li key={c.hex}><i style={{ background: c.hex }} />{c.name}</li>)}
                  </ul>
                  <p>{fn.dress}</p>
                </Reveal>
                <a className="ul inline-flex min-h-11 items-center" download={`${fn.id}.ics`}
                  href={icsHref({ title: `${fn.name}: ${w.couple.one} & ${w.couple.two}`, start: fn.start, end: fn.end, location: fn.venue, description: `Wear: ${fn.dress}` })}>
                  Add {fn.name.toLowerCase()} to calendar
                </a>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
