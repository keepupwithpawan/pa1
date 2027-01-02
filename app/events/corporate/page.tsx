import { Special_Gothic, Special_Gothic_Condensed_One } from "next/font/google";
import Image from "next/image";
import { Agenda, Archive, Registration, SummitCountdown } from "@/components/events/corporate/live";
import { Cuts, Dial, FixedPoint, HeroNeedle, Speakers, Tracks } from "@/components/events/corporate/scenes";
import { DemoLink, MobileMenu } from "@/components/events/shared/chrome";
import { Drift, Reveal, Rise } from "@/components/events/shared/motion";
import { corporate as c } from "@/data/events/corporate";
import { pageMeta } from "@/lib/events/metadata";
import "@/app/events/styles/corporate.css";

const display = Special_Gothic_Condensed_One({ subsets: ["latin"], weight: "400", variable: "--ff-display" });
const body = Special_Gothic({ subsets: ["latin"], axes: ["wdth"], variable: "--ff-body" });

export const metadata = pageMeta(c.meta, "/events/corporate");

const logo = {
  wide: { fontStretch: "125%", fontWeight: 700, letterSpacing: "-.03em" },
  mono: { fontWeight: 500, letterSpacing: "-.05em", fontSize: "1.15em" },
  thin: { fontStretch: "125%", fontWeight: 400, letterSpacing: ".06em" },
  normal: { fontWeight: 700, letterSpacing: "-.02em" },
  condensed: { fontFamily: "var(--ff-display)", fontSize: "1.55em" },
} as const;

export default function Corporate() {
  return (
    <div className={`theme corporate ${display.variable} ${body.variable}`}>
      <section className="n-hero" aria-label="Summit">
        <HeroNeedle />
        <header className="wrap relative z-10 flex w-full items-center justify-between gap-4 py-4">
          <p className="max-w-[24ch] leading-snug md:max-w-[30ch] md:text-xl">{c.lead}</p>
          <nav aria-label="Sections" className="hidden gap-8 self-start md:flex">{c.nav.map((n) => <a key={n.href} href={n.href} className="n-nav">{n.label}</a>)}</nav>
          <div className="self-start md:hidden"><MobileMenu items={c.nav} /></div>
        </header>
        <div className="n-poster">
          <h1><span className="l1"><span>North</span><span>star</span></span> <span className="l2"><span>Future</span> <span>Summit</span> <span className="yr">{c.year}</span></span></h1>
        </div>
        <div className="n-strip wrap">
          <p>{c.dateLine}</p>
          <p>{c.venue.name}, {c.venue.area}</p>
          <p className="tabular-nums"><SummitCountdown /></p>
          <a href="#register" className="n-btn">Get a pass</a>
        </div>
      </section>

      <main id="main">
        <FixedPoint />
        <section className="wrap grid gap-6 py-24 text-2xl leading-tight md:grid-cols-12 md:py-40 md:text-[clamp(1.6rem,2.7vw,2.9rem)]">
          <Reveal x={-120} y={0} className="md:col-span-7"><p>{c.about.body[0]}</p></Reveal>
          <Reveal x={120} y={0} delay={0.1} className="md:col-span-7 md:col-start-6 md:mt-10"><p>{c.about.body[1]}</p></Reveal>
        </section>
        <Tracks />

        <section className="wrap py-24 md:py-44" aria-labelledby="cuts">
          <h2 id="cuts" className="mb-14 md:mb-24"><Rise text={c.cuts.title} /></h2>
          <Cuts />
        </section>

        <section id="agenda" className="on-ink bg-ink py-24 text-paper md:py-40"><div className="wrap"><h2 className="sr-only">Agenda</h2><Agenda /></div></section>

        <section id="speakers" className="overflow-clip pt-24 md:pt-40">
          <div className="wrap mb-12 flex flex-col gap-5 md:mb-20 md:flex-row md:items-end md:justify-between">
            <h2><Rise text="Speakers" /></h2><p className="max-w-[26ch] text-2xl leading-tight">{c.speakersNote}</p>
          </div>
          <Speakers />
        </section>

        <section id="venue" className="on-ink bg-[var(--green)] text-paper">
          <div className="relative h-[80vw] max-h-[48rem] overflow-clip"><Drift className="absolute inset-x-0 -inset-y-[16%]" inner="relative h-full" y={["-12%", "12%"]}><Image src={c.travel.image.src} alt={c.travel.image.alt} fill sizes="100vw" quality={82} className="object-cover" /></Drift></div>
          <div className="wrap pb-24 md:pb-40">
            <h2 className="n-venue"><Rise text={c.venue.name} /></h2>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 text-2xl"><p>{c.venue.area}</p>
              <a className="n-link inline-flex min-h-11 items-center" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.travel.mapQuery)}`}>Open in Maps</a></div>
            <dl className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
              {c.travel.items.map((t) => <div key={t.from}><Dial bearing={t.bearing} /><dt className="mt-5 text-xl font-bold">{t.from}</dt><dd><span className="big block py-1 text-6xl md:text-7xl">{t.time}</span><span className="mt-2 block max-w-[30ch] text-lg leading-snug">{t.text}</span></dd></div>)}
            </dl>
          </div>
        </section>

        <section id="register" className="overflow-clip bg-[var(--pink)] py-24 md:py-40">
          <div className="wrap">
            <h2 className="n-venue"><Rise text={c.register.title} /></h2>
            <div className="mb-16 mt-8 grid gap-5 text-xl leading-snug md:mb-24 md:grid-cols-2 md:text-2xl"><p className="max-w-[36ch]">{c.register.bearing}</p><p className="max-w-[40ch]">{c.register.body}</p></div>
            <Registration />
          </div>
        </section>

        <section id="faq" className="wrap grid gap-10 py-24 md:grid-cols-12 md:py-40">
          <h2 className="!text-[clamp(4rem,9vw,9rem)] md:col-span-4">Before you ask</h2>
          <div className="md:col-span-8">{c.faqs.map((q) => <details key={q.q}><summary>{q.q}</summary><p className="max-w-[56ch] pb-7 text-xl">{q.a}</p></details>)}</div>
        </section>

        <section aria-labelledby="partners" className="wrap pb-24 md:pb-36">
          <h2 id="partners" className="!text-3xl !leading-none md:!text-4xl">With support from</h2>
          <ul className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5 text-[clamp(1.4rem,2.5vw,2.4rem)] md:gap-x-16">{c.partners.map((p) => <li key={p.name} style={logo[p.style]}>{p.name}</li>)}</ul>
        </section>

        <section aria-labelledby="archive" className="on-ink overflow-clip bg-[var(--red)] pt-24 md:pt-40">
          <div className="wrap grid gap-6 md:grid-cols-12 md:items-end"><h2 id="archive" className="md:col-span-8"><Rise text={c.archive.title} /></h2><p className="max-w-[40ch] text-xl md:col-span-4">{c.archive.body}</p></div>
          <Archive images={c.archive.images} />
          <ul className="wrap pb-20 md:pb-32">
            {c.archive.talks.map((t, i) => <li key={t.title} className="n-rule"><Reveal x={-80} y={0} delay={i * 0.08} className="flex items-baseline justify-between gap-5 py-4"><span className="big text-[clamp(2rem,5vw,4.75rem)]">{t.title}</span><span className="text-xl font-bold tabular-nums">{t.length}</span></Reveal></li>)}
          </ul>
        </section>
      </main>
      <footer className="bg-ink text-paper"><div className="wrap flex flex-col gap-4 pb-24 pt-10 md:flex-row md:justify-between md:pl-48"><p>Northstar Institute, Mumbai</p><p className="max-w-[62ch]">{c.demoNote}</p></div></footer>
      <DemoLink />
    </div>
  );
}
