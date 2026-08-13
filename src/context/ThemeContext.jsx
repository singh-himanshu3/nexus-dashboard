import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./contexts";
import { readStorage, writeStorage } from "../lib/storage";

const THEME_KEY = "dashboard_theme";

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    const saved = readStorage(THEME_KEY);
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });

  useEffect(() => {
    writeStorage(THEME_KEY, isDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((prev) => !prev), []);
  const value = useMemo(() => ({ isDark, toggleTheme }), [isDark, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
