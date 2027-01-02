"use client";
import Image from "next/image";
import { useState } from "react";
import { CheckGroup, TextField } from "@/components/events/shared/fields";
import { useLightbox } from "@/components/events/shared/lightbox";
import { Sideways } from "@/components/events/shared/motion";
import { TabList, panelProps } from "@/components/events/shared/tabs";
import { Umbrella } from "@/components/events/shared/umbrella";
import { festival as f, type StageId } from "@/data/events/festival";
import { isEmail, useCountdown, useDemoForm, useStored } from "@/lib/events/hooks";

const TIER = "monsoon-tier";
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}`; };
const stageColors: Record<StageId, string[]> = { taxi: ["#ffc914", "#16130d"], chhatri: ["#ff4d8d", "#fff8e6"], local: ["#8fa4ff", "#fff8e6"] };

export function DaysToGo() {
  const c = useCountdown(f.starts);
  if (c?.done) return <>It&rsquo;s on. Get down here.</>;
  return <>{c ? c.days : "–"} days to dry your shoes</>;
}

export function Marquee({ names }: { names: string[] }) {
  const [off, setOff] = useState(false);
  const row = (hidden: boolean) => (
    <ul className="flex" aria-hidden={hidden || undefined}>
      {names.map((n, i) => <li key={n} className="cond">{n}<Umbrella colors={i % 2 ? ["#2242f0", "#fff8e6"] : ["#ffc914", "#16130d"]} /></li>)}
    </ul>
  );
  return (
    <div className={`f-marq ${off ? "off" : ""}`}>
      <div className="track">{row(false)}{row(true)}</div>
      <button type="button" aria-pressed={off} onClick={() => setOff(!off)}>{off ? "Play" : "Pause"}<span className="sr-only"> scrolling names</span></button>
    </div>
  );
}

export function Schedule() {
  const [day, setDay] = useState("fri");
  const d = f.days.find((x) => x.id === day)!;
  const { from, to } = f.grid;
  const row = (t: string) => (toMin(t) - from * 60) / 15 + 1;
  const sorted = [...d.acts].sort((a, b) => toMin(a.start) - toMin(b.start));
  return (
    <div>
      <TabList id="sched" label="Festival day" className="f-days" active={day} onChange={setDay} tabs={f.days.map((x) => ({ id: x.id, label: <>{x.label} <span className="opacity-75 max-sm:hidden">{x.date}</span></> }))} />
      <div {...panelProps("sched", day)} className="mt-8 md:mt-12">
        {/* Phone: one list in time order */}
        <ol className="grid gap-2 md:hidden">
          {sorted.map((a) => (
            <li key={a.name} className={`act s-${a.stage} grid grid-cols-[4.2rem_1fr] gap-3`}>
              <p className="cond pt-0.5 text-2xl">{clock(a.start)}<span className="block text-base font-semibold">to {clock(a.end)}</span></p>
              <div><h3 className="text-[1.75rem]">{a.name}</h3><p className="mt-1 text-base leading-snug">{a.blurb}</p><p className="mt-1.5 text-base font-bold">{f.stages.find((s) => s.id === a.stage)?.name}</p></div>
            </li>
          ))}
        </ol>
        {/* Desktop: stages side by side against the clock */}
        <div className="hidden md:block">
          <div className="f-grid mb-4">
            <span />{f.stages.map((s) => <div key={s.id} className="flex items-center gap-3"><Umbrella colors={stageColors[s.id]} className="w-11" /><p className="leading-tight"><span className="cond text-3xl">{s.name}</span><br />{s.note}</p></div>)}
          </div>
          <div className="f-grid" style={{ gridTemplateRows: `repeat(${(to - from) * 4}, 1.55rem)` }}>
            {Array.from({ length: to - from }, (_, i) => (
              <div key={i} className="col-span-4 col-start-1 border-t-2 border-dotted border-line pt-1 font-bold" style={{ gridRow: `${i * 4 + 1} / span 4`, gridColumn: "1 / -1" }}>{(from + i) % 12 || 12} pm</div>
            ))}
            {d.acts.map((a) => (
              <div key={a.name} className={`act s-${a.stage}`} style={{ gridRow: `${row(a.start)} / ${row(a.end)}`, gridColumn: f.stages.findIndex((s) => s.id === a.stage) + 2 }}>
                <p className="text-base font-bold">{clock(a.start)} to {clock(a.end)}</p>
                <h3 className={a.tier === 1 ? "text-[2.9vw] 2xl:text-5xl" : "text-[1.9vw] 2xl:text-3xl"}>{a.name}</h3>
                <p className="mt-1 text-base leading-snug">{a.blurb}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Tickets() {
  const [tier, setTier] = useStored<string>(TIER);
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {f.tickets.tiers.map((t) => (
        <li key={t.id} className="f-tix" style={{ background: t.tint }}>
          <div className="top"><h3 className="text-3xl">{t.name}</h3><p className="fat mt-5 text-[3.9rem] xl:text-[4.3vw] 2xl:text-[4.2rem]">{t.price}</p><p className="mt-1">{t.per}</p></div>
          <ul className="perks grid gap-1.5">{t.perks.map((p) => <li key={p}>{p}</li>)}</ul>
          <a href="#signup" className="f-btn mt-auto w-full !text-xl" onClick={() => setTier(t.id)}>{tier === t.id ? "Picked. Hold it below" : "Hold this one"}</a>
        </li>
      ))}
    </ul>
  );
}

export function FestivalGallery() {
  const { open, dialog } = useLightbox(f.gallery.images);
  return (
    <>
      <Sideways label="Photos from last year" head={<div className="wrap w-full"><h2 id="gal" className="f-gal-title">{f.gallery.title}</h2></div>}>
        <div className="f-gal">
          {f.gallery.images.map((g, i) => (
            <button key={g.src} type="button" onClick={() => open(i)} aria-label={`View photo: ${g.alt}`}>
              <span className="ph" style={{ background: g.tint }}><Image src={g.src} alt="" fill sizes="(min-width: 900px) 46vw, 80vw" className="object-cover" /></span>
              <span className="cap">{g.caption}</span>
            </button>
          ))}
          <p className="fat f-gal-end">Your turn</p>
        </div>
      </Sideways>
      {dialog}
    </>
  );
}

type V = { name: string; email: string; days: string[] };
export function Signup() {
  const [tier] = useStored<string>(TIER);
  const t = f.tickets.tiers.find((x) => x.id === tier);
  const form = useDemoForm<V, V & { tier?: string }>({
    key: "monsoon-signup", initial: { name: "", email: "", days: [] },
    validate: (v) => ({
      name: v.name.trim() ? undefined : "What should we call you?",
      email: isEmail(v.email) ? undefined : "We need a full email address, like you@mail.com.",
      days: v.days.length ? undefined : "Pick at least one day.",
    }),
    toResult: (v) => ({ ...v, tier: t?.name }),
  });
  if (form.result) {
    const r = form.result;
    return (
      <div id="monsoon-signup-done" tabIndex={-1}>
        <h3 className="text-5xl">{f.signup.doneTitle}</h3>
        <div className="band mt-7">
          <div className="grid w-20 shrink-0 place-items-center bg-[#ff4d8d] p-3 md:w-28"><Umbrella colors={["#2242f0", "#fff8e6"]} /></div>
          <div className="min-w-0 p-5"><p className="cond break-words text-4xl md:text-5xl">{r.name}</p><p className="mt-2 font-bold">{f.days.filter((d) => r.days.includes(d.id)).map((d) => d.label).join(", ")}{r.tier && `. ${r.tier}`}</p></div>
        </div>
        <p className="mt-6 max-w-[40ch] text-xl">{f.signup.doneBody}</p>
        <button type="button" className="mt-4 min-h-11 underline decoration-2 underline-offset-4" onClick={form.reset}>Add a friend</button>
      </div>
    );
  }
  const v = form.values;
  return (
    <form onSubmit={form.submit} noValidate className="grid gap-6">
      {t && <p className="justify-self-start rounded-full bg-[#ffc914] px-4 py-2 font-bold text-[#16130d]">Holding: {t.name}, {t.price}</p>}
      <TextField label="Name" name="name" autoComplete="name" value={v.name} onChange={(x) => form.set("name", x)} error={form.errors.name} />
      <TextField label="Email" name="email" type="email" autoComplete="email" value={v.email} onChange={(x) => form.set("email", x)} error={form.errors.email} />
      <CheckGroup label="Which days?" name="days" value={v.days} onChange={(x) => form.set("days", x)} error={form.errors.days} options={f.days.map((d) => ({ value: d.id, label: d.label }))} />
      <button className="f-btn pink w-full md:w-fit" disabled={form.pending}>{form.pending ? "Running through the rain…" : "Count me in"}</button>
    </form>
  );
}
