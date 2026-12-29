"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Flag, Grip, LayoutDashboard, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { PageTitle, Shell, TabDock } from "@/components/ui";
import { useTheme } from "@/lib/useTheme";
import { BuyView, GoalsView } from "./Lists";
import { DEFAULT_GOALS, DEFAULT_HABITS, END, START, type Day, type Docs, type Habit } from "./model";
import { Overview } from "./Overview";
import { TestBanner } from "./TestBanner";
import { TEST_TODAY, isTestId, readTestFlag, realView, testId, testView, writeTestFlag } from "./testMode";
import { Today } from "./Today";
import { usePlanner } from "./usePlanner";
import { YearView } from "./YearView";

const TABS = [
  { id: "over", label: "Overview", icon: LayoutDashboard },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "year", label: "Year", icon: Grip },
  { id: "goals", label: "Goals", icon: Flag },
  { id: "buy", label: "Buy", icon: ShoppingBag },
];

export interface ViewProps {
  docs: Docs;
  habits: Habit[];
  today: Date;
  update: (id: string, data: unknown) => void;
}

const withinYear = (day: Date) => (day < START ? START : day > END ? END : day);

/** How many core habits a day has ticked. One is enough for a good day. */
export const coreCount = (habits: Habit[], day?: Day) =>
  habits.filter((h) => h.core && day?.h?.[h.id]).length;

export function Planner() {
  const [isDark, toggleTheme] = useTheme();
  const { docs, status, update, clearTests } = usePlanner();
  const [testFlag, setTestFlag] = useState(false);
  const [tab, setTab] = useState("over");
  const [date, setDate] = useState<Date>(null);

  useEffect(() => {
    const now = new Date();
    const test = now < START && readTestFlag();
    setTestFlag(test);
    setDate(withinYear(test ? TEST_TODAY : now));
    const fromHash = () => {
      const id = location.hash.slice(1);
      if (TABS.some((t) => t.id === id)) setTab(id);
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);

  const select = (id: string) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
    scrollTo(0, 0);
  };

  const now = new Date();
  const early = now < START;
  // Ends by itself when the real year begins.
  const testing = testFlag && early;
  const today = testing ? TEST_TODAY : now;

  // From the overview, "Today" always means the actual day.
  const open = (id: string) => {
    if (id === "today") setDate(withinYear(today));
    select(id);
  };

  const setTesting = (on: boolean) => {
    writeTestFlag(on);
    setTestFlag(on);
    setDate(withinYear(on ? TEST_TODAY : new Date()));
  };

  const shown = docs && (testing ? testView(docs) : realView(docs));
  const save = (id: string, data: unknown) => {
    update(testing ? testId(id) : id, data);
  };
  const view = docs && date && {
    docs: shown,
    habits: shown.habits?.list ?? DEFAULT_HABITS,
    today,
    update: save,
  };
  const leftovers = docs && Object.keys(docs).some(isTestId);

  return (
    <Shell isDark={isDark}>
      {view && (early || leftovers) && (
        <TestBanner
          testing={testing}
          onStart={early && !testing ? () => setTesting(true) : undefined}
          onDelete={async () => {
            const deleted = await clearTests();
            if (deleted) setTesting(false);
            return deleted;
          }}
        />
      )}
      {!view ? (
        <PageTitle pill={status} title="Life, 2027" />
      ) : tab === "year" ? (
        <YearView {...view} status={status} onOpen={(d) => { setDate(d); select("today"); }} />
      ) : tab === "goals" ? (
        <GoalsView goals={shown.goals?.list ?? DEFAULT_GOALS} today={view.today} status={status} onChange={(list) => save("goals", { list })} />
      ) : tab === "buy" ? (
        <BuyView items={shown.wishlist?.list ?? []} status={status} onChange={(list) => save("wishlist", { list })} />
      ) : tab === "over" ? (
        <Overview {...view} status={status} go={open} />
      ) : (
        <Today {...view} status={status} date={date} setDate={setDate} />
      )}
      <TabDock
        tabs={TABS}
        active={tab}
        onSelect={select}
        link={{ id: "/admin", label: "Site admin", icon: SlidersHorizontal }}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    </Shell>
  );
}
