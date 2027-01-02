"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Umbrella } from "@/components/events/shared/umbrella";
import { festival as f, type ZoneId } from "@/data/events/festival";
import { Taxi } from "./taxi";

const Stall = ({ c }: { c: string }) => (
  <svg viewBox="0 0 60 44" aria-hidden="true"><path d="M6 20h48v22H6z" fill="#fff8e6" /><path d="M4 4h52l4 14q-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0z" fill={c} /><path d="M14 30h32" stroke="#16130d" strokeWidth="4" strokeLinecap="round" /></svg>
);
const art: Record<ZoneId, ReactNode> = {
  gate: <svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 58V28a22 22 0 0 1 44 0v30H40V30a10 10 0 0 0-20 0v28z" fill="currentColor" /></svg>,
  gate2: <span className="mini"><Taxi /></span>,
  help: <svg viewBox="0 0 60 60" aria-hidden="true"><path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="#ff4d8d" /></svg>,
  chhatri: <span className="brollies">{Array.from({ length: 10 }, (_, i) => <Umbrella key={i} colors={[["#ffc914", "#fff8e6"], ["#2242f0", "#fff8e6"], ["#fff8e6", "#16130d"]][i % 3]} />)}</span>,
  food: <span className="stalls">{["#ff4d8d", "#2242f0", "#ffc914", "#ffc914", "#ff4d8d", "#2242f0"].map((c, i) => <Stall key={i} c={c} />)}</span>,
  local: <svg className="train" viewBox="0 0 300 70" aria-hidden="true">{[0, 102, 204].map((x) => <g key={x} transform={`translate(${x})`}><rect y="4" width="96" height="50" rx="8" fill="#ffc914" /><path d="M0 34h96v10H0z" fill="#ff4d8d" />{[8, 30, 66].map((w) => <rect key={w} x={w} y="12" width="16" height="15" rx="2" fill="#16130d" />)}<path d="M51 12h10v42H51z" fill="#16130d" /><circle cx="20" cy="58" r="7" fill="#16130d" /><circle cx="76" cy="58" r="7" fill="#16130d" /></g>)}</svg>,
  taxi: <span className="stage"><Taxi /></span>,
  jetty: <svg className="ferry" viewBox="0 0 90 60" aria-hidden="true"><path d="M4 36h82l-12 20H16z" fill="#ff4d8d" /><path d="M20 20h46v16H20z" fill="#fff8e6" /><path d="M28 6h10v14H28z" fill="#16130d" /><path d="M28 26h6m8 0h6m8 0h4" stroke="#16130d" strokeWidth="5" /></svg>,
};

/** The site plan is a grid of real buttons, so names stay readable at any size. It turns upright on phones. */
export function FestivalMap() {
  const [on, setOn] = useState<ZoneId>("gate");
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const plan = useRef<HTMLDivElement>(null);
  const z = f.map.zones.find((x) => x.id === on)!;
  useEffect(() => {
    const el = plan.current;
    if (!el) return;
    const place = () => {
      const b = el.querySelector<HTMLElement>(`[data-zone="${on}"]`);
      if (b) setAt({ x: b.offsetLeft + b.offsetWidth, y: b.offsetTop });
    };
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [on]);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_24rem]">
      <div ref={plan} className="f-plan" role="group" aria-label="Site map. Choose a place for details.">
        <div className="sea" aria-hidden="true" />
        {f.map.zones.map((p) => (
          <button key={p.id} type="button" data-zone={p.id} className={`zone z-${p.id}`} style={{ gridArea: p.id }} aria-pressed={p.id === on} onClick={() => setOn(p.id)}>
            <span className="label"><b className="cond">{p.name}</b><span>{p.tag}</span></span>
            <span className="art">{art[p.id]}</span>
          </button>
        ))}
        {at && <div className="pin" aria-hidden="true" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}><div key={on}><Umbrella colors={["#ff4d8d", "#fff8e6"]} /></div></div>}
      </div>
      <div className="f-place" aria-live="polite">
        <div>
          <h3 className="text-5xl">{z.name}</h3>
          <p className="mt-3 text-xl leading-snug">{z.text}</p>
        </div>
        <div key={z.id} className="pic text-[var(--ink)]" aria-hidden="true">{art[z.id]}</div>
        <p className="walk">{z.walk ? <><b className="fat">{z.walk}</b><span className="cond text-2xl">{z.walk === 1 ? "minute" : "minutes"}<br />from Gate 1</span></> : <span className="cond text-4xl">You come in here</span>}</p>
      </div>
    </div>
  );
}
