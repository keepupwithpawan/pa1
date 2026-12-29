import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { Window } from "@/components/ui";
import { DEFAULT_GOALS, END, MOODS, MOOD_COLORS, QUARTER_COLORS, SERIES, START, YEAR, entryText, hasEntry, pastDays, plural, rupees, streak, toKey } from "./model";
import { coreCount, type ViewProps } from "./Planner";

const muted = "text-gray-500 dark:text-zinc-400";

/** A solid block of colour with one headline number. Opens the matching page. */
function Tile({ color, label, value, detail, onClick, children }: { color: string; label: string; value: ReactNode; detail: string; onClick: () => void; children?: ReactNode }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      style={{ backgroundColor: color }}
      className="group flex min-h-36 cursor-pointer flex-col justify-between rounded-[8px] p-4 text-left text-black"
    >
      <span className="flex w-full items-start justify-between text-sm font-medium">
        {label}
        <ArrowUpRight size={16} className="opacity-40 transition-opacity group-hover:opacity-100" />
      </span>
      <span>
        <span className="block font-serif text-5xl leading-none">{value}</span>
        <span className="mt-1.5 block text-[13px] text-black/70">{detail}</span>
        {children}
      </span>
    </motion.button>
  );
}

function Ring({ value, max, color, track, size, children }: { value: number; max: number; color: string; track?: string; size: string; children: ReactNode }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center ${size}`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3" className={track} {...(!track && { stroke: color, opacity: 0.25 })} />
        {value > 0 && (
          <motion.circle
            cx="18" cy="18" r="16" fill="none" strokeWidth="3" strokeLinecap="round" stroke={color}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: Math.min(1, value / max) }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
      {children}
    </span>
  );
}

export function Overview({ docs, habits, today, status, go }: ViewProps & { status: string; go: (tab: string) => void }) {
  const past = pastDays(docs, today);
  const passed = past.length;
  const early = today < START;
  const isGood = (key: string) => coreCount(habits, docs[key]) > 0;
  const good = past.filter((p) => isGood(p.key));
  const entries = past.filter((p) => hasEntry(p.day)).reverse();
  const run = streak(today, isGood);
  const core = habits.filter((h) => h.core);
  const doneToday = coreCount(habits, docs[toKey(today)]);

  const months = Array.from({ length: 12 }, (_, m) => ({
    name: new Date(YEAR, m, 1).toLocaleDateString("en-IN", { month: "long" }),
    days: new Date(YEAR, m + 1, 0).getDate(),
    count: good.filter((p) => p.date.getMonth() === m).length,
  }));
  const moods = MOODS.map((mood) => ({ mood, count: past.filter((p) => p.day?.mood === mood).length }));
  const moodTotal = moods.reduce((sum, m) => sum + m.count, 0);
  const goals = docs.goals?.list ?? DEFAULT_GOALS;
  const quarterIndex = early ? 0 : Math.floor(today.getMonth() / 3);
  const quarter = goals[quarterIndex];
  const nextGoals = quarter?.items.filter((g) => !g.d).slice(0, 5) ?? [];
  const wishes = docs.wishlist?.list ?? [];
  const bought = wishes.filter((w) => w.d).length;
  const toBuy = wishes.filter((w) => !w.d);
  const cost = toBuy.reduce((sum, w) => sum + (w.p ?? 0), 0);
  const latest = entries.find((e) => entryText(e.day));

  return (
    <>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl italic tracking-wide md:text-5xl">Overview</h1>
        <p role="status" className="rounded-full border border-black/40 px-4 py-1.5 text-[13px] font-medium dark:border-white/20 dark:text-white/70">{status}</p>
      </header>

      <div className="mb-4 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <section className="col-span-2 flex items-center justify-between gap-4 rounded-[8px] bg-accent p-6 text-white lg:row-span-2 lg:flex-col lg:items-start">
          <div>
            <h2 className="font-serif text-3xl leading-tight italic md:text-4xl">The grand tour, {YEAR}</h2>
            <p className="mt-2 text-sm text-white/75">One good day at a time.</p>
          </div>
          <div className="flex items-center gap-5 lg:w-full lg:justify-between">
            <p className="hidden lg:block">
              <span className="block font-serif text-7xl leading-none">
                {early ? Math.ceil((START.getTime() - today.getTime()) / 864e5) : passed}
              </span>
              <span className="mt-2 block text-sm text-white/75">
                {early ? "days until it begins" : `days in, ${365 - passed} still ahead`}
              </span>
            </p>
            <Ring value={passed} max={365} color="#ffe27a" track="stroke-white/20" size="size-24 md:size-36">
              <span className="text-center">
                <span className="block font-serif text-2xl leading-none md:text-4xl">{Math.floor((passed / 365) * 100)}%</span>
                <span className="text-[11px] text-white/75 md:text-xs">of the year</span>
              </span>
            </Ring>
          </div>
        </section>

        <Tile color="#ffe27a" label="Today" value={`${doneToday}/${core.length}`} detail={early ? "opens on 1 January" : "of the core done"} onClick={() => go("today")} />
        <Tile color="#ffc2d1" label="Good days" value={good.length} detail={passed ? `${Math.round((good.length / passed) * 100)}% of days so far` : "start counting on 1 January"} onClick={() => go("year")} />
        <Tile color="#d6c8ff" label="Streak" value={run} detail={`good ${run === 1 ? "day" : "days"} in a row`} onClick={() => go("year")} />
        <Tile color="#cdee8f" label="Journal" value={entries.length} detail={entries.length === 1 ? "day written" : "days written"} onClick={() => go("year")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Window name="good-days-by-month">
          <ol className="flex h-44 gap-1.5 md:gap-2">
            {months.map(({ name, days, count }, m) => (
              <li key={name} title={`${name}: ${plural(count, "good day")} of ${days}`} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="h-4 text-xs font-medium tabular-nums">{count || ""}</span>
                <span className="relative w-full flex-1 overflow-hidden rounded-[4px] bg-[#0b8a57]/12 dark:bg-white/10">
                  <motion.span
                    className="absolute inset-x-0 bottom-0 rounded-t-[4px]"
                    style={{ backgroundColor: SERIES[0] }}
                    initial={{ height: 0 }}
                    animate={{ height: `${(count / days) * 100}%` }}
                    transition={{ type: "spring", stiffness: 90, damping: 18, delay: m * 0.03 }}
                  />
                </span>
                <span className={`text-[11px] ${muted}`}><span className="sr-only">{name}: {count} good days</span><span aria-hidden>{name[0]}</span></span>
              </li>
            ))}
          </ol>
        </Window>

        <Window name="the-route">
          <button type="button" onClick={() => go("goals")} className="grid h-44 w-full cursor-pointer grid-cols-4 items-center gap-2">
            {goals.map(({ q, items }, i) => {
              const done = items.filter((g) => g.d).length;
              const [from, to] = q.split(" to ").map((month) => month.slice(0, 3));
              return (
                <span key={q} className="flex flex-col items-center gap-3">
                  <Ring value={done} max={items.length} color={QUARTER_COLORS[i]} size="size-16 md:size-20">
                    <span className="text-sm font-medium tabular-nums md:text-base">{done}/{items.length}</span>
                  </Ring>
                  <span className="flex items-center gap-1.5 text-xs">
                    <span className="size-2 rounded-full" style={{ backgroundColor: QUARTER_COLORS[i] }} />
                    {from}–{to}
                  </span>
                </span>
              );
            })}
          </button>
        </Window>

        <Window name="next-up">
          <button type="button" onClick={() => go("goals")} className="block w-full cursor-pointer text-left">
            <span className="mb-3 block font-serif text-2xl italic">{quarter?.q}</span>
            {nextGoals.map((goal, i) => (
              <span key={i} className="flex items-center gap-3 border-b border-black/10 py-2.5 text-sm last:border-0 dark:border-white/10">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: QUARTER_COLORS[quarterIndex] }} />
                {goal.t}
              </span>
            ))}
            {!nextGoals.length && (
              <span className={`block text-sm ${muted}`}>{quarter?.items.length ? "Every goal this quarter is done." : "Add your first goals for this quarter."}</span>
            )}
          </button>
        </Window>

        <div className="grid gap-4">
          <Window name="moods">
            <div className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10" aria-hidden>
              {moods.filter((m) => m.count).map(({ mood, count }) => (
                <span key={mood} title={`${mood}: ${plural(count, "day")}`} style={{ flexGrow: count, backgroundColor: MOOD_COLORS[mood] }} />
              ))}
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {moods.map(({ mood, count }) => (
                <li key={mood} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: MOOD_COLORS[mood] }} />
                  {mood} <span className={`tabular-nums ${muted}`}>{count}</span>
                </li>
              ))}
            </ul>
            {!moodTotal && <p className={`mt-3 text-sm ${muted}`}>Pick a mood in your journal and it will show here.</p>}
          </Window>

          <button type="button" onClick={() => go("buy")} className="cursor-pointer rounded-[8px] bg-[#ffb59e] p-5 text-left text-black">
            <span className="flex items-start justify-between text-sm font-medium">Things to buy <ArrowUpRight size={16} className="opacity-40" /></span>
            <span className="mt-2 block font-serif text-3xl">{wishes.length ? `${bought} of ${wishes.length} bought` : "Start a list"}</span>
            <span className="mt-1 block text-[13px] text-black/70">
              {cost > 0 && `${rupees(cost)} to go. `}
              {toBuy.length > 0 ? `Next: ${toBuy.slice(0, 3).map((w) => w.t).join(", ")}` : wishes.length ? "Nothing left on the list." : "Add the things you’re saving for."}
            </span>
          </button>
        </div>
      </div>

      {latest && (
        <figure className="mt-4 rounded-[8px] bg-[#fdf6b2] p-6 text-center text-black">
          <blockquote className="mgz-hand line-clamp-3 text-2xl">{entryText(latest.day)}</blockquote>
          <figcaption className="mt-2 text-xs text-black/70">From your journal, {latest.date.toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</figcaption>
        </figure>
      )}
    </>
  );
}
