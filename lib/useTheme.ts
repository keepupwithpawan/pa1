import { useEffect, useState } from "react";

/** Light or dark for the private pages, remembered on this device. */
export function useTheme() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => setIsDark(localStorage.getItem("theme") === "dark"), []);
  const toggle = () => {
    localStorage.setItem("theme", isDark ? "light" : "dark");
    setIsDark(!isDark);
  };
  return [isDark, toggle] as const;
}
