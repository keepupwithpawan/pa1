import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  DEFAULT_GOALS, DEFAULT_HABITS, MOODS, YEAR, YEAR_DAYS, toKey,
  type Day, type Habit, type Item, type Quarter, type Scrap,
} from "@/app/life/model";
import { TEST_TODAY, testId } from "@/app/life/testMode";
import { deleteJournalPhoto } from "@/lib/journal";
import { previewLink } from "@/lib/preview";
import { searchSongs } from "@/lib/songs";
import { db } from "@/lib/supabase";
import { ToolError, tool, webLink } from "./tool";

const TIME_ZONE = "Asia/Kolkata";
const MAX_LENGTH = 200_000;
const ATTEMPTS = 5;

function database() {
  const client = db();
  if (!client) throw new ToolError("The database isn’t connected.");
  return client;
}

/**
 * Edits one record on top of its latest version. The planner may be saving the same
 * record from a browser, so if it changed in between, this reads it and tries again.
 */
async function change<T>(id: string, edit: (latest: T | undefined) => T): Promise<T> {
  const table = () => database().from("life_entries");
  for (let i = 0; i < ATTEMPTS; i++) {
    const found = await table().select("data, updated_at").eq("id", id);
    if (found.error) throw new Error(found.error.message);
    const row = found.data[0];
    const data = edit(row?.data);
    if (JSON.stringify(data).length > MAX_LENGTH) throw new ToolError("That entry is too long.");
    const updated_at = new Date().toISOString();
    if (row) {
      const saved = await table().update({ data, updated_at }).eq("id", id).eq("updated_at", row.updated_at).select("id");
      if (saved.error) throw new Error(saved.error.message);
      if (saved.data.length) return data;
    } else {
      const saved = await table().insert({ id, data, updated_at });
      if (!saved.error) return data;
      // 23505: someone else added it first.
      if (saved.error.code !== "23505") throw new Error(saved.error.message);
    }
  }
  throw new ToolError("The entry kept changing while saving. Try again.");
}

async function read(ids: string[]): Promise<Record<string, any>> {
  const { data, error } = await database().from("life_entries").select("id, data").in("id", ids);
  if (error) throw new Error(error.message);
  return Object.fromEntries(data.map((row) => [row.id, row.data]));
}

const todayKey = (test?: boolean) =>
  test ? toKey(TEST_TODAY) : new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });

/** The record a day is saved under. Like the planner, it takes no days still to come. */
function dayId(date: string | undefined, test: boolean | undefined) {
  const today = todayKey(test);
  if (test && todayKey() >= YEAR_DAYS[0]) throw new ToolError(`Test mode ended when ${YEAR} began.`);
  const day = date ?? today;
  if (!YEAR_DAYS.includes(day)) {
    throw new ToolError(`The journal only covers ${YEAR}, and ${day} isn’t in it. Before it opens, use test: true to try things out.`);
  }
  if (day > today) throw new ToolError(`${day} hasn’t happened yet. Today is ${today}.`);
  return { day, id: test ? testId(day) : day };
}

function findHabit(habits: Habit[], wanted: string) {
  const name = wanted.trim().toLowerCase();
  const habit = habits.find((h) => h.id === wanted) ?? habits.find((h) => h.name.trim().toLowerCase() === name);
  if (!habit) throw new ToolError(`No habit called “${wanted}”. The habits are: ${habits.map((h) => h.name).join(", ")}.`);
  return habit;
}

/** Adds to what's there. Text already present is left alone, so a repeated call is harmless. */
function append(old: string | undefined, text: string, separator: string) {
  if (!old) return text;
  return (separator + old + separator).includes(separator + text + separator) ? old : old + separator + text;
}

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").optional()
  .describe("YYYY-MM-DD. Leave out for today in India.");
const test = z.boolean().optional()
  .describe("Only before 1 January 2027: use the planner's test mode, where today is 31 January 2027. Test entries can be deleted in one go from the planner.");
const text = z.string().trim().min(1).max(20_000).optional();

const list = z.enum(["goals", "wishlist"]);
const quarter = z.number().int().min(1).max(4).optional().describe("1 to 4. Required for goals, ignored for the wishlist.");

/** Changes the items of the wishlist, or of one quarter's goals. */
async function changeItems(input: { list: "goals" | "wishlist"; quarter?: number }, edit: (items: Item[]) => Item[]) {
  if (input.list === "wishlist") {
    const saved = await change<{ list: Item[] }>("wishlist", (latest) => ({ ...latest, list: edit(latest?.list ?? []) }));
    return saved.list;
  }
  if (!input.quarter) throw new ToolError("Say which quarter (1 to 4) the goal belongs to.");
  const at = input.quarter - 1;
  const saved = await change<{ list: Quarter[] }>("goals", (latest) => ({
    ...latest,
    list: (latest?.list ?? DEFAULT_GOALS).map((q, i) => (i === at ? { ...q, items: edit(q.items) } : q)),
  }));
  return saved.list[at].items;
}

/** Where an item is, by its text. Items have no ids of their own. */
function findItem(items: Item[], wanted: string) {
  const name = wanted.trim().toLowerCase();
  const matches = items.flatMap((item, i) => (item.t.trim().toLowerCase() === name ? [i] : []));
  if (matches.length === 1) return matches[0];
  if (matches.length) throw new ToolError(`“${wanted}” is on the list more than once. Change it in the planner.`);
  throw new ToolError(`“${wanted}” isn’t on the list. It has: ${items.map((i) => i.t).join("; ") || "nothing yet"}.`);
}

const readable = (items: Item[]) => items.map(({ t, d, p }) => ({ text: t, done: d, price: p }));

export const lifeTools = [
  tool({
    name: "get_life",
    title: "Read the life planner",
    description:
      "Reads the private life planner: today's date, habits, quarterly goals, wishlist, and the journal days in a range (the last 7 days unless told otherwise). Call this first to learn the habit names.",
    input: z.strictObject({ from: date.describe("First day, YYYY-MM-DD."), to: date.describe("Last day, YYYY-MM-DD."), test }),
    kind: "read",
    run: async ({ from, to, test }) => {
      const today = todayKey(test);
      const last = to ?? today;
      const past = YEAR_DAYS.filter((day) => day <= last);
      const days = from ? past.filter((day) => day >= from) : past.slice(-7);
      const key = (id: string) => (test ? testId(id) : id);
      // Asking for a whole year by id would make too long an address.
      const range = days.length
        ? await database().from("life_entries").select("id, data").gte("id", key(days[0])).lte("id", key(days.at(-1)))
        : { data: [], error: null };
      if (range.error) throw new Error(range.error.message);
      const lists = await read(["habits", "goals", "wishlist", ...(test ? ["habits", "goals", "wishlist"].map(testId) : [])]);
      const latest = (id: string) => ((test && lists[testId(id)]) || lists[id])?.list;
      const habits: Habit[] = latest("habits") ?? DEFAULT_HABITS;
      const wanted = new Map(days.map((day) => [key(day), day]));
      return {
        today,
        habits: habits.map(({ id, name, core, target }) => ({ id, name, core, daysPerWeek: target })),
        goals: ((latest("goals") ?? DEFAULT_GOALS) as Quarter[]).map((q, i) => ({ quarter: i + 1, months: q.q, items: readable(q.items) })),
        wishlist: readable(latest("wishlist") ?? []),
        days: range.data
          .filter((row) => wanted.has(row.id))
          .sort((a, b) => a.id.localeCompare(b.id))
          .map((row) => describeDay(wanted.get(row.id), row.data, habits)),
      };
    },
  }),

  tool({
    name: "log_day",
    title: "Log a day",
    description:
      "Adds to one day of the life planner: ticks habits, sets the mood, and writes journal text. Only what you pass changes. Text is added after what's already there unless replace is true. For a workout, tick the training habit and put the details (exercises, sets, weights, duration) in journal.",
    input: z.strictObject({
      date,
      habits: z.record(z.string(), z.boolean()).optional()
        .describe('Habit names or ids from get_life, and whether each was done, such as {"Train": true}.'),
      mood: z.enum(MOODS as [string, ...string[]]).optional(),
      win: text.describe("A small win from the day. One line."),
      note: text.describe("A scrap: an overheard line or a stray thought. One line."),
      journal: text.describe("Anything else. Longer text and workout details go here."),
      tomorrow: text.describe("One thing for tomorrow. One line."),
      replace: z.boolean().optional().describe("Overwrite the text fields you pass instead of adding to them."),
      test,
    }),
    kind: "write",
    run: async (input) => {
      const { day, id } = dayId(input.date, input.test);
      const lists = await read(["habits", testId("habits")]);
      const habits: Habit[] = ((input.test && lists[testId("habits")]) || lists.habits)?.list ?? DEFAULT_HABITS;
      const ticks = Object.fromEntries(
        Object.entries(input.habits ?? {}).map(([name, done]) => [findHabit(habits, name).id, done]),
      );
      const write = (old: string | undefined, next: string | undefined, separator: string) =>
        next === undefined ? old : input.replace ? next : append(old, next, separator);
      const saved = await change<Day>(id, (latest) => ({
        ...latest,
        h: { ...latest?.h, ...ticks },
        mood: input.mood ?? latest?.mood,
        win: write(latest?.win, input.win, "; "),
        scrap: write(latest?.scrap, input.note, "; "),
        free: write(latest?.free, input.journal, "\n"),
        tom: write(latest?.tom, input.tomorrow, "; "),
      }));
      return describeDay(day, saved, habits);
    },
  }),

  tool({
    name: "attach_to_day",
    title: "Attach to a day",
    description:
      "Attaches one link, song or photo to a day's journal. Songs are looked up on Apple Music. For a photo, upload it with create_photo_upload (place: journal) first and pass its viewUrl.",
    input: z.strictObject({
      date,
      link: webLink.optional(),
      song: z.string().trim().min(2).max(100).optional().describe("Title and artist."),
      photo: z.string().regex(/^\/life\/photo\/[\w-]+\.\w+$/, "Use the viewUrl from create_photo_upload").optional(),
      test,
    }),
    kind: "write",
    run: async (input) => {
      const { day, id } = dayId(input.date, input.test);
      if ([input.link, input.song, input.photo].filter(Boolean).length !== 1) {
        throw new ToolError("Pass exactly one of link, song or photo.");
      }
      const scrap = await makeScrap(input);
      await change<Day>(id, (latest) => ({ ...latest, scraps: [...(latest?.scraps ?? []), scrap] }));
      return { date: day, attached: scrap };
    },
  }),

  tool({
    name: "remove_from_day",
    title: "Remove an attachment",
    description: "Removes a link, song or photo from a day, by the attachment id shown in get_life. A photo is deleted for good.",
    input: z.strictObject({ date, id: z.string(), test }),
    kind: "destructive",
    run: async (input) => {
      const { day, id } = dayId(input.date, input.test);
      let removed: Scrap | undefined;
      await change<Day>(id, (latest) => {
        removed = latest?.scraps?.find((s) => s.id === input.id);
        if (!removed) throw new ToolError(`Nothing with that id is attached to ${day}.`);
        return { ...latest, scraps: latest.scraps.filter((s) => s.id !== input.id) };
      });
      if (removed.type === "photo") await deleteJournalPhoto(removed.src);
      return { date: day, removed };
    },
  }),

  tool({
    name: "save_habit",
    title: "Add or change a habit",
    description: "Adds a habit to the planner, or changes one if you pass habit. This edits the list of habits; to tick one for a day, use log_day.",
    input: z.strictObject({
      habit: z.string().optional().describe("Name or id of the habit to change. Leave out to add one."),
      name: z.string().trim().min(1).max(100).optional(),
      core: z.boolean().optional().describe("Core habits decide whether a day counts as good."),
      daysPerWeek: z.number().int().min(1).max(7).optional(),
    }),
    kind: "write",
    run: async ({ habit, name, core, daysPerWeek }) => {
      const saved = await change<{ list: Habit[] }>("habits", (latest) => {
        const habits = latest?.list ?? DEFAULT_HABITS;
        const same = name && habits.find((h) => h.name.trim().toLowerCase() === name.toLowerCase());
        const old = habit ? findHabit(habits, habit) : undefined;
        if (same && same !== old) throw new ToolError(`There is already a habit called “${same.name}”.`);
        if (!old && !name) throw new ToolError("A new habit needs a name.");
        const next: Habit = {
          id: old?.id ?? randomUUID(),
          name: name ?? old.name,
          core: core ?? old?.core ?? false,
          target: daysPerWeek ?? old?.target ?? 7,
        };
        return { ...latest, list: old ? habits.map((h) => (h === old ? next : h)) : [...habits, next] };
      });
      return { habits: saved.list };
    },
  }),

  tool({
    name: "remove_habit",
    title: "Remove a habit",
    description: "Removes a habit from the planner. Its past ticks no longer show. Confirm with the user first.",
    input: z.strictObject({ habit: z.string().describe("Name or id.") }),
    kind: "destructive",
    run: async ({ habit }) => {
      const saved = await change<{ list: Habit[] }>("habits", (latest) => {
        const habits = latest?.list ?? DEFAULT_HABITS;
        const old = findHabit(habits, habit);
        return { ...latest, list: habits.filter((h) => h !== old) };
      });
      return { habits: saved.list };
    },
  }),

  tool({
    name: "save_list_item",
    title: "Add or change a goal or wishlist item",
    description: "Adds a goal or a thing to buy, or changes one if you pass item: rename it, tick it off, or set its price.",
    input: z.strictObject({
      list,
      quarter,
      item: z.string().optional().describe("Current text of the item to change. Leave out to add one."),
      text: z.string().trim().min(1).max(500).optional().describe("Text of the new item, or the new text of an existing one."),
      done: z.boolean().optional().describe("Whether the goal is reached or the thing is bought."),
      price: z.number().int().min(0).optional().describe("In rupees, wishlist only. 0 clears it."),
    }),
    kind: "write",
    run: async (input) => {
      if (input.list === "goals" && input.price !== undefined) throw new ToolError("Goals don’t have prices.");
      const items = await changeItems(input, (old) => {
        const at = input.item === undefined ? -1 : findItem(old, input.item);
        if (at < 0 && !input.text) throw new ToolError("A new item needs text.");
        if (at < 0 && old.some((i) => i.t.trim().toLowerCase() === input.text.toLowerCase())) {
          throw new ToolError(`“${input.text}” is already on the list. Pass it as item to change it.`);
        }
        const before: Item = old[at] ?? { t: input.text, d: false };
        const next: Item = {
          ...before,
          t: input.text ?? before.t,
          d: input.done ?? before.d,
          p: input.price === undefined ? before.p : input.price || undefined,
        };
        return at < 0 ? [...old, next] : old.map((item, i) => (i === at ? next : item));
      });
      return { items: readable(items) };
    },
  }),

  tool({
    name: "remove_list_item",
    title: "Remove a goal or wishlist item",
    description: "Removes an item from the goals or wishlist. To mark it done, use save_list_item instead.",
    input: z.strictObject({ list, quarter, item: z.string().describe("Text of the item.") }),
    kind: "destructive",
    run: async (input) => {
      const items = await changeItems(input, (old) => {
        const at = findItem(old, input.item);
        return old.filter((_, i) => i !== at);
      });
      return { items: readable(items) };
    },
  }),
];

/** A day with the planner's short field names spelled out. */
function describeDay(date: string, day: Day, habits: Habit[]) {
  return {
    date,
    habitsDone: habits.filter((h) => day.h?.[h.id]).map((h) => h.name),
    mood: day.mood || undefined,
    win: day.win || undefined,
    note: day.scrap || undefined,
    journal: day.free || undefined,
    tomorrow: day.tom || undefined,
    attachments: day.scraps?.length ? day.scraps : undefined,
  };
}

async function makeScrap({ link, song, photo }: { link?: string; song?: string; photo?: string }): Promise<Scrap> {
  const id = randomUUID();
  if (photo) return { id, type: "photo", src: photo };
  if (link) {
    if (!URL.canParse(link)) throw new ToolError("That isn’t a link.");
    // Plenty of sites block previews. The link is still worth keeping.
    return { id, type: "link", url: link, ...(await previewLink(link).catch(() => ({}))) };
  }
  const [found] = await searchSongs(song).catch(() => {
    throw new ToolError("Couldn’t reach Apple Music. Try again in a moment.");
  });
  if (!found) throw new ToolError(`Apple Music has no song matching “${song}”.`);
  return { id, type: "song", ...found };
}
