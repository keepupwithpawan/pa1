"use client";
import Image from "next/image";
import { RadioGroup, Stepper, TextArea, TextField } from "@/components/events/shared/fields";
import { Reveal } from "@/components/events/shared/motion";
import { useLightbox } from "@/components/events/shared/lightbox";
import { celebration as c } from "@/data/events/celebration";
import { useCountdown, useDemoForm, useStored } from "@/lib/events/hooks";

type Wish = { name: string; text: string };
const WISHES = "sudha-wishes";
const paper = ["#f0c667", "#e9b597", "#cdd0a0"];
const tilt = [-2.2, 1.6, -1, 2.4, -1.7, 1.1, -2.6, 2];

export function Sleeps() {
  const t = useCountdown(c.starts);
  if (t?.done) return <>It&rsquo;s today. Why are you reading this?</>;
  return <>{t ? t.days : "–"} sleeps to go</>;
}

export function MemoryWall() {
  const { photos, wishes } = c.wall;
  const [stored, setStored] = useStored<Wish[]>(WISHES);
  const mine = stored ?? [];
  const { open, dialog } = useLightbox(photos);
  const f = useDemoForm<Wish, Wish>({
    key: "sudha-wish", initial: { name: "", text: "" },
    validate: (v) => ({ name: v.name.trim() ? undefined : "Sign it, so she knows who to thank.", text: v.text.trim().length > 2 ? undefined : "Write a line or two first." }),
    toResult: (v) => { setStored([v, ...mine].slice(0, 6)); return v; },
  });
  const note = (w: Wish, i: number, fresh: boolean) => (
    <blockquote key={`${w.name}${w.text}`} className={`note ${fresh ? "new" : ""}`} style={{ background: paper[i % 3], rotate: `${tilt[(i * 3) % 8]}deg` }}>
      <p className="hand break-words text-xl">{w.text}</p><footer className="mt-2 break-words font-bold">{w.name}</footer>
    </blockquote>
  );
  const snap = (i: number) => (
    <Reveal key={photos[i].src} y={-140} x={i % 2 ? 60 : -60} rotate={i % 2 ? 18 : -18} duration={0.9} delay={(i % 3) * 0.1}><button type="button" className="snap" style={{ transform: `rotate(${tilt[i]}deg)` }} onClick={() => open(i)} aria-label={`View photo: ${photos[i].alt}`}>
      <span className={`relative block ${i % 2 ? "aspect-[4/5]" : "aspect-square"}`}><Image src={photos[i].src} alt="" fill sizes="(min-width: 900px) 22vw, 45vw" className="object-cover" /></span>
      <span className="hand mt-2 block px-1 text-lg">{photos[i].caption}</span>
    </button></Reveal>
  );
  return (
    <>
      <div className="wall">
        {mine.map((w, i) => note(w, i, true))}
        {snap(0)}{note(wishes[0], 1, false)}{snap(1)}{snap(2)}{note(wishes[1], 2, false)}{snap(3)}{note(wishes[2], 0, false)}{snap(4)}
      </div>
      {dialog}
      <div className="mx-auto mt-14 max-w-2xl md:mt-20">
        {f.result ? (
          <div id="sudha-wish-done" tabIndex={-1} className="text-center"><p className="ys text-4xl">Pinned, {f.result.name.split(" ")[0]}.</p><p className="mt-3">It&rsquo;s at the top of the wall.</p>
            <button type="button" className="lk mt-3 min-h-11" onClick={() => { f.reset(); f.setValues({ name: "", text: "" }); }}>Write another</button></div>
        ) : (
          <form onSubmit={f.submit} noValidate className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
            <TextField className="hand-input" label="From" name="name" autoComplete="name" value={f.values.name} onChange={(x) => f.set("name", x)} error={f.errors.name} />
            <TextArea className="hand-input" label="Your wish or story" name="text" rows={2} maxLength={180} value={f.values.text} onChange={(x) => f.set("text", x)} error={f.errors.text} />
            <button className="c-post md:col-span-2 md:justify-self-center" disabled={f.pending}>{f.pending ? "Finding a pin…" : "Pin it to the wall"}</button>
          </form>
        )}
      </div>
    </>
  );
}

function Stamp() {
  return (
    <svg viewBox="0 0 100 120" className="stamp" aria-hidden="true">
      <rect x="4" y="4" width="92" height="112" fill="#b0452a" /><rect x="4" y="4" width="92" height="112" fill="none" stroke="#fffaf0" strokeWidth="9" strokeDasharray="0 11.35" strokeLinecap="round" />
      <rect x="15" y="15" width="70" height="90" fill="none" stroke="#f0c667" strokeWidth="1.5" />
      <text x="50" y="70" textAnchor="middle" fontSize="42" fill="#fff6e0" className="ys">60</text><text x="50" y="92" textAnchor="middle" fontSize="11" fill="#f0c667">Aangan Post</text>
    </svg>
  );
}

type V = { name: string; coming: string; adults: number; children: number; food: string; travel: string };
export function ReplyCard() {
  const f = useDemoForm<V, V>({
    key: "sudha-rsvp", initial: { name: "", coming: "", adults: 2, children: 0, food: "", travel: "" },
    validate: (v) => ({
      name: v.name.trim() ? undefined : "Write your name, or the family's.",
      coming: v.coming ? undefined : "Yes or no? She'll ask us.",
      food: v.coming === "yes" && !v.food ? "Choose one so nobody goes hungry." : undefined,
      travel: v.coming === "yes" && !v.travel ? "Choose one so we can plan the bus." : undefined,
    }),
    toResult: (v) => v,
  });
  const v = f.values;
  const top = (done: boolean) => (
    <div className="flex items-start justify-between gap-5">
      <div><h2 className="!text-[clamp(2.5rem,5vw,4.25rem)]">{c.rsvp.title}</h2><p className="mt-3 max-w-[30ch]">{c.rsvp.body}</p></div>
      <div className="relative shrink-0"><Stamp />
        {done && <svg viewBox="0 0 160 100" className="postmark absolute -left-16 top-5 w-40" aria-hidden="true"><g fill="none" stroke="#3a2016" strokeWidth="3"><circle cx="48" cy="50" r="42" /><circle cx="48" cy="50" r="27" /><path d="M92 30q12-8 22 0t22 0 22 0M94 46q12-8 22 0t22 0 20 0M94 62q12-8 22 0t22 0 20 0M90 78q12-8 22 0t22 0 22 0" /></g><text x="48" y="56" textAnchor="middle" fontSize="16" fontWeight="700" fill="#3a2016">NOV</text></svg>}
      </div>
    </div>
  );
  if (f.result) {
    const r = f.result;
    return (
      <div id="sudha-rsvp-done" tabIndex={-1} className="card-rsvp p-6 md:p-14">{top(true)}
        <p className="hand mt-10 max-w-[28ch] text-[clamp(1.6rem,3.4vw,2.4rem)]">{r.coming === "yes" ? c.rsvp.yes : c.rsvp.no}</p>
        <p className="mt-7 font-bold">{r.name}{r.coming === "yes" && `. ${r.adults} ${r.adults === 1 ? "adult" : "adults"}${r.children ? `, ${r.children} ${r.children === 1 ? "child" : "children"}` : ""}. ${r.food}. ${r.travel}.`}</p>
        <button type="button" className="lk mt-5 min-h-11" onClick={f.reset}>Write a new card</button>
      </div>
    );
  }
  return (
    <form onSubmit={f.submit} noValidate className="card-rsvp p-6 md:p-14">{top(false)}
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <TextField className="hand-input" label="Name" name="name" autoComplete="name" value={v.name} onChange={(x) => f.set("name", x)} error={f.errors.name} />
        <RadioGroup label="Are you coming?" name="coming" value={v.coming} onChange={(x) => f.set("coming", x)} error={f.errors.coming} options={[{ value: "yes", label: "Of course" }, { value: "no", label: "Can't, sorry" }]} />
        {v.coming === "yes" && (<>
          <div className="flex flex-wrap gap-8"><Stepper label="Adults" name="adults" min={1} max={8} value={v.adults} onChange={(x) => f.set("adults", x)} /><Stepper label="Children" name="children" min={0} max={8} value={v.children} onChange={(x) => f.set("children", x)} /></div>
          <RadioGroup label="Food" name="food" value={v.food} onChange={(x) => f.set("food", x)} error={f.errors.food} options={["Veg", "Non-veg", "No onion or garlic"].map((x) => ({ value: x, label: x }))} />
          <RadioGroup className="md:col-span-2" label="Getting here" name="travel" value={v.travel} onChange={(x) => f.set("travel", x)} error={f.errors.travel} options={["Driving", "Bus from Mandwa jetty", "Staying the night"].map((x) => ({ value: x, label: x }))} />
        </>)}
      </div>
      <button className="c-post mt-10 w-full md:w-auto" disabled={f.pending}>{f.pending ? "Walking to the postbox…" : "Post it"}</button>
    </form>
  );
}
