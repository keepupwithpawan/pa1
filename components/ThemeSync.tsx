"use client";

import { useEffect } from "react";
import { isThemeSynced, syncTheme } from "@/lib/useTheme";

const EVERY = 10_000;

/** Keeps light or dark the same on every device that is signed in. */
export function ThemeSync() {
  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden) syncTheme();
    };
    // Visitors have nothing to sync, so only signed-in devices keep checking.
    const timer = setInterval(() => {
      if (isThemeSynced()) onVisible();
    }, EVERY);
    syncTheme();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return null;
}
