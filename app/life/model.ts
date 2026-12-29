/** Something attached to a day's journal. */
export type Scrap = { id: string } & (
  | { type: "photo"; src: string }
  | { type: "link"; url: string; title?: string; description?: string; image?: string; site?: string }
  | { type: "song"; title: string; artist: string; image?: string; url: string; audio?: string }
);

export interface Day {
  h?: Record<string, boolean>;
  mood?: string;
  win?: string;
  scrap?: string;
  scraps?: Scrap[];
  free?: string;
  tom?: string;
}
export interface Habit {
  id: string;
  name: string;
  /** Core habits decide whether a day counts as good. */
  core: boolean;
  /** Days per week to aim for. */
  target: number;
}
export interface Item {
  t: string;
  d: boolean;
  /** Price in rupees, for things to buy. */
  p?: number;
}
export interface Quarter {
  q: string;
  items: Item[];
}

/** Saved records by id: one per day, plus these three lists. */
export type Docs = {
  habits?: { list: Habit[] };
  goals?: { list: Quarter[] };
  wishlist?: { list: Item[] };
  [day: string]: any;
};

export const YEAR = 2027;
export const START = new Date(YEAR, 0, 1);
export const END = new Date(YEAR, 11, 31);
export const MOODS = ["Glowing", "Good", "Okay", "Tired", "Rough"];

// Checked for colour-blind separation between neighbours, in light and dark.
export const SERIES = ["#0b8a57", "#8b5cf6", "#cf8700", "#d6499a", "#2f7fe0", "#e8553f"];
export const QUARTER_COLORS = SERIES.slice(1, 5);
export const MOOD_COLORS: Record<string, string> = {
  Glowing: "#cf8700",
  Good: "#0b8a57",
  Okay: "#2f7fe0",
  Tired: "#d6499a",
  Rough: "#71717a",
};

export const DEFAULT_HABITS: Habit[] = [
  { id: "journal", name: "Journal", core: true, target: 7 },
  { id: "study", name: "Study", core: true, target: 7 },
  { id: "train", name: "Train", core: false, target: 5 },
  { id: "read", name: "Read a few pages", core: false, target: 7 },
];
export const DEFAULT_GOALS: Quarter[] = [
  "January to March",
  "April to June",
  "July to September",
  "October to December",
].map((q) => ({ q, items: [] }));

const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const inYear = (d: Date) => d.getFullYear() === YEAR;

/** The key of every day in the year, in order. */
export const YEAR_DAYS = Array.from({ length: 365 }, (_, i) => toKey(addDays(START, i)));

/** Monday to Sunday around a date. */
export const weekOf = (d: Date) => {
  const monday = addDays(d, -((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
};

/** Consecutive days up to today. Today itself doesn't break it until it's over. */
export function streak(today: Date, done: (key: string) => boolean) {
  let day = done(toKey(today)) ? today : addDays(today, -1);
  let count = 0;
  while (inYear(day) && done(toKey(day))) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** Every day of the year up to and including today. */
export function pastDays(docs: Docs, today: Date) {
  const days: { date: Date; key: string; day?: Day }[] = [];
  const last = toKey(today);
  for (let date = START; date <= END && toKey(date) <= last; date = addDays(date, 1)) {
    const key = toKey(date);
    days.push({ date, key, day: docs[key] });
  }
  return days;
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const hasEntry = (d?: Day) =>
  !!d && !!(d.mood || d.win || d.scrap || d.scraps?.length || d.free || d.tom);

/** One line that sums up a day's journal. */
export const entryText = (d: Day) => {
  const text = d.win || d.free || d.scrap;
  if (text) return text;
  const scrap = d.scraps?.[0];
  if (scrap?.type === "song") return `${scrap.title}, ${scrap.artist}`;
  if (scrap?.type === "link") return scrap.title || scrap.url;
  return scrap ? "A photo" : d.tom || "";
};

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
