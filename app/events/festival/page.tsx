import { Bricolage_Grotesque, Modak } from "next/font/google";
import Image from "next/image";
import { DaysToGo, FestivalGallery, Marquee, Schedule, Signup, Tickets } from "@/components/events/festival/live";
import { FestivalMap } from "@/components/events/festival/map";
import { Taxi } from "@/components/events/festival/taxi";
import { DemoLink, MobileMenu } from "@/components/events/shared/chrome";
import { Drift, Reveal } from "@/components/events/shared/motion";
import { Umbrella } from "@/components/events/shared/umbrella";
import { festival as f } from "@/data/events/festival";
import { pageMeta } from "@/lib/events/metadata";
import "@/app/events/styles/festival.css";

const modak = Modak({ subsets: ["latin", "devanagari"], weight: "400", variable: "--ff-display" });
const body = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--ff-body" });

export const metadata = pageMeta(f.meta, "/events/festival");

const acts = f.days.flatMap((d) => d.acts);
const tops = [["#ff4d8d", "#fff8e6"], ["#2242f0", "#fff8e6"], ["#00b074", "#fff8e6"]];

export default function Festival() {
  return (
    <div className={`theme festival ${modak.variable} ${body.variable}`}>
      <section className="f-hero" aria-label="Monsoon City Festival">
        <div className="f-rain" aria-hidden="true" />
        <header className="wrap relative z-10 flex w-full items-center justify-between gap-4 py-3">
          <p className="cond text-xl leading-none">{f.dateLine}</p>
          <nav aria-label="Sections" className="cond hidden gap-8 text-xl md:flex">{f.nav.map((n) => <a key={n.href} href={n.href} className="f-navlink">{n.label}</a>)}</nav>
          <div className="cond flex items-center gap-3 text-xl"><a href="#tickets" className="f-navlink hidden md:block">Get tickets</a><div className="md:hidden"><MobileMenu items={f.nav} /></div></div>
        </header>
        <h1>
          <span className="sr-only">Monsoon City Festival</span>
          <span className="f-word f-monsoon" aria-hidden="true">
            {["M", 0, "N", "S", 1, 2, "N"].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{typeof c === "number" ? <Umbrella colors={tops[c]} /> : c.toLowerCase() === "m" ? "M" : c.toLowerCase()}</span>)}
          </span>
          <span className="f-word f-city" aria-hidden="true">{["C", "i", "t", "y"].map((c, i) => <span key={i} style={{ "--i": i + 6 } as React.CSSProperties}>{c}</span>)}</span>
        </h1>
        <div className="f-side wrap relative z-[4] mt-3 max-[899px]:w-full md:mt-10 min-[900px]:mt-0 min-[900px]:max-w-[27rem] min-[900px]:!px-0">
          <p className="max-w-[30ch] text-xl font-semibold leading-snug">{f.lead} <span className="mt-2 block">{f.place}</span></p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"><a href="#tickets" className="f-btn">Get tickets</a><p className="font-semibold"><DaysToGo /></p></div>
        </div>
        <div className="h-[56vw] max-h-72 md:hidden" aria-hidden="true" />
        <div className="f-road"><Drift className="absolute inset-0" inner="absolute inset-0" x={["0vw", "95vw"]} offset={["end end", "end start"]}><Taxi className="f-taxi" /></Drift></div>
      </section>

      <main id="main">
        <Marquee names={acts.filter((a) => a.tier < 3).map((a) => a.name)} />

        <section className="on-blue overflow-hidden bg-[var(--blue)] py-20 text-white md:py-32" aria-labelledby="lineup">
          <div className="wrap">
            <h2 id="lineup" className="sr-only">Line-up</h2>
            <ul className="f-wall cond">
              {f.days.flatMap((d) => [...d.acts].sort((a, b) => a.tier - b.tier)).map((a) => <li key={a.name} className={`t${a.tier}`}>{a.tier === 1 ? <Drift x={f.days.findIndex((d) => d.acts.includes(a)) % 2 ? ["-16vw", "16vw"] : ["16vw", "-16vw"]}>{a.name}</Drift> : a.name}</li>)}
            </ul>
            <p className="mt-10 text-center text-xl md:mt-16">{f.dateLine}. {f.place}.</p>
          </div>
        </section>

        <section id="schedule" className="bg-soft py-20 md:py-32">
          <div className="wrap"><Reveal y={120} rotate={-5}><h2 className="mb-9 md:mb-12">Who, when, where</h2></Reveal><Schedule /></div>
        </section>

        <section id="food" className="relative overflow-hidden bg-[var(--leaf)] py-20 md:py-32">
          <Drift className="f-roll" x={["-20vw", "115vw"]} rotate={[0, 900]}><Umbrella colors={tops[0]} /></Drift>
          <div className="wrap relative">
            <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between"><Reveal y={120} rotate={6}><h2 className="max-w-[7ch]">{f.food.title}</h2></Reveal><p className="max-w-[34ch] text-xl font-semibold">{f.food.body}</p></div>
            <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {f.food.zones.map((z, i) => (
                <li key={z.name} className={i % 2 ? "lg:mt-12" : ""}>
                  <Reveal y={200} x={[-120, -40, 40, 120][i]} rotate={i % 2 ? 16 : -16} duration={0.9} delay={i * 0.07} className="h-full">
                    <div className="f-food h-full" style={{ background: z.tint === "#00b074" ? "#fff8e6" : z.tint, transform: `rotate(${[-2, 1.5, -1, 2][i]}deg)` }}>
                      <p className="f-price cond">{z.price}</p>
                      <div className="ph">{z.image && <Image src={z.image.src} alt={z.image.alt} fill sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 90vw" className="object-cover" />}</div>
                      <h3 className="mt-5 px-2 text-[2.1rem]">{z.name}</h3><p className="mt-2 px-2">{z.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="map" className="on-blue bg-[var(--blue)] py-20 text-white md:py-32">
          <div className="wrap"><div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"><Reveal y={120} rotate={-5}><h2>{f.map.title}</h2></Reveal><p className="max-w-[38ch] text-xl">{f.map.body}</p></div><FestivalMap /></div>
        </section>

        <section id="tickets" className="relative overflow-hidden bg-paper py-20 md:py-32">
          <div className="wrap">
            <div className="relative mb-12 md:mb-16"><h2 className="max-w-[8ch]">{f.tickets.title}</h2>
              <svg viewBox="0 0 200 200" className="f-sticker absolute right-0 top-[-4.25rem] w-24 md:top-0 md:w-56" aria-hidden="true">
                <circle cx="100" cy="100" r="98" fill="#16130d" /><defs><path id="ring" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" /></defs>
                <text fill="#ffc914" fontSize="21" fontWeight="700"><textPath href="#ring" textLength="470">{f.sticker}</textPath></text>
                <svg x="48" y="48" width="104" height="104"><Umbrella colors={["#ff4d8d", "#fff8e6"]} /></svg>
              </svg>
            </div>
            <Tickets />
          </div>
        </section>

        <section id="faq" className="on-ink bg-[var(--ink)] py-20 text-[#ffc914] md:py-32">
          <div className="wrap"><Reveal y={120} rotate={-4}><h2 className="mb-10 md:mb-14">Fair questions</h2></Reveal>
            {f.faqs.map((q, i) => <details key={q.q}><summary>{q.q}<Umbrella colors={tops[i % 3]} rim="#ffc914" /></summary><p className="max-w-[58ch] pb-7 text-xl text-[#fff8e6]">{q.a}</p></details>)}
          </div>
        </section>

        <section className="bg-[var(--pink)]" aria-labelledby="gal"><FestivalGallery /></section>

        <section id="signup" className="on-blue bg-[var(--blue)] py-20 text-white md:py-32">
          <div className="wrap grid gap-12 md:grid-cols-12">
            <div className="md:col-span-7"><p className="fat text-[clamp(4.6rem,14vw,13.5rem)] !leading-[1] text-[#ffc914]" lang="mr">{f.marathi}</p><p className="mt-2 text-xl">{f.marathiMeaning}</p>
              <h2 className="mt-12 font-normal !text-[clamp(2.5rem,5vw,4.5rem)]">{f.signup.title}</h2><p className="mt-4 max-w-[36ch] text-xl">{f.signup.body}</p></div>
            <div className="md:col-span-5 md:self-end"><Signup /></div>
          </div>
        </section>
      </main>
      <footer className="bg-[var(--ink)] text-[#fff8e6]"><div className="wrap flex flex-col gap-4 pb-24 pt-10 md:flex-row md:justify-between md:pl-48"><p>{f.place}</p><p className="max-w-[60ch]">{f.demoNote}</p></div></footer>
      <DemoLink />
    </div>
  );
}
