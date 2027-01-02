import { Alegreya_Sans, Bellefair, Tiro_Devanagari_Hindi } from "next/font/google";
import Image from "next/image";
import { DemoLink, MobileMenu } from "@/components/events/shared/chrome";
import { Drift, Reveal, Rise } from "@/components/events/shared/motion";
import { Arch, ArchDefs } from "@/components/events/wedding/arch";
import { WeddingCountdown, WeddingGallery, WeddingRsvp } from "@/components/events/wedding/live";
import { Functions, Petals, Strand, WeddingHero } from "@/components/events/wedding/scenes";
import { Toran } from "@/components/events/wedding/toran";
import { wedding as w } from "@/data/events/wedding";
import { pageMeta } from "@/lib/events/metadata";
import "@/app/events/styles/wedding.css";

const display = Bellefair({ subsets: ["latin"], weight: "400", variable: "--ff-display" });
const body = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--ff-body" });
const deva = Tiro_Devanagari_Hindi({ subsets: ["devanagari"], weight: "400", variable: "--ff-aux" });

export const metadata = pageMeta(w.meta, "/events/wedding");

export default function Wedding() {
  return (
    <div className={`theme wedding ${display.variable} ${body.variable} ${deva.variable}`}>
      <ArchDefs />
      <WeddingHero
        header={<header className="flex items-center justify-between px-5 py-3 md:px-10 md:py-5">
          <a href="#main" className="disp flex min-h-11 items-center text-2xl">{w.couple.monogram}</a>
          <nav aria-label="Sections" className="hidden gap-8 md:flex">
            {w.nav.map((n) => <a key={n.href} href={n.href} className="ul py-2">{n.label}</a>)}
          </nav>
          <div className="flex items-center gap-4">
            <a href="#rsvp" className="ul flex min-h-11 items-center font-bold">RSVP</a>
            <div className="md:hidden"><MobileMenu items={w.nav} /></div>
          </div>
        </header>}
        footer={<div className="flex flex-col items-center gap-5 px-6 pb-20 pt-8 text-center md:flex-row md:justify-between md:px-10 md:pb-10 md:text-left">
          <p className="md:order-1 md:pl-36">{w.dateLine}<br />{w.placeLine}</p>
          <div className="md:order-2"><WeddingCountdown /></div>
        </div>}
      />

      <main id="main">
        <section className="tooth bg-paper">
          <Toran />
          <div className="wrap pad !pt-16 text-center md:!pt-24">
            <Reveal y={18} duration={1.2}>
              <p className="bless-still deva text-[clamp(2.5rem,6vw,4.5rem)] leading-tight text-accent-text">{w.invitation.blessing}</p>
              <p className="mx-auto mt-8 max-w-[30ch] italic md:max-w-none md:text-xl">{w.invitation.hosts}</p>
              <p className="disp mx-auto mt-6 max-w-[24ch] text-[clamp(1.95rem,4.1vw,3.6rem)] leading-[1.12] [text-wrap:balance]">{w.invitation.body}</p>
              <p className="mt-9 text-xl">{w.invitation.close}</p>
            </Reveal>
          </div>
        </section>

        <section id="story" className="tooth bg-soft">
          <div className="wrap pad grid gap-14 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2><Rise text={w.story.title} /></h2>
              <div className="mt-14 hidden md:block">
                <Drift y={[120, -160]} rotate={[-4, 3]}><Arch image={w.story.image} sizes="30vw" className="w-[78%]" /></Drift>
              </div>
            </div>
            <div className="relative md:col-span-6 md:col-start-7">
              <Strand />
              <ol className="grid gap-14 pl-12 md:gap-24 md:pl-20">
                {w.story.items.map((s, i) => (
                  <li key={s.year}>
                    <Reveal x={90} y={20} duration={1.1}>
                      <p className="disp text-[clamp(4rem,9vw,8rem)] leading-[.8] text-accent-text">{s.year}</p>
                      <h3 className="mt-4 text-3xl md:text-4xl">{s.title}</h3>
                      <p className="mt-3 max-w-[40ch]">{s.text}</p>
                    </Reveal>
                    {i === 1 && <Reveal y={40} duration={1.1} className="mt-10 w-[72%] md:hidden"><Arch image={w.story.image} sizes="70vw" /></Reveal>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="functions">
          <div className="tooth bg-paper"><div className="wrap pad grid gap-6 md:grid-cols-12 md:items-end">
            <h2 className="md:col-span-7"><Rise text={w.functionsIntro.title} /></h2>
            <p className="max-w-[46ch] md:col-span-5">{w.functionsIntro.body}</p>
          </div></div>
          <Functions />
        </section>

        <section id="travel" className="bg-[var(--green)] text-[#f6f1e4]">
          <div className="relative h-[75vw] max-h-[52rem] min-h-96 overflow-clip">
            <Drift className="absolute inset-x-0 -inset-y-[14%]" inner="relative h-full" y={["-11%", "11%"]}><Image src={w.travel.image.src} alt={w.travel.image.alt} fill sizes="100vw" quality={82} className="object-cover" /></Drift>
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#14352b] to-transparent" />
            <h2 className="wrap absolute inset-x-0 bottom-0 pb-[.14em] !text-[clamp(3.25rem,10vw,9.5rem)] !leading-[.88]"><Rise text={w.travel.title} /></h2>
          </div>
          <div className="wrap pb-24 pt-10 md:pb-40 md:pt-14">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <p className="max-w-[40ch] text-xl">{w.travel.venue}</p>
              <a className="w-btn gold" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.travel.mapQuery)}`} target="_blank" rel="noreferrer">Open in Maps</a>
            </div>
            <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3">
              {w.travel.modes.map((m, i) => <Reveal key={m.by} y={60} delay={i * 0.12} duration={1}><h3 className="text-4xl text-[#f0b755]">{m.by}</h3><p className="mt-3 max-w-[36ch]">{m.text}</p></Reveal>)}
            </div>
            <h3 className="mt-16 text-4xl md:mt-24">Our shuttles</h3>
            <dl className="mt-6 border-t border-white/30">
              {w.travel.shuttles.map((s) => (
                <div key={s.when} className="grid gap-1 border-b border-white/30 py-5 md:grid-cols-3 md:gap-8"><dt className="font-bold">{s.when}</dt><dd>{s.times}</dd><dd className="italic">{s.route}</dd></div>
              ))}
            </dl>
            <p className="mt-8 max-w-[52ch]">{w.travel.contact}</p>
          </div>
        </section>

        <section id="stay" className="tooth bg-paper">
          <div className="wrap pad">
            <div className="grid gap-6 md:grid-cols-12 md:items-end"><h2 className="md:col-span-7"><Rise text={w.stays.title} /></h2><p className="max-w-[44ch] md:col-span-5">{w.stays.body}</p></div>
            <ul className="mt-14 md:mt-20">
              {w.stays.items.map((s) => (
                <li key={s.name} className="grid gap-x-10 gap-y-3 border-t border-line py-9 md:grid-cols-12">
                  <h3 className="text-[clamp(2.1rem,3.6vw,3.25rem)] md:col-span-5">{s.name}</h3>
                  <p className="max-w-[44ch] md:col-span-4">{s.body}</p>
                  <p className="md:col-span-3 md:text-right">{s.where}<br />{s.rate}<br />Code <span className="font-bold">{s.code}</span></p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="know" className="tooth bg-soft">
          <div className="wrap pad grid gap-16 md:grid-cols-12">
            <div className="md:col-span-7"><h2 className="mb-10 md:mb-14"><Rise text={w.know.title} /></h2>
              {w.know.faqs.map((q) => <details key={q.q}><summary>{q.q}</summary><p className="max-w-[54ch] pb-6">{q.a}</p></details>)}
            </div>
            <div className="self-end md:col-span-4 md:col-start-9">
              <h3 className="text-4xl">Words you&rsquo;ll hear</h3>
              <dl className="mt-6 grid gap-5">
                {w.know.words.map((x) => <div key={x.word}><dt className="disp text-2xl text-accent-text">{x.word}</dt><dd>{x.means}</dd></div>)}
              </dl>
            </div>
          </div>
        </section>

        <section className="tooth bg-paper" aria-labelledby="gal">
          <div className="wrap pad">
            <div className="mb-10 grid gap-5 md:mb-16 md:grid-cols-12 md:items-end"><h2 id="gal" className="md:col-span-7"><Rise text={w.gallery.title} /></h2><p className="max-w-[40ch] md:col-span-5">{w.gallery.body}</p></div>
            <WeddingGallery images={w.gallery.images} />
          </div>
        </section>

        <section id="rsvp" className="relative overflow-clip bg-[var(--green)] text-[#f6f1e4]">
          <Toran />
          <Petals count={12} seed="rsvp" />
          <div className="relative z-[1] mx-auto max-w-4xl px-4 pb-28 pt-14 md:pb-44 md:pt-20">
            <div className="pb-12 text-center md:pb-16"><h2><Rise text={w.rsvp.title} /></h2><p className="mx-auto mt-5 max-w-[40ch] text-xl">{w.rsvp.body}</p></div>
            <WeddingRsvp />
          </div>
        </section>
      </main>
      <footer className="border-t border-white/25 bg-[var(--green)] px-6 pb-24 pt-14 text-center text-[#f6f1e4]">
        <p className="deva text-3xl text-[#f0b755]">{w.couple.devanagari}</p>
        <p className="mt-3">{w.footer}</p>
        <p className="mx-auto mt-8 max-w-[56ch] text-base opacity-85">{w.demoNote}</p>
      </footer>
      <DemoLink />
    </div>
  );
}
