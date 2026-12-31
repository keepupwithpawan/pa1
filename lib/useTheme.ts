import { useSyncExternalStore } from "react";

// The `dark` class on <html> is the single source of truth for every page. It is
// remembered on this device and, when signed in, synced through the database.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const read = () => document.documentElement.classList.contains("dark");

function apply(isDark: boolean) {
  localStorage.setItem("theme", isDark ? "dark" : "light");
  if (isDark !== read()) document.documentElement.classList.toggle("dark", isDark);
}

let signedIn = false;
let unsaved = false; // Toggled here, and the database doesn't know yet.
let syncing = false;

export const isThemeSynced = () => signedIn;

/** Saves a change made here, or else picks up one made on another device. */
export async function syncTheme() {
  if (syncing) return;
  syncing = true;
  try {
    do {
      if (unsaved && signedIn) {
        unsaved = false;
        const response = await fetch("/theme", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDark: read() }),
          keepalive: true, // Still saves if the page is closed straight away.
        }).catch(() => null);
        if (response?.status === 401) signedIn = false;
        else if (!response?.ok) {
          unsaved = true; // The next sync tries again.
          return;
        }
      } else {
        const response = await fetch("/theme", { cache: "no-store" });
        if (!response.ok) return;
        const saved: { signedIn: boolean; isDark: boolean | null } = await response.json();
        signedIn = saved.signedIn;
        if (!signedIn) unsaved = false; // Visitors keep their choice to themselves.
        else if (!unsaved && saved.isDark !== null) apply(saved.isDark);
      }
    } while (unsaved);
  } catch {
    // Offline: the next sync tries again.
  } finally {
    syncing = false;
  }
}

const toggle = () => {
  apply(!read());
  unsaved = true;
  syncTheme();
};

export function useTheme() {
  return [useSyncExternalStore(subscribe, read, () => false), toggle] as const;
}
