"use client";
import Image from "next/image";
import { useState } from "react";
import { CheckGroup, RadioGroup, TextField } from "@/components/events/shared/fields";
import { Drift, Reveal } from "@/components/events/shared/motion";
import { useLightbox } from "@/components/events/shared/lightbox";
import { TabList, panelProps } from "@/components/events/shared/tabs";
import { allSessions, corporate as c } from "@/data/events/corporate";
import type { Img } from "@/data/events/types";
import { icsHref } from "@/lib/events/calendar";
import { isEmail, useCountdown, useDemoForm, useStored } from "@/lib/events/hooks";
import { seeded } from "@/lib/events/random";
import { Needle } from "./needle";
import { Lanyard } from "./scenes";

const PICKS = "northstar-picks";
const trackName = (id: string) => c.tracks.find((t) => t.id === id)?.name ?? "Everyone";

export function SummitCountdown() {
  const t = useCountdown(c.starts);
  const p = (n?: number) => (n === undefined ? "--" : String(n).padStart(2, "0"));
  if (t?.done) return <span>Doors are open</span>;
  return <span role="timer" aria-label="Time until doors">{p(t?.days)}d {p(t?.hours)}h {p(t?.minutes)}m {p(t?.seconds)}s</span>;
}

/** Sessions that start together sit side by side, because that is the choice a delegate has to make. */
export function Agenda() {
  const [day, setDay] = useState(c.days[0].id);
  const [track, setTrack] = useState("all");
  const [stored, setPicks] = useStored<string[]>(PICKS);
  const picks = stored ?? [];
  const current = c.days.find((d) => d.id === day)!;
  const rows = current.sessions.filter((s) => track === "all" || s.track === track || s.track === "all");
  const slots = [...new Set(rows.map((s) => s.start))].map((start) => ({ start, list: rows.filter((s) => s.start === start) }));
  return (
    <div>
      <TabList id="agenda" label="Summit day" className="n-days" active={day} onChange={setDay}
        tabs={c.days.map((d) => ({ id: d.id, label: <><span className="sr-only">{d.label}, </span>{d.date}</> }))} />
      <RadioGroup className="n-filter" label="Show" name="track" value={track} onChange={setTrack}
        options={[{ value: "all", label: "Everything" }, ...c.tracks.map((t) => ({ value: t.id, label: t.name }))]} />
      <div {...panelProps("agenda", day)}>
        <ol className="n-slots" key={day}>
          {slots.map(({ start, list }) => (
            <li key={start} className="n-slot">
              <p className="n-time">{start}</p>
              <div className="n-cards">
                {list.map((s, i) => {
                  const on = picks.includes(s.id);
                  if (s.kind === "break") return <p key={s.id} className="n-break">{s.title}<span>{s.hall}, until {s.end}</span></p>;
                  return (
                    <Reveal key={s.id} x={i % 2 ? 90 : -90} y={0} duration={0.7} className={`n-card t-${s.track}`}>
                      <h4>{s.title}</h4>
                      <p>{s.who && <>{s.who}<br /></>}{s.hall}, until {s.end}</p>
                      <button type="button" aria-pressed={on} aria-label={`Add to my sessions: ${s.title}`}
                        onClick={() => setPicks(on ? picks.filter((x) => x !== s.id) : [...picks, s.id])}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l4 11H8z" /><path className="s" d="M12 23l4-11H8z" /></svg>{on ? "Going" : "Add"}
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-xl" aria-live="polite">
          {picks.length ? <>{picks.length} {picks.length === 1 ? "session" : "sessions"} added. <a href="#register" className="n-link">Register with these</a></> : "Add a session and it will be waiting in your registration form."}
        </p>
      </div>
    </div>
  );
}

const bearingOf = (name: string) => (name.trim() ? Math.floor(seeded(name.trim().toLowerCase())() * 360) : 0);
const deg = (n: number) => `${String(n).padStart(3, "0")}°`;

export function Badge({ name, company, role, pass, id }: { name: string; company: string; role: string; pass: string; id?: string }) {
  const b = bearingOf(name);
  return (
    <Lanyard nudge={name + pass}>
      <div className="badge">
        <div className="strap" />
        <div className="card">
          <span className="slot" />
          <div className="top"><p>Northstar<br />Future Summit<br />2027</p><div className="dial"><Needle south="#141210" style={{ transform: `rotate(${b}deg)` }} /></div></div>
          <p className="who" style={{ fontSize: `min(var(--who), ${(44 / Math.max(8, ...name.split(/\s+/).map((w) => w.length))).toFixed(2)}rem)` }}>{name || "Your name"}</p>
          <p className="role">{role || "Your role"}<br />{company || "Your company"}</p>
          <div className="foot"><span>{pass}</span><span>{deg(b)}</span></div>
          <p className="id">{id ?? "Pass ID issued on registration"}</p>
        </div>
      </div>
    </Lanyard>
  );
}

type V = { name: string; email: string; company: string; role: string; pass: string };
type R = V & { id: string; sessions: string[] };
function passId(v: V) {
  const rnd = seeded(v.name + v.email + v.company);
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (n: number) => Array.from({ length: n }, () => abc[Math.floor(rnd() * abc.length)]).join("");
  return `NS27-${pick(4)}-${pick(4)}`;
}

export function Registration() {
  const [stored, setPicks] = useStored<string[]>(PICKS);
  const picks = stored ?? [];
  const f = useDemoForm<V, R>({
    key: "northstar-pass", initial: { name: "", email: "", company: "", role: "", pass: "" },
    validate: (v) => ({
      name: v.name.trim().length > 1 ? undefined : "Enter your name as it should appear on the badge.",
      email: isEmail(v.email) ? undefined : "Enter a full email address, like name@company.com.",
      company: v.company.trim() ? undefined : "Enter your company or institution.",
      role: v.role.trim() ? undefined : "Enter your role.",
      pass: v.pass ? undefined : "Choose a pass.",
    }),
    toResult: (v) => ({ ...v, id: passId(v), sessions: picks }),
  });
  const v = f.values;
  const passName = (id: string) => c.passes.find((p) => p.id === id)?.name ?? "Delegate";

  if (f.result) {
    const r = f.result;
    const mine = allSessions.filter((s) => r.sessions.includes(s.id));
    return (
      <div id="northstar-pass-done" tabIndex={-1} className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:order-2"><Badge name={r.name} company={r.company} role={r.role} pass={passName(r.pass)} id={r.id} /></div>
        <div className="lg:col-span-7">
          <h3 className="big text-[clamp(3.5rem,8vw,8rem)]">You&rsquo;re in, {r.name.split(" ")[0]}.</h3>
          <p className="mt-6 max-w-[34ch] text-2xl leading-tight">Your bearing is {deg(bearingOf(r.name))}. Somewhere in the hall is a person at {deg((bearingOf(r.name) + 180) % 360)}. Have lunch with them.</p>
          <p className="mt-5 max-w-[48ch] text-lg">In a live site, your pass would now be on its way to {r.email}. Bring the ID or the badge. Either works at Gate 5.</p>
          <p className="mt-6 text-xl font-bold">{r.id}</p>
          {mine.length > 0 && (
            <ul className="mt-8">
              {mine.map((s) => <li key={s.id} className="n-rule grid grid-cols-[8.5rem_1fr] gap-4 py-3"><span className="font-bold">{s.date.slice(0, 6)} {s.start}</span><span>{s.title}<br />{s.hall}</span></li>)}
            </ul>
          )}
          <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3">
            <a className="n-btn" download="northstar-2027.ics" href={icsHref({ title: "Northstar Future Summit 2027", start: c.starts, end: c.ends, location: `${c.venue.name}, ${c.venue.area}`, description: `Pass ${r.id}` })}>Add to calendar</a>
            <button type="button" className="n-link min-h-11" onClick={f.reset}>Register someone else</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-14 lg:grid-cols-12">
      <form onSubmit={f.submit} noValidate className="grid gap-7 md:grid-cols-2 lg:col-span-7">
        <TextField label="Name" name="name" autoComplete="name" value={v.name} onChange={(x) => f.set("name", x)} error={f.errors.name} />
        <TextField label="Work email" name="email" type="email" autoComplete="email" value={v.email} onChange={(x) => f.set("email", x)} error={f.errors.email} />
        <TextField label="Company" name="company" autoComplete="organization" value={v.company} onChange={(x) => f.set("company", x)} error={f.errors.company} />
        <TextField label="Role" name="role" autoComplete="organization-title" value={v.role} onChange={(x) => f.set("role", x)} error={f.errors.role} />
        <RadioGroup className="passes md:col-span-2" label="Pass" name="pass" value={v.pass} onChange={(x) => f.set("pass", x)} error={f.errors.pass}
          options={c.passes.map((p) => ({ value: p.id, label: p.name, note: `${p.price}. ${p.note}` }))} />
        <CheckGroup className="sess md:col-span-2" optional label="Sessions you're interested in" name="sessions" value={picks} onChange={setPicks}
          options={allSessions.filter((s) => s.track !== "all").map((s) => ({ value: s.id, label: s.title, note: `${s.date}, ${s.start}. ${trackName(s.track)}` }))} />
        <div className="md:col-span-2"><button className="n-btn w-full md:w-auto" disabled={f.pending}>{f.pending ? "Issuing your pass…" : "Register"}</button></div>
      </form>
      <div className="hidden lg:col-span-5 lg:block"><div className="sticky top-8"><Badge name={v.name} company={v.company} role={v.role} pass={passName(v.pass)} /></div></div>
    </div>
  );
}

export function Archive({ images }: { images: Img[] }) {
  const { open, dialog } = useLightbox(images);
  const y = [[60, -60], [180, -120], [20, -40], [140, -160]] as [number, number][];
  return (
    <>
      <div className="n-archive">
        {images.map((g, i) => (
          <Drift key={g.src} y={y[i % 4]}>
            <button type="button" onClick={() => open(i)} aria-label={`View photo: ${g.alt}`}>
              <Image src={g.src} alt="" fill sizes="(min-width: 900px) 28vw, 50vw" className="object-cover" />
            </button>
          </Drift>
        ))}
      </div>
      {dialog}
    </>
  );
}
