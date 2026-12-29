import { useState } from "react";
import { Bar, Label, PageTitle, Window } from "@/components/ui";
import { SERIES, YEAR, entryText, hasEntry, pastDays, plural, toKey, type Habit } from "./model";
import { coreCount, type ViewProps } from "./Planner";

// One green, light to dark. Level is the share of core habits done that day.
const LEVELS = [
  "bg-black/10 dark:bg-white/10",
  "bg-[#a9cdb9] dark:bg-[#1f4d37]",
  "bg-[#4f9272] dark:bg-[#3f8f69]",
  "bg-accent dark:bg-[#8fe0b6]",
];
export const dotColor = (count: number, habits: Habit[]) =>
  LEVELS[count && Math.max(1, Math.round((count / habits.filter((h) => h.core).length) * 3))];

const longDate = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long" });

export function YearView({ docs, habits, today, status, onOpen }: ViewProps & { status: string; onOpen: (d: Date) => void }) {
  const [hovered, setHovered] = useState("");
  const [shown, setShown] = useState(8);
  const now = toKey(today);

  const past = pastDays(docs, today);
  const good = past.filter((p) => coreCount(habits, p.day)).length;
  const entries = past.filter((p) => hasEntry(p.day)).reverse();

  return (
    <>
      <PageTitle pill={status} title="Your year in dots">
        {past.length ? `${plural(good, "good day")} so far. Darker means more of the core done.` : "Everything starts counting on 1 January."}
      </PageTitle>

      <Window name="almanac.map" className="mb-6">
        {/* Months run down the page on desktop and across it on phones. */}
        <div className="grid grid-cols-12 gap-1 md:grid-cols-1 md:gap-1.5" onMouseLeave={() => setHovered("")}>
          {Array.from({ length: 12 }, (_, m) => {
            const month = new Date(YEAR, m, 1);
            const days = new Date(YEAR, m + 1, 0).getDate();
            const count = past.filter((p) => p.date.getMonth() === m && coreCount(habits, p.day)).length;
            return (
              <div key={m} className="flex flex-col items-center gap-1 md:flex-row md:gap-1.5">
                <span className="text-[10px] text-gray-500 md:w-8 md:text-xs dark:text-zinc-400">{month.toLocaleDateString("en-IN", { month: "short" }).slice(0, 3)}</span>
                <div className="flex w-full flex-col items-center gap-1 md:grid md:flex-1 md:grid-cols-[repeat(31,minmax(0,1fr))] md:gap-1.5">
                  {Array.from({ length: days }, (_, i) => {
                    const date = new Date(YEAR, m, i + 1);
                    const key = toKey(date);
                    const n = coreCount(habits, docs[key]);
                    const label = `${longDate(date)}: ${plural(n, "core habit")}`;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-label={label}
                        onMouseEnter={() => setHovered(label)}
                        onFocus={() => setHovered(label)}
                        onClick={() => onOpen(date)}
                        className={`aspect-square w-full max-w-5 cursor-pointer rounded-full transition-transform hover:scale-125 ${dotColor(n, habits)} ${key === now ? "ring-2 ring-black ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#111]" : ""}`}
                      />
                    );
                  })}
                </div>
                <span className="mt-auto text-xs font-medium tabular-nums md:mt-0 md:w-6 md:text-right" title="Good days">{count}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 dark:text-zinc-400">
          <span>{hovered || "Tap a dot to open that day. The number is that month’s good days."}</span>
          <span className="flex items-center gap-1.5">
            None {LEVELS.map((level) => <span key={level} className={`size-3 rounded-full ${level}`} />)} All core habits
          </span>
        </div>
      </Window>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Window name="habits.log">
          <Label>Days done so far</Label>
          <ul className="space-y-4">
            {habits.map((habit) => {
              const n = past.filter((p) => p.day?.h?.[habit.id]).length;
              return (
                <li key={habit.id}>
                  <div className="mb-1.5 flex justify-between gap-3 text-sm">
                    <span>{habit.name}</span>
                    <span className="shrink-0 tabular-nums text-gray-500 dark:text-zinc-400">
                      {plural(n, "day")}{past.length > 0 && `, ${Math.round((n / past.length) * 100)}%`}
                    </span>
                  </div>
                  <Bar value={n} max={past.length} label={habit.name} color={SERIES[habit.core ? 0 : 1]} />
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex gap-4 text-xs text-gray-500 dark:text-zinc-400">
            {["Core", "Extras"].map((name, i) => (
              <span key={name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: SERIES[i] }} />{name}</span>
            ))}
          </p>
        </Window>
        <Window name="journal.log">
          <Label>Looking back</Label>
          {!entries.length && <p className="text-sm text-gray-500 dark:text-zinc-400">Your journal entries will collect here.</p>}
          <ul className="-mx-2">
            {entries.slice(0, shown).map(({ date, key, day }) => (
              <li key={key}>
                <button type="button" onClick={() => onOpen(date)} className="w-full cursor-pointer rounded-[8px] px-2 py-2.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                  <span className="flex justify-between text-xs text-gray-500 dark:text-zinc-400"><span>{longDate(date)}</span><span>{day.mood}</span></span>
                  <span className="line-clamp-2 text-sm">{entryText(day) || "Mood only"}</span>
                </button>
              </li>
            ))}
          </ul>
          {entries.length > shown && (
            <button type="button" onClick={() => setShown(shown + 20)} className="mt-2 cursor-pointer text-sm underline underline-offset-2">Show older</button>
          )}
        </Window>
      </div>
    </>
  );
}
