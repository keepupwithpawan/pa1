// Home Screen widget for /life, run by the free Scriptable app on iPhone.
// Shows this month and today's habits. Tapping a habit ticks it.
// Widget parameter "test" uses the planner's test mode, before 1 January 2027.

const SITE = "https://www.pawankamat.com";
const KEY = "life-api-key";
const query = args.queryParameters;
const test = (query.test || args.widgetParameter || "").trim().toLowerCase() === "test";
const small = config.widgetFamily === "small";
const large = config.widgetFamily === "large";

const color = (light, dark) => Color.dynamic(new Color(light), new Color(dark));
const GROUND = color("#ffffff", "#111111");
const INK = color("#000000", "#ffffff");
const MUTED = color("#6b7280", "#a1a1aa");
const GREEN = color("#004f2d", "#8fe0b6");
const ON_GREEN = color("#ffffff", "#000000");
// The same greens as the year view: more of the core done, darker.
const LEVELS = [
  { fill: color("#ececec", "#292929"), ink: INK },
  { fill: color("#a9cdb9", "#1f4d37"), ink: INK },
  { fill: color("#4f9272", "#3f8f69"), ink: color("#000000", "#ffffff") },
  { fill: GREEN, ink: ON_GREEN },
];

const pad = (n) => String(n).padStart(2, "0");
const parse = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

async function api(tool, input) {
  const request = new Request(`${SITE}/api/tools/${tool}`);
  request.method = "POST";
  request.timeoutInterval = 15;
  request.headers = { Authorization: `Bearer ${Keychain.get(KEY)}`, "Content-Type": "application/json" };
  request.body = JSON.stringify(test ? { ...input, test: true } : input);
  const result = await request.loadJSON();
  if (result.error) throw new Error(result.error);
  return result;
}

async function load() {
  const now = new Date();
  const month = test || now.getFullYear() < 2027 ? "2027-01" : `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  return api("get_life", { from: `${month}-01` });
}

function text(parent, value, size, ink, bold) {
  const line = parent.addText(value);
  line.font = bold ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  line.textColor = ink;
  line.lineLimit = 1;
  line.minimumScaleFactor = 0.8;
  return line;
}

/** A fixed box with its content in the middle. */
function box(parent, width, height) {
  const stack = parent.addStack();
  stack.size = new Size(width, height);
  stack.centerAlignContent();
  return stack;
}

function calendar(parent, life, cellWidth, dot, gap) {
  const opened = life.today >= "2027";
  const today = opened ? parse(life.today) : new Date(2027, 0, 1);
  const year = today.getFullYear();
  const month = today.getMonth();
  const core = life.habits.filter((h) => h.core).map((h) => h.name);
  const levels = {};
  for (const day of life.days) {
    const done = day.habitsDone.filter((name) => core.includes(name)).length;
    levels[day.date] = done && Math.max(1, Math.round((done / core.length) * 3));
  }

  const grid = parent.addStack();
  grid.layoutVertically();
  const week = grid.addStack();
  for (const letter of "MTWTFSS") text(box(week, cellWidth, 12), letter, 9, MUTED);
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  for (let start = 1 - blanks; start <= count; start += 7) {
    grid.addSpacer(gap);
    const row = grid.addStack();
    for (let day = start; day < start + 7; day++) {
      const cell = box(row, cellWidth, dot);
      if (day < 1 || day > count) continue;
      const level = LEVELS[levels[`${year}-${pad(month + 1)}-${pad(day)}`] || 0];
      const circle = box(cell, dot, dot);
      circle.cornerRadius = dot / 2;
      const isToday = opened && day === today.getDate();
      const past = opened && day <= today.getDate();
      if (past) circle.backgroundColor = level.fill;
      if (isToday) {
        circle.borderWidth = 1.5;
        circle.borderColor = INK;
      }
      text(circle, String(day), dot > 18 ? 11 : 9, past ? level.ink : MUTED, isToday);
    }
  }
}

function habitRow(parent, life, habit, width, height) {
  const today = life.days.find((d) => d.date === life.today);
  const done = !!today && today.habitsDone.includes(habit.name);
  const row = parent.addStack();
  row.size = new Size(width, height);
  row.centerAlignContent();
  const ring = Math.min(20, height - 3);
  const mark = box(row, ring, ring);
  mark.cornerRadius = ring / 2;
  if (done) {
    mark.backgroundColor = GREEN;
    text(mark, "✓", ring * 0.6, ON_GREEN, true);
  } else {
    mark.borderWidth = 1.5;
    mark.borderColor = MUTED;
  }
  row.addSpacer(7);
  text(row, habit.name, large ? 14 : 13, done ? MUTED : INK);
  row.addSpacer();
  // Says what to change to, so tapping an out-of-date widget can't undo anything.
  if (life.today >= "2027") {
    const link = { habit: habit.id, done: done ? "0" : "1", date: life.today, ...(test && { test: "test" }) };
    const parts = Object.entries(link).map(([name, value]) => `${name}=${encodeURIComponent(value)}`);
    row.url = `scriptable:///run/${encodeURIComponent(Script.name())}?${parts.join("&")}`;
  }
}

function build(life) {
  const widget = new ListWidget();
  widget.backgroundColor = GROUND;
  widget.setPadding(14, 16, 14, 16);
  widget.url = `${SITE}/life#today`;
  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

  const opened = life.today >= "2027";
  const date = opened ? parse(life.today) : new Date(2027, 0, 1);
  const monthName = date.toLocaleDateString("en-IN", { month: "long" });
  const today = life.days.find((d) => d.date === life.today);
  const left = life.habits.length - (today ? today.habitsDone.length : 0);
  const status = !opened ? "Opens 1 January" : left ? `${left} left today` : "All done today";

  if (small) {
    text(widget, monthName, 13, INK, true);
    widget.addSpacer(4);
    calendar(widget, life, 18, 15, 2);
    return widget;
  }

  if (large) {
    const head = widget.addStack();
    head.centerAlignContent();
    text(head, monthName, 18, INK, true);
    head.addSpacer();
    text(head, status, 13, left ? MUTED : GREEN);
    widget.addSpacer(8);
    calendar(widget, life, 44, 23, 3);
    widget.addSpacer();
    const shown = life.habits.slice(0, 8);
    for (let i = 0; i < shown.length; i += 2) {
      const pair = widget.addStack();
      for (const habit of shown.slice(i, i + 2)) habitRow(pair, life, habit, 154, 30);
    }
    return widget;
  }

  const columns = widget.addStack();
  const month = columns.addStack();
  month.layoutVertically();
  text(month, monthName, 13, INK, true);
  month.addSpacer(4);
  calendar(month, life, 20, 16, 2);
  columns.addSpacer(16);
  const list = columns.addStack();
  list.layoutVertically();
  text(list, status, 13, left ? INK : GREEN, true);
  list.addSpacer(4);
  // Six fit. With more, what's left to do comes first so every habit gets a turn.
  const isDone = (habit) => !!today && today.habitsDone.includes(habit.name);
  const order = life.habits.length > 6 ? [...life.habits].sort((a, b) => Number(isDone(a)) - Number(isDone(b))) : life.habits;
  const shown = order.slice(0, 6);
  const height = Math.min(24, Math.floor(112 / shown.length));
  for (const habit of shown) habitRow(list, life, habit, 150, height);
  return widget;
}

function message(value) {
  const widget = new ListWidget();
  widget.backgroundColor = GROUND;
  widget.url = `${SITE}/life#today`;
  text(widget, value, 13, INK).lineLimit = 5;
  return widget;
}

if (config.runsInApp && !Keychain.contains(KEY)) {
  const ask = new Alert();
  ask.title = "Paste your MUSE_API_KEY";
  ask.addSecureTextField("Key");
  ask.addAction("Save");
  await ask.presentAlert();
  Keychain.set(KEY, ask.textFieldValue(0).trim());
}

let widget;
let failed = "";
try {
  if (query.habit) {
    await api("log_day", { date: query.date, habits: { [query.habit]: query.done === "1" } });
  }
  widget = build(await load());
} catch (error) {
  failed = error.message;
  widget = message(`Couldn’t load your planner. ${failed}`);
}
Script.setWidget(widget);
if (config.runsInApp) {
  if (failed || !query.habit) await widget.presentMedium();
  else App.close(); // Ticked: straight back to the Home Screen.
}
Script.complete();
