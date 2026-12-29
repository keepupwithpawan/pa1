import type { Docs } from "./model";

// Before the year starts, the planner can be tried out on a pretend date. What's
// saved then goes under "test-" ids, so it never mixes with the real entries.
const PREFIX = "test-";
const FLAG = "life-test";

export const TEST_TODAY = new Date(2027, 0, 31);
export const isTestId = (id: string) => id.startsWith(PREFIX);
export const testId = (id: string) => PREFIX + id;

export const readTestFlag = () => localStorage.getItem(FLAG) === "1";
export const writeTestFlag = (on: boolean) =>
  on ? localStorage.setItem(FLAG, "1") : localStorage.removeItem(FLAG);

/** What the pages see while testing: your lists to start from, and only test days. */
export function testView(docs: Docs): Docs {
  const { habits, goals, wishlist } = docs;
  const tests = Object.entries(docs)
    .filter(([id]) => isTestId(id))
    .map(([id, data]) => [id.slice(PREFIX.length), data]);
  return { habits, goals, wishlist, ...Object.fromEntries(tests) };
}

/** What the pages see normally: everything except the test entries. */
export const realView = (docs: Docs): Docs =>
  Object.fromEntries(Object.entries(docs).filter(([id]) => !isTestId(id)));
