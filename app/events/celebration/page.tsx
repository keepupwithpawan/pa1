import { Brygada_1918, Kalam, Young_Serif } from "next/font/google";
import Image from "next/image";
import { MemoryWall, ReplyCard, Sleeps } from "@/components/events/celebration/live";
import { DemoLink, MobileMenu } from "@/components/events/shared/chrome";
import { Drift, Reveal, Rise } from "@/components/events/shared/motion";
import { celebration as c } from "@/data/events/celebration";
import { icsHref } from "@/lib/events/calendar";
import { pageMeta } from "@/lib/events/metadata";
import "@/app/events/styles/celebration.css";

const display = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--ff-display" });
const body = Brygada_1918({ subsets: ["latin"], style: ["normal", "italic"], variable: "--ff-body" });
const hand = Kalam({ subsets: ["latin"], weight: "400", variable: "--ff-aux" });

export const metadata = pageMeta(c.meta, "/events/celebration");

const Folio = ({ n, className = "" }: { n: number; className?: string }) => (
  <div className={`wrap folio ${className}`} aria-hidden="true"><span>{c.masthead}, {c.issue}</span><span>{n}</span></div>
);

export default function Celebration() {
  return (
    <div className={`theme celebration ${display.variable} ${body.variable} ${hand.variable}`}>
      <section className="spread" aria-label="Cover and invitation">
        <div className="cover flex flex-col">
          <Image src={c.cover.image.src} alt={c.cover.image.alt} fill sizes="(min-width: 960px) 52vw, 100vw" quality={82} preload className="object-cover" style={{ objectPosition: c.cover.image.focus }} />
          <div className="flex min-h-14 items-center justify-between gap-4 px-5 pt-2 lg:px-8"><p className="font-bold">{c.issue}<span className="max-[959px]:hidden">. {c.tagline}</span></p><div className="min-[960px]:hidden"><MobileMenu label="Contents" items={c.contents} /></div><p className="hidden min-[960px]:block">November 2027</p></div>
          <h1 className="mast"><span className="sr-only">You&rsquo;re invited to the sixtieth birthday of </span>{c.masthead}</h1>
          <div className="mt-auto flex items-end justify-between gap-4 px-5 pb-20 lg:px-8 lg:pb-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-9">{c.cover.lines.map((l) => <p key={l.big} className="coverline leading-snug"><span className="ys block pb-1 text-[2.1rem]">{l.big}</span>{l.small}</p>)}</div>
            <div className="barcode shrink-0" aria-hidden="true"><i />20 11 2027<br />{c.cover.price}</div>
          </div>
        </div>
        <div className="page flex flex-col justify-between gap-10 px-5 py-14 md:px-12 lg:pb-20 lg:pt-10 xl:px-16">
          <div>
            <p className="ys text-[clamp(2.3rem,3.7vw,4rem)] leading-[1.04]">{c.invite.title}</p>
            <p className="mt-6 max-w-[38ch] text-xl">{c.invite.body}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3"><a href="#rsvp" className="c-post inline-flex items-center">Reply</a><p className="hand text-xl text-accent-text"><Sleeps /></p></div>
          </div>
          <nav aria-label="Contents"><ol className="toc">{c.contents.map((t) => <li key={t.href}><a href={t.href}><span className="ys text-accent-text">{t.page}</span><span>{t.label}</span></a></li>)}</ol></nav>
        </div>
      </section>

      <main id="main">
        <section id="letter" className="bg-soft pt-20 md:pt-32">
          <div className="wrap grid gap-12 pb-14 md:grid-cols-12 md:pb-20">
            <div className="md:col-span-7">
              <h2 className="!text-[clamp(2.3rem,4.9vw,4.4rem)]"><Rise text={c.letter.title} /></h2>
              <div className="mt-10 gap-10 space-y-5 md:mt-14 lg:columns-2">{c.letter.paragraphs.map((p, i) => <p key={p} className={i ? "" : "dropcap"}>{p}</p>)}
                <p className="hand pt-2 text-[2.1rem] text-accent-text">{c.letter.signed}</p><p className="!mt-0 italic">{c.letter.role}</p></div>
            </div>
            <Drift y={[90, -90]} rotate={[5, -3]} className="md:col-span-4 md:col-start-9">
              <figure><div className="relative aspect-[4/5]"><Image src={c.letter.image.src} alt={c.letter.image.alt} fill sizes="(min-width: 768px) 32vw, 90vw" className="object-cover" style={{ objectPosition: "68% 50%" }} /></div><figcaption className="hand mt-3 text-xl">{c.letter.caption}</figcaption></figure>
            </Drift>
          </div>
          <Folio n={5} />
        </section>

        <section id="interview" className="bg-[var(--olive)] text-[#fbf0d6]">
          <div className="grid lg:grid-cols-[5fr_7fr]">
            <div className="relative min-h-[88vw] overflow-clip lg:min-h-0"><Drift className="absolute inset-x-0 -inset-y-[14%]" inner="relative h-full" y={["-10%", "10%"]}><Image src={c.interview.image.src} alt={c.interview.image.alt} fill sizes="(min-width: 1024px) 50vw, 120vw" className="object-cover" /></Drift>
              <div className="absolute inset-0 bg-gradient-to-t from-[#2d3015] via-[#2d3015]/35 to-transparent" />
              <p className="ys absolute inset-x-0 bottom-0 p-5 text-[clamp(2.6rem,4.9vw,4.9rem)] leading-[.98] md:p-10">{c.interview.quote}</p></div>
            <div className="px-5 py-16 md:px-14 md:py-28 xl:px-24">
              <h2 className="max-w-[11ch]"><Rise text={c.interview.title} /></h2><p className="mt-5 max-w-[36ch] text-xl italic">{c.interview.intro}</p>
              <dl className="mt-12 grid max-w-2xl gap-9 md:mt-16">{c.interview.items.map((x) => <div key={x.q}><dt className="italic text-[#f0c667]">{x.q}</dt><dd className="mt-1 text-[clamp(1.4rem,2.1vw,1.85rem)] leading-snug">{x.a}</dd></div>)}</dl>
            </div>
          </div>
        </section>

        <section id="evening" className="overflow-clip bg-accent pt-20 text-[#fff3dc] md:pt-28">
          <div className="wrap grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5"><h2 className="sr-only">{c.evening.title}</h2>
              <Drift x={["-9vw", "6vw"]} rotate={[-9, 4]}><p className="ys text-[clamp(11rem,46vw,17rem)] !leading-[.72] !tracking-[-.07em] md:text-[clamp(10rem,25vw,23rem)]">{c.evening.day}</p></Drift>
              <p className="ys mt-7 text-4xl md:mt-10 md:text-5xl">{c.evening.month}</p><p className="mt-3 text-xl">{c.evening.weekday}, 5:30 pm until you&rsquo;re sent home</p>
              <a download="sudha-60.ics" className="mt-4 inline-flex min-h-11 items-center underline decoration-2 underline-offset-4" href={icsHref({ title: "Sudha's 60th birthday", start: c.starts, end: c.ends, location: c.venue.address })}>Add to calendar</a></div>
            <ol className="order md:col-span-7 md:self-end">{c.evening.order.map((o, i) => <li key={o.time}><Reveal x={160} y={0} delay={i * 0.05} duration={0.9} className="order-row"><span className="ys text-2xl">{o.time}</span><h3 className="text-2xl md:text-[1.7rem]">{o.name}</h3><p className="col-start-2 md:col-start-auto">{o.text}</p></Reveal></li>)}</ol>
          </div>
          <Folio n={11} className="mt-10" />
        </section>

        <section id="venue" className="overflow-clip pt-20 md:pt-32">
          <div className="wrap grid gap-10 md:grid-cols-12 md:gap-14">
            <Reveal y={60} x={-220} rotate={-8} duration={1.2} className="max-md:-mx-5 md:col-span-5"><div className="relative aspect-[3/4]"><Image src={c.venue.image.src} alt={c.venue.image.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" /></div></Reveal>
            <div className="md:col-span-7"><h2><Rise text={c.venue.title} /></h2>
              <p className="mt-6 text-2xl">{c.venue.address}</p>
              <a className="lk inline-flex min-h-11 items-center" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.venue.mapQuery)}`}>Open in Maps</a>
              <dl className="mt-10 grid gap-x-10 gap-y-8 lg:grid-cols-2">{c.venue.notes.map((n) => <div key={n.name}><dt className="ys text-2xl">{n.name}</dt><dd className="mt-2 max-w-[40ch]">{n.text}</dd></div>)}</dl></div>
          </div>
          <Folio n={13} className="mt-10 md:mt-16" />
        </section>

        <section id="wear" className="overflow-hidden bg-[#e7cfa4] pb-20 pt-20 md:pb-28 md:pt-32">
          <div className="wrap grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4"><h2><Rise text={c.wear.title} /></h2><p className="mt-6 max-w-[34ch] text-xl">{c.wear.body}</p><p className="hand mt-6 text-2xl text-accent-text">{c.wear.note}</p></div>
            <ul className="line md:col-span-7 md:col-start-6">{c.wear.cloths.map((k) => <li key={k.name} className="cloth" style={{ "--c": k.hex, "--b": k.border } as React.CSSProperties}><span className="ys w-full pb-5 text-center text-[clamp(1.05rem,2vw,1.6rem)] text-[#fff8ea]" style={{ textShadow: "0 1px 6px rgb(40 15 5 / .65)" }}>{k.name}</span></li>)}</ul>
          </div>
        </section>

        <section id="wall" className="bg-soft pt-20 md:pt-32">
          <div className="wrap"><div className="mb-12 flex flex-col gap-5 md:mb-20 md:flex-row md:items-end md:justify-between"><h2><Rise text={c.wall.title} /></h2><p className="max-w-[36ch] text-xl">{c.wall.body}</p></div><MemoryWall /></div>
          <Folio n={17} className="mt-14" />
        </section>

        <section id="rsvp" className="overflow-clip bg-[var(--olive)] px-4 py-20 md:py-32"><Reveal y={240} rotate={-9} duration={1.1} className="mx-auto max-w-4xl"><ReplyCard /></Reveal></section>
      </main>
      <footer className="bg-[var(--ink)] text-[#f5ebd8]"><div className="wrap flex flex-col gap-4 pb-24 pt-10 md:flex-row md:justify-between md:pl-48"><p className="hand text-xl">{c.colophon}</p><p className="max-w-[56ch]">{c.demoNote}</p></div></footer>
      <DemoLink />
    </div>
  );
}
