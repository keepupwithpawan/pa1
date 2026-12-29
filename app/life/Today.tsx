import { useCallback, useState } from "react";
import { Check, Pencil } from "lucide-react";
import { motion } from "framer-motion";
import { Bar, Button, Field, IconButton, Label, PageTitle, Window, inputClass } from "@/components/ui";
import { DayDial } from "./DayDial";
import { HabitEditor } from "./HabitEditor";
import { MOODS, MOOD_COLORS, START, YEAR_DAYS, addDays, plural, toKey, weekOf, type Day, type Habit } from "./model";
import { coreCount, type ViewProps } from "./Planner";
import { Scraps } from "./Scraps";
import { dotColor } from "./YearView";

export function Today({ docs, habits, today, update, status, date, setDate }: ViewProps & {
  status: string;
  date: Date;
  setDate: (d: Date) => void;
}) {
  const [editing, setEditing] = useState(false);
  // While the dial moves the title follows it; the page itself waits for it to stop.
  const [passing, setPassing] = useState<Date | null>(null);
  const settle = useCallback((d: Date) => {
    setPassing(null);
    setDate(d);
  }, [setDate]);
  const id = toKey(date);
  const day: Day = docs[id] ?? {};
  const locked = id > toKey(today);
  const early = today < START;
  const change = (patch: Partial<Day>) => update(id, (latest?: Day) => ({ ...latest, ...patch }));

  const week = weekOf(date);
  const done = (habit: Habit) => week.filter((d) => docs[toKey(d)]?.h?.[habit.id]).length;
  const isGood = (key: string) => coreCount(habits, docs[key]) > 0;
  const goodDays = week.filter((d) => isGood(toKey(d))).length;
  const note = docs[toKey(addDays(date, -1))]?.tom;
  const dots = YEAR_DAYS.map((key) => dotColor(coreCount(habits, docs[key]), habits)).join("|");

  const habitRow = (habit: Habit) => {
    const ticked = !!day.h?.[habit.id];
    const count = done(habit);
    return (
      <li key={habit.id}>
        <button
          type="button"
          aria-pressed={ticked}
          disabled={locked}
          onClick={() => change({ h: { ...day.h, [habit.id]: !ticked } })}
          className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-2 py-2.5 text-left transition-colors hover:bg-black/5 disabled:cursor-default disabled:opacity-60 dark:hover:bg-white/5"
        >
          <motion.span
            animate={{ scale: ticked ? [1, 1.25, 1] : 1 }}
            transition={{ duration: 0.3 }}
            className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${ticked ? "border-accent bg-accent text-white dark:border-[#8fe0b6] dark:bg-[#8fe0b6] dark:text-black" : "border-black/40 dark:border-white/30"}`}
          >
            {ticked && <Check size={14} strokeWidth={3} />}
          </motion.span>
          <span className="flex-1">{habit.name}</span>
          <span className="w-20 shrink-0">
            <span className="mb-1 block text-right text-xs tabular-nums text-gray-500 dark:text-zinc-400">
              {count} of {habit.target}
            </span>
            <Bar value={count} max={habit.target} label={`${habit.name} this week`} />
          </span>
        </button>
      </li>
    );
  };

  return (
    <>
      <PageTitle pill={status} title={(passing ?? date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} />

      <DayDial date={date} dots={dots} onPass={setPassing} onChange={settle} />

      {/* Below the dial, so it never shifts the dial under your finger. */}
      {(early || note) && (
        <p className="mb-2 text-center font-light text-gray-500 dark:text-gray-400">
          {early
            ? `Your journal opens on 1 January, in ${plural(Math.ceil((START.getTime() - today.getTime()) / 864e5), "day")}. Set up your habits and goals until then.`
            : <>Yesterday you wrote for today: <em className="font-serif text-lg text-black dark:text-white">{note}</em></>}
        </p>
      )}
      <p className="mb-6 text-center text-sm text-gray-500 dark:text-zinc-400">
        This week: {plural(goodDays, "good day")}
        {habits.filter((h) => h.target < 7).map((h) => `, ${h.name.toLowerCase()} ${done(h)} of ${h.target}`)}.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Window
          name="habits.txt"
          action={!editing && <IconButton label="Edit habits" className="size-7" onClick={() => setEditing(true)}><Pencil size={13} /></IconButton>}
        >
          {editing ? (
            <HabitEditor habits={habits} onChange={(list) => update("habits", { list })} onClose={() => setEditing(false)} />
          ) : (
            <>
              <Label>Core</Label>
              <p className="-mt-2 mb-2 text-sm text-gray-500 dark:text-zinc-400">Just one makes it a good day.</p>
              <ul className="-mx-2 mb-5">{habits.filter((h) => h.core).map(habitRow)}</ul>
              <Label>Nice extras</Label>
              <ul className="-mx-2">{habits.filter((h) => !h.core).map(habitRow)}</ul>
            </>
          )}
        </Window>

        <Window name="journal.txt">
          {/* A fieldset disables everything inside it at once. */}
          <fieldset disabled={locked} className="space-y-4">
            {locked && !early && <p className="text-sm text-gray-500 dark:text-zinc-400">This day hasn’t happened yet.</p>}
            <div role="group" aria-label="Mood">
              <Label>Mood</Label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((mood) => (
                  <Button key={mood} primary={day.mood === mood} aria-pressed={day.mood === mood} onClick={() => change({ mood: day.mood === mood ? "" : mood })}>
                    <span className="size-2 rounded-full border border-white/60" style={{ backgroundColor: MOOD_COLORS[mood] }} />
                    {mood}
                  </Button>
                ))}
              </div>
            </div>
            <Field label="A small win">
              <input className={inputClass} value={day.win ?? ""} onChange={(e) => change({ win: e.target.value })} />
            </Field>
            <Scraps
              key={id}
              note={day.scrap ?? ""}
              scraps={day.scraps ?? []}
              onNote={(scrap) => change({ scrap })}
              onScraps={(next) => update(id, (latest?: Day) => ({ ...latest, scraps: next(latest?.scraps ?? []) }))}
            />
            <Field label="Anything else">
              <textarea rows={5} className={inputClass} value={day.free ?? ""} onChange={(e) => change({ free: e.target.value })} />
            </Field>
            <Field label="One thing for tomorrow">
              <input className={inputClass} value={day.tom ?? ""} onChange={(e) => change({ tom: e.target.value })} />
            </Field>
          </fieldset>
        </Window>
      </div>
    </>
  );
}
