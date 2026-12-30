"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, DoorOpen, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { useSiteTheme } from "@/lib/useSiteTheme";
import type { Mood } from "./Room";
import { Loader } from "./Loader";
import * as sound from "./sound";
import { CLOSE_UPS, CURIOS, type Action, type CloseUp, type View } from "./spots";

const RoomScene = dynamic(() => import("./RoomScene"), { ssr: false });

/** No WebGL or a failed download just means a portfolio without the room. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const pill =
  "pointer-events-auto flex cursor-pointer items-center gap-2 rounded-full border text-[13px] font-medium shadow-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-95";
const roomPill = `${pill} border-white/25 bg-black/60 text-white hover:bg-black/80`;
const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6 } },
  exit: { opacity: 0, transition: { duration: 0.35 } },
};

const MUTED = "room-muted";
/** How much of the wait is over once the page's own code runs. */
const CODE = 0.2;
const TOTAL = Object.keys(CURIOS).length;
const LOOKS: [CloseUp, string][] = [
  ["board", "Look at the wire board"],
  ["books", "Look at the books"],
  ["bedside", "Look at the bedside shelves"],
  ["laptop", "Look at the laptop"],
  ["helmet", "Look at the helmet"],
];

/** Sound begins with the first click, tap or key, unless it was switched off last time. */
function useSound() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(MUTED)) return;
    const begin = () => {
      stopWaiting();
      // The first press may have been on the sound button itself.
      if (localStorage.getItem(MUTED)) return;
      sound.start();
      setOn(true);
    };
    const events = ["pointerup", "keydown"] as const;
    const stopWaiting = () => events.forEach((e) => window.removeEventListener(e, begin));
    events.forEach((e) => window.addEventListener(e, begin));
    return stopWaiting;
  }, []);
  const toggle = () => {
    if (on) {
      localStorage.setItem(MUTED, "1");
      sound.stop();
    } else {
      localStorage.removeItem(MUTED);
      sound.start();
    }
    setOn(!on);
  };
  return [on, toggle] as const;
}

/**
 * The portfolio (`children`) is one live page that never unmounts. Out in the
 * room it is drawn in perspective on the monitor; inside, it fills the window.
 * That is why the monitor always shows exactly where the visitor left off.
 */
export function RoomShell({ name, children }: { name: string; children: ReactNode }) {
  // Links straight to an inner page, like /magazine, open on that page.
  const startsInRoom = usePathname() === "/";
  const [view, setView] = useState<View>(startsInRoom ? "room" : "page");
  const [settled, setSettled] = useState(!startsInRoom);
  const [wanted, setWanted] = useState(startsInRoom);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  // The loader has all its lights on, and then has faded away.
  const [lit, setLit] = useState(!startsInRoom);
  const [open, setOpen] = useState(!startsInRoom);
  const [failed, setFailed] = useState(false);
  // The room opens at night whatever theme the portfolio is in. The fan waits to
  // be switched on, so that a still room needs no drawing at all.
  const [mood, setMood] = useState<Omit<Mood, "pageDark">>({ night: true, fairy: true, lamp: true, fan: false });
  const [held, setHeld] = useState<string | null>(null);
  const [found, setFound] = useState<ReadonlySet<string>>(new Set());
  const [nudges, setNudges] = useState({ chair: 0, guitar: 0 });
  const [pageDark] = useSiteTheme();
  const [soundOn, toggleSound] = useSound();
  const page = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLButtonElement>(null);

  const flip = (key: "night" | "fairy" | "lamp" | "fan") => setMood((m) => ({ ...m, [key]: !m[key] }));

  const goTo = (next: View) => {
    document.body.style.cursor = "";
    setHeld(null);
    setView(next);
  };
  const enter = () => {
    goTo("page");
    setLit(true);
    setOpen(true);
    if (!ready) setSettled(true);
  };
  const leave = () => {
    setWanted(true);
    goTo("room");
    if (ready) setSettled(false);
  };
  const fail = () => {
    setFailed(true);
    setLit(true);
    setView("page");
    setSettled(true);
  };

  const act = (action: Action) => {
    if (action === "page") enter();
    else if (action === "guitar") {
      sound.strum();
      setNudges((n) => ({ ...n, guitar: n.guitar + 1 }));
    } else if (action === "chair") setNudges((n) => ({ ...n, chair: n.chair + 1 }));
    else if (action === "music") sound.toggleMusic();
    else if (typeof action === "string") flip(action);
    else if ("go" in action) {
      goTo(action.go);
      // With a single thing to see, there is no need to click it again.
      if (action.go === "helmet" || action.go === "laptop") hold(action.go);
    } else if (action.curio === held) setHeld(null);
    else hold(action.curio);
  };
  const hold = (id: string) => {
    setHeld(id);
    setFound((f) => new Set(f).add(id));
  };

  useEffect(() => {
    if (!document.createElement("canvas").getContext("webgl2") || !("DecompressionStream" in window)) fail();
  }, []);

  // Code has arrived and is running; the room itself is still to come.
  useEffect(() => setProgress(CODE), []);

  useEffect(() => sound.setNight(mood.night), [mood.night]);

  // If the visitor stepped out before the room had loaded, go now.
  useEffect(() => {
    if (ready && view !== "page") setSettled(false);
  }, [ready, view]);

  const closeUp = view !== "room" && view !== "page" ? view : null;

  useEffect(() => {
    if (settled) {
      page.current!.style.transform = "";
      page.current!.style.visibility = "";
    }
    if (failed || !(settled || closeUp)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (held && closeUp !== "helmet" && closeUp !== "laptop") setHeld(null);
      else leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const loading = !lit;
  const outside = ready && lit && view !== "page";
  const curio = held ? CURIOS[held] : null;

  const soundButton = (style: string) => (
    <button onClick={toggleSound} aria-label={soundOn ? "Turn sound off" : "Turn sound on"} className={style}>
      {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
  const pagePill = `${pill} ${
    pageDark
      ? "border-white/20 bg-[#1a1a1a]/90 text-white hover:bg-[#2a2a2a]"
      : "border-black/20 bg-white/90 text-black hover:bg-[#eee]"
  }`;

  return (
    <div className="fixed inset-0 isolate overflow-hidden bg-black font-sans">
      {/* Hidden until the room is drawn, or it would show first. Its dock and pop-ups
          may only cover the room's own buttons once it fills the window. */}
      <div
        ref={page}
        data-page
        inert={!settled}
        style={{ transformOrigin: "0 0" }}
        className={`absolute inset-0 overflow-hidden bg-white ${settled ? "" : "isolate"} ${ready || settled ? "" : "invisible"}`}
      >
        {children}
      </div>

      {wanted && !failed && (
        <div
          className="absolute inset-0 z-10"
          style={{
            visibility: settled ? "hidden" : "visible",
            pointerEvents: outside ? "auto" : "none",
          }}
        >
          <SceneBoundary onError={fail}>
            <RoomScene
              view={view}
              settled={settled}
              mood={{ ...mood, pageDark }}
              held={held}
              nudges={nudges}
              page={page}
              tag={tag}
              onAction={act}
              onMiss={() => setHeld(null)}
              onArrive={() => setSettled(true)}
              onProgress={(done) => setProgress(CODE + (1 - CODE) * done)}
              open={open}
              onReady={() => setReady(true)}
              onError={fail}
            />
          </SceneBoundary>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 z-20">
        <AnimatePresence>
          {outside && (
            <motion.div key="room" {...fade} className="absolute inset-0 text-white">
              <div className="absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-black/50 to-transparent p-5 pb-16 md:p-8 md:pb-20">
                {closeUp ? (
                  <button onClick={leave} className={`${roomPill} px-4 py-2.5`}>
                    <ArrowLeft size={15} />
                    Step back
                  </button>
                ) : (
                  <p className="font-serif text-2xl italic tracking-wide md:text-3xl">{name}</p>
                )}
                <div className="flex gap-2">
                  {soundButton(`${roomPill} p-3`)}
                  <button onClick={() => flip("night")} aria-label={mood.night ? "Switch to day" : "Switch to night"} className={`${roomPill} p-3`}>
                    {mood.night ? <Sun size={16} /> : <Moon size={16} />}
                  </button>
                </div>
              </div>

              {/* Written on the curtain, pointing at the monitor */}
              <button
                ref={tag}
                onClick={enter}
                tabIndex={closeUp ? -1 : 0}
                aria-hidden={!!closeUp}
                className={`group pointer-events-auto absolute left-0 top-0 flex cursor-pointer items-end gap-1 pb-1 text-left font-serif italic outline-offset-4 transition-[color,opacity] duration-[2500ms] focus-visible:outline-2 ${
                  mood.night ? "text-[#fff1da] [text-shadow:0_0_18px_rgba(255,190,110,.55)]" : "text-[#2b2119]"
                } ${closeUp ? "pointer-events-none! opacity-0 duration-300!" : ""}`}
              >
                <svg viewBox="0 0 46 46" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="w-9 shrink-0 transition-transform duration-300 group-hover:-translate-x-1 md:w-11">
                  <motion.path d="M44 8C30 6 14 16 4 41" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9, duration: 0.9 }} />
                  <motion.path d="M3 29 4 41 14 35" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.7, duration: 0.4 }} />
                </svg>
                <span className="mb-5 w-min text-[25px] leading-[1.02] underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-300 group-hover:decoration-current md:mb-6 md:text-[33px]">
                  Explore my&nbsp;projects
                </span>
              </button>

              {/* Hidden finds, reachable from the keyboard too */}
              {!closeUp &&
                LOOKS.map(([to, label]) => (
                  <button key={to} onClick={() => act({ go: to })} className={`${roomPill} sr-only bottom-20 left-5 px-4 py-2.5 focus:not-sr-only focus:absolute!`}>
                    {label}
                  </button>
                ))}

              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16 text-center md:p-7 md:pt-20" aria-live="polite">
                {curio ? (
                  <motion.div key={curio.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    <p className="font-serif text-2xl italic md:text-3xl">{curio.title}</p>
                    {curio.note && <p className="mt-1 text-[14px] text-white/85">{curio.note}</p>}
                  </motion.div>
                ) : (
                  <p className="text-[13px] text-white/85">
                    {closeUp ? CLOSE_UPS[closeUp].hint : "Drag to look around. Almost everything does something."}
                  </p>
                )}
                {found.size > 0 && (
                  <p className="mt-1 text-[12px] text-white/70">
                    {found.size} of {TOTAL} little things found
                  </p>
                )}
                {!closeUp && (
                  <a
                    href="https://archive.org/details/rec_mobilemic19_2022_02_23_22_23_16"
                    target="_blank"
                    rel="noreferrer"
                    className="pointer-events-auto mt-1 text-[11px] text-white/60 underline-offset-2 hover:text-white hover:underline"
                  >
                    City recordings by Sukanta Majumdar, CC BY-SA 3.0, edited
                  </a>
                )}
              </div>
            </motion.div>
          )}
          {settled && !failed && (
            <motion.div key="page" {...fade} className="absolute left-4 top-4 flex gap-2">
              <button onClick={leave} disabled={view !== "page"} aria-label="Back to my room" className={`${pagePill} p-2.5 md:px-4 md:py-2`}>
                <DoorOpen size={16} />
                <span className="hidden md:inline">{view === "page" ? "Back to my room" : "Opening the room"}</span>
              </button>
              {soundButton(`${pagePill} p-2.5`)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false} onExitComplete={() => setOpen(true)}>
        {loading && <Loader key="loader" name={name} progress={progress} ready={ready} onLit={() => setLit(true)} onSkip={enter} />}
      </AnimatePresence>
      <noscript>
        <style>{"[data-loader]{display:none!important}[data-page]{visibility:visible!important}"}</style>
      </noscript>
    </div>
  );
}
