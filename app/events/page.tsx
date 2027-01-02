import { Bellefair, Familjen_Grotesk, Modak, Special_Gothic_Condensed_One, Young_Serif } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Needle } from "@/components/events/corporate/needle";
import { Inbox, Ruler, Sentence, Showcase, YourName } from "@/components/events/hub/scenes";
import { Logo } from "@/components/events/shared/logo";
import { Drift, Reveal, Rise } from "@/components/events/shared/motion";
import { Umbrella } from "@/components/events/shared/umbrella";
import { hub } from "@/data/events/hub";
import { mailto, site } from "@/data/events/site";
import { pageMeta } from "@/lib/events/metadata";
import "@/app/events/styles/hub.css";

const main = Familjen_Grotesk({ subsets: ["latin"], variable: "--ff-display" });
const wed = Bellefair({ subsets: ["latin"], weight: "400", variable: "--ff-wed" });
const corp = Special_Gothic_Condensed_One({ subsets: ["latin"], weight: "400", variable: "--ff-corp" });
const fest = Modak({ subsets: ["latin"], weight: "400", variable: "--ff-fest" });
const cel = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--ff-cel" });

export const metadata = pageMeta(hub.meta, "/events");

export default function Hub() {
  const fonts = [main, wed, corp, fest, cel].map((f) => f.variable).join(" ");
  return (
    <div className={`theme hub ${fonts}`} style={{ "--ff-body": "var(--ff-display)" } as React.CSSProperties}>
      <header className="wrap flex items-center justify-between gap-4 py-5">
        <div className="flex items-end gap-4"><Logo className="h-11 md:h-13" /><p className="hidden leading-none md:block">by {site.owner}</p></div>
        <nav aria-label="Main" className="flex items-center gap-6">
          <a href="#demos" className="link hidden py-2 md:inline">Demos</a>
          <a href="#agencies" className="link hidden py-2 md:inline">For agencies</a>
          <a href="#process" className="link hidden py-2 md:inline">Process</a>
          <a href={mailto} className="link py-3 font-semibold">Email me</a>
        </nav>
      </header>

      <main id="main">
        <section className="wrap overflow-x-clip pb-20 pt-8 md:pb-28 md:pt-14">
          <h1 className="max-w-[13ch] md:max-w-none"><Rise text={hub.hero.headline} stagger={0.045} /></h1>
          <div className="mt-7 flex flex-col gap-7 md:mt-10 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[44ch] text-lg leading-normal md:text-xl">{hub.hero.lead}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href="#demos" className="btn">See the four demos</a>
              <a href={mailto} className="link py-3 font-semibold">Tell me about an event</a>
            </div>
          </div>
          <div className="keepsakes">
            <Drift className="keep-layer" inner="keep-layer" y={["0vw", "-4vw"]} rotate={[0, -7]} offset={["start 0.45", "end start"]}>
  <Link href="/events/wedding" prefetch={false} className="keep keep-invite" aria-label="Open the wedding demo">
              <span className="k-invite">
                <span className="pic"><Image src="/events/images/wedding/lake-dusk.jpg" alt="" fill sizes="(min-width: 700px) 20vw, 40vw" className="object-cover" loading="eager" /></span>
                <b>Aarav<br />&amp; Meera</b><small>10 to 12 December</small>
              </span>
            </Link>
            </Drift>
            <Drift className="keep-layer" inner="keep-layer" y={["0vw", "-10vw"]} rotate={[0, 6]} offset={["start 0.45", "end start"]}>
  <Link href="/events/corporate" prefetch={false} className="keep keep-badge" aria-label="Open the corporate summit demo">
              <span className="k-badge block"><span className="strap block" /><span className="body"><Needle north="#e7e8e2" south="#f3b4d4" /><b>Northstar<br />Future<br />Summit</b><small>Delegate</small></span></span>
            </Link>
            </Drift>
            <Drift className="keep-layer" inner="keep-layer" y={["0vw", "2vw"]} rotate={[0, 9]} offset={["start 0.45", "end start"]}>
  <Link href="/events/festival" prefetch={false} className="keep keep-ticket" aria-label="Open the festival demo">
              <span className="k-ticket"><span className="main"><b>Monsoon<br />City</b><small>Three days. Bring an umbrella.</small></span><span className="stub"><Umbrella colors={["#1f4bff", "#fff8e6"]} /></span></span>
            </Link>
            </Drift>
            <Drift className="keep-layer" inner="keep-layer" y={["0vw", "-7vw"]} rotate={[0, -6]} offset={["start 0.45", "end start"]}>
  <Link href="/events/celebration" prefetch={false} className="keep keep-mag" aria-label="Open the birthday celebration demo">
              <span className="k-mag block"><Image src="/events/images/celebration/marigold-hand.jpg" alt="" fill sizes="(min-width: 700px) 22vw, 40vw" className="object-cover" loading="eager" /><b>Sudha</b><small>Issue No. 60<br />One evening only</small></span>
            </Link>
            </Drift>
          </div>
        </section>

        <section id="demos" className="relative">
          <div className="wrap grid gap-5 pb-14 md:grid-cols-12 md:items-end md:pb-20 md:pt-10">
            <h2 className="md:col-span-8"><Rise text={hub.demosIntro.title} /></h2>
            <p className="max-w-[40ch] text-lg leading-normal md:col-span-4">{hub.demosIntro.body}</p>
          </div>
          {hub.demos.map((d, i) => <Showcase key={d.id} demo={d} last={i === hub.demos.length - 1} />)}
        </section>

        <Inbox />

        <section className="wrap py-28 md:py-52" aria-label="What one link does"><Sentence /></section>

        <section id="agencies" className="bg-ink py-24 text-paper md:py-40">
          <div className="wrap">
            <h2 className="mb-16 md:mb-28" style={{ fontSize: "clamp(3rem, 10.6vw, 10.5rem)", lineHeight: 0.9 }}>{hub.whiteLabel.title.split("\n").map((l, i) => <span key={l} className="block"><Rise text={l} delay={i * 0.3} /> </span>)}</h2>
            <YourName />
            <dl className="mt-16 grid gap-x-10 gap-y-9 md:mt-24 md:grid-cols-4">
              {hub.whiteLabel.points.map((p, i) => (
                <Reveal key={p.name} y={50} delay={i * 0.08}><dt className="text-2xl font-semibold tracking-tight">{p.name}</dt><dd className="mt-2 max-w-[34ch] text-lg leading-normal opacity-90">{p.text}</dd></Reveal>
              ))}
            </dl>
          </div>
        </section>

        <section id="process" className="wrap py-24 md:py-40">
          <h2 className="mb-14 max-w-[14ch] md:mb-16" style={{ fontSize: "clamp(2.6rem, 7vw, 7rem)" }}><Rise text={hub.process.title} /></h2>
          <Ruler />
        </section>

        <section id="contact" className="overflow-clip bg-accent text-white">
          <div className="wrap py-20 md:py-32">
            <h2 className="max-w-[11ch]" style={{ fontSize: "clamp(3.2rem, 11vw, 11rem)", lineHeight: 0.94 }}><Rise text={hub.cta.title} /></h2>
            <p className="mt-7 max-w-[44ch] text-xl leading-normal">{hub.cta.body}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href={mailto} className="btn !bg-white !text-[#28102d] hover:!bg-[#28102d] hover:!text-white">{site.email}</a>
              {site.whatsapp && <a href={`https://wa.me/${site.whatsapp}`} className="link py-3 font-semibold">WhatsApp me</a>}
              {/* A full page load on purpose: it keeps the events stylesheet out of the portfolio. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className="link py-3 font-semibold">See my portfolio</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap flex flex-col gap-3 py-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start gap-4"><Logo className="h-16" /><p>By {site.owner}. {site.location}.</p></div>
        <p className="max-w-[60ch]">{hub.note}</p>
      </footer>
    </div>
  );
}
