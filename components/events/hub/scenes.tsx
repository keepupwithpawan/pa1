"use client";
import Image from "next/image";
import Link from "next/link";
import { useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import * as m from "framer-motion/m";
import { Fragment, useRef, useState } from "react";
import { useProgress, useStill } from "@/components/events/shared/motion";
import { hub } from "@/data/events/hub";

type Demo = (typeof hub.demos)[number];

/** One demo per screen. The next one slides over it, and the phone scrolls through the real site. */
export function Showcase({ demo, last }: { demo: Demo; last: boolean }) {
  const hold = useRef<HTMLDivElement>(null);
  const still = useStill();
  const p = useProgress(hold, ["start end", "end start"]);
  const phone = useTransform(p, [0.2, 0.75], ["0%", "-75%"]);
  const desk = useTransform(p, [0, 0.5], ["16vw", "0vw"]);
  const name = useTransform(p, [0, 0.5], ["-14vw", "0vw"]);
  const scale = useTransform(p, [0.5, 1], [1, last ? 1 : 0.9]);
  return (
    <>
      {/* Zero-height marker: a sticky card cannot be used to measure its own scroll. */}
      <div className="relative"><div ref={hold} className="pointer-events-none absolute inset-x-0 top-0 h-svh" /></div>
      <article className={`show c-${demo.id}`}>
        <m.div className="show-in" style={still ? undefined : { scale }}>
          <m.h3 style={still ? undefined : { x: name }}><Link href={demo.href} prefetch={false}>{demo.name}</Link></m.h3>
          <m.div className="desk" aria-hidden="true" style={still ? undefined : { x: desk }}><Image src={`/events/images/hub/${demo.id}-scene.jpg`} alt="" fill sizes="(min-width: 900px) 68vw, 128vw" quality={82} /></m.div>
          <div className="phone" aria-hidden="true"><m.div style={still ? undefined : { y: phone }}><Image src={`/events/images/hub/${demo.id}-phone.jpg`} alt="" width={585} height={4800} sizes="(min-width: 900px) 18vw, 46vw" quality={75} /></m.div></div>
          <div className="words">
            <p className="font-semibold">{demo.kind}. {demo.where}</p>
            <p className="mt-2">{demo.proves}</p>
            <span className="go" aria-hidden="true">Open the site</span>
          </div>
        </m.div>
      </article>
    </>
  );
}

/** The messages arrive as you scroll. Then one link answers all of them. */
export function Inbox() {
  const ref = useRef<HTMLElement>(null);
  const still = useStill();
  const q = hub.questions;
  const [v, setV] = useState(0);
  const p = useProgress(ref, ["start 0.4", "end end"]);
  const at = (x: number) => Math.min(q.items.length, 1 + Math.floor((x / 0.68) * (q.items.length - 0.5)));
  useMotionValueEvent(p, "change", (x) => setV(Math.round(x * 100) / 100));
  const shown = still ? q.items.length : at(v);
  const done = still || v > 0.78;
  const unread = done ? 0 : Math.round(Math.min(1, v / 0.68) * q.unread);
  return (
    <section ref={ref} className={`inbox ${still ? "still" : ""}`} aria-labelledby="inbox-title">
      <div className="inbox-in"><div className="wrap grid w-full gap-6 md:grid-cols-12 md:items-center md:gap-10">
        <div className="md:col-span-6">
          <h2 id="inbox-title" className="max-w-[13ch]">{q.title}</h2>
          <p className="count mt-4 md:mt-12" aria-hidden="true">{unread}<small>unread</small></p>
          <p className="mt-4 hidden max-w-[36ch] text-xl leading-normal md:block">{q.answer}</p>
        </div>
        <div className="thread md:col-span-5 md:col-start-8">
          <ul className="contents">
            {q.items.map((x, i) => (
              <li key={x.q} className="msg" data-in={i < shown}><div className="clip"><Link href={x.href} prefetch={false} className="ask">{x.q}<small>{done ? `Answered on the ${x.from.toLowerCase()} site` : x.from}</small></Link></div></li>
            ))}
          </ul>
          <div className="msg reply" data-in={done}><div className="clip"><p>{q.reply}<b>{q.replyLink}</b></p></div></div>
        </div>
      </div></div>
    </section>
  );
}

function Word({ p, from, to, children }: { p: MotionValue<number>; from: number; to: number; children: React.ReactNode }) {
  const opacity = useTransform(p, (v) => 0.16 + 0.84 * Math.min(1, Math.max(0, (v - from) / (to - from))));
  return <m.span style={{ opacity }}>{children}</m.span>;
}
function Pic({ p, from, src }: { p: MotionValue<number>; from: number; src: string }) {
  const t = useTransform(p, (v) => Math.min(1, Math.max(0, (v - from) / 0.06)));
  return <m.span className="pic" style={{ scaleX: t, opacity: t }} aria-hidden="true"><Image src={src} alt="" fill sizes="12rem" className="object-cover" /></m.span>;
}
/** The whole service in one paragraph that reads itself as you scroll. */
export function Sentence() {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useStill();
  const p = useProgress(ref, ["start 0.8", "end 0.55"]);
  const total = hub.oneLink.reduce((n, l) => n + l.text.split(" ").length, 0);
  const starts = hub.oneLink.map((_, i) => hub.oneLink.slice(0, i).reduce((n, l) => n + l.text.split(" ").length, 0));
  return (
    <p ref={ref} className="sentence">
      {hub.oneLink.map((l, li) => {
        const words = l.text.split(" ");
        return (
          <Fragment key={l.text}>
            {words.map((w, i) => { const k = (starts[li] + i) / total; return still ? `${w} ` : <Fragment key={i}><Word p={p} from={k} to={k + 0.05}>{w}</Word> </Fragment>; })}
            {still ? <span className="pic" aria-hidden="true"><Image src={l.image} alt="" fill sizes="12rem" className="object-cover" /></span> : <Pic p={p} from={Math.min(0.93, (starts[li] + words.length - 1) / total)} src={l.image} />}{" "}
          </Fragment>
        );
      })}
    </p>
  );
}

const credit = { wedding: "Planned by", corporate: "Produced by", festival: "Put on by", celebration: "Arranged by" } as const;
/** Lets an agency see its own name on the work. Nothing typed here leaves the page. */
export function YourName() {
  const [name, setName] = useState("");
  const shown = name.trim() || hub.whiteLabel.fallback;
  return (
    <>
      <label htmlFor="agency" className="block text-xl font-semibold">{hub.whiteLabel.label}</label>
      <input id="agency" className="name-input" value={name} maxLength={28} autoComplete="organization" placeholder={hub.whiteLabel.fallback} onChange={(e) => setName(e.target.value)} />
      <div className="credits mt-10 md:mt-14">
        {hub.demos.map((d) => <p key={d.id} className={`credit c-${d.id}`}><span>{d.name}</span><span>{credit[d.id]}<b>{shown}</b></span></p>)}
      </div>
    </>
  );
}

export function Ruler() {
  return (
    <ol className="ruler">
      {hub.process.steps.map((s, i) => (
        <li key={s.name}>
          <p className="you"><span>You</span>{s.you}</p>
          <m.h3 className="bar" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "100000px 0px -12% 0px" }} transition={{ duration: 0.7, delay: i * 0.14, ease: [0.2, 0.8, 0.2, 1] }}><span>{s.days}</span> <b>{s.name}</b></m.h3>
          <p className="me"><span>Me</span>{s.me}</p>
        </li>
      ))}
    </ol>
  );
}
