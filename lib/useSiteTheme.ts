import { useSyncExternalStore } from "react";

// The `dark` class on <html> is the single source of truth, so the portfolio on
// the monitor and the room around it always agree.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const read = () => document.documentElement.classList.contains("dark");
const toggle = () => {
  document.documentElement.classList.toggle("dark");
};

export function useSiteTheme() {
  return [useSyncExternalStore(subscribe, read, () => false), toggle] as const;
}
