"use client";
import Image from "next/image";
import { useLightbox } from "@/components/events/shared/lightbox";
import { CheckGroup, RadioGroup, Stepper, TextArea, TextField } from "@/components/events/shared/fields";
import { Reveal } from "@/components/events/shared/motion";
import type { Img } from "@/data/events/types";
import { Petals } from "./scenes";
import { wedding } from "@/data/events/wedding";
import { shortDate, time } from "@/lib/events/date";
import { useCountdown, useDemoForm } from "@/lib/events/hooks";

export function WeddingCountdown() {
  const c = useCountdown(wedding.starts);
  if (c?.done) return <p>We&rsquo;re celebrating.</p>;
  const cells = [["days", c?.days], ["hours", c?.hours], ["minutes", c?.minutes]] as const;
  return (
    <div className="w-count" role="timer" aria-label="Time until the first function">
      {cells.map(([k, v]) => <p key={k}><b>{v ?? "–"}</b><span>{k}</span></p>)}
    </div>
  );
}

export function WeddingGallery({ images }: { images: Img[] }) {
  const { open, dialog } = useLightbox(images);
  return (
    <>
      <div className="w-gal">
        {images.map((g, i) => (
          <Reveal key={g.src} className="cell" x={[-140, 140, -90, 140, -140, -60, 90][i % 7]} y={60} rotate={[-5, 4, 3, 6, -4, 3, -5][i % 7]} duration={1.2}>
            <button type="button" onClick={() => open(i)} aria-label={`View photo: ${g.alt}`}>
              <Image src={g.src} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="object-cover" />
            </button>
          </Reveal>
        ))}
      </div>
      {dialog}
    </>
  );
}

type V = { name: string; contact: string; attending: string; guests: number; functions: string[]; meal: string; song: string; message: string };
const initial: V = { name: "", contact: "", attending: "", guests: 2, functions: [], meal: "", song: "", message: "" };

export function WeddingRsvp() {
  const { rsvp, functions } = wedding;
  const f = useDemoForm<V, V>({
    key: "wedding-rsvp", initial,
    validate: (v) => ({
      name: v.name.trim() ? undefined : "Please tell us your name.",
      contact: v.contact.trim().length >= 6 ? undefined : "Add a phone number or email so we can send travel updates.",
      attending: v.attending ? undefined : "Let us know either way.",
      functions: v.attending === "yes" && !v.functions.length ? "Choose at least one function." : undefined,
      meal: v.attending === "yes" && !v.meal ? "Choose a meal so the kitchen can plan." : undefined,
    }),
    toResult: (v) => v,
  });
  const v = f.values;

  if (f.result) {
    const r = f.result;
    const yes = r.attending === "yes";
    const copy = yes ? rsvp.yes : rsvp.no;
    return (
      <div id="wedding-rsvp-done" tabIndex={-1} className="w-card relative overflow-clip px-7 py-14 text-center md:px-14 md:py-20">
        {yes && <Petals count={34} seed="yes" burst />}
        <p className="deva text-2xl text-accent-text">{yes ? "धन्यवाद" : "स्नेह सहित"}</p>
        <h3 className="mt-4 text-[clamp(2.75rem,6vw,4.75rem)]">{copy.title},<br />{r.name.split(" ")[0]}</h3>
        <p className="mx-auto mt-5 max-w-[38ch]">{copy.body}</p>
        {yes && (
          <dl className="mx-auto mt-9 max-w-md border-t border-line text-left">
            {functions.filter((x) => r.functions.includes(x.id)).map((x) => (
              <div key={x.id} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="disp text-2xl">{x.name}</dt><dd className="text-right">{shortDate(x.start)}, {time(x.start)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-3"><dt>Party of {r.guests}</dt><dd>{r.meal}</dd></div>
            {r.song && <div className="border-t border-line py-3"><dt className="inline">Passed to the DJ: </dt><dd className="inline italic">{r.song}</dd></div>}
          </dl>
        )}
        <button type="button" className="ul mt-8 min-h-11" onClick={f.reset}>Change my reply</button>
      </div>
    );
  }
  return (
    <form onSubmit={f.submit} noValidate className="w-card grid gap-8 px-6 py-10 md:grid-cols-2 md:gap-x-10 md:px-14 md:py-16">
      <TextField label="Your name" name="name" autoComplete="name" value={v.name} onChange={(x) => f.set("name", x)} error={f.errors.name} />
      <TextField label="Phone or email" name="contact" value={v.contact} onChange={(x) => f.set("contact", x)} error={f.errors.contact} />
      <RadioGroup className="md:col-span-2" label="Can you make it?" name="attending" value={v.attending} onChange={(x) => f.set("attending", x)} error={f.errors.attending}
        options={[{ value: "yes", label: "Yes, we'll be there" }, { value: "no", label: "Sadly, we can't" }]} />
      {v.attending === "yes" && (
        <>
          <CheckGroup className="md:col-span-2" label="Which functions?" name="functions" value={v.functions} onChange={(x) => f.set("functions", x)} error={f.errors.functions}
            options={functions.map((x) => ({ value: x.id, label: x.name }))} />
          <Stepper label="How many of you?" name="guests" min={1} max={rsvp.maxGuests} value={v.guests} onChange={(x) => f.set("guests", x)} />
          <RadioGroup label="Meals" name="meal" value={v.meal} onChange={(x) => f.set("meal", x)} error={f.errors.meal} options={rsvp.meals.map((m) => ({ value: m, label: m }))} />
          <TextField className="md:col-span-2" optional label="One song that will get you dancing" name="song" value={v.song} onChange={(x) => f.set("song", x)} />
        </>
      )}
      <TextArea className="md:col-span-2" optional label="A message for us" name="message" maxLength={400} value={v.message} onChange={(x) => f.set("message", x)} />
      <div className="md:col-span-2"><button className="w-btn w-full md:w-auto" disabled={f.pending}>{f.pending ? "Sending your reply…" : "Send reply"}</button></div>
    </form>
  );
}
