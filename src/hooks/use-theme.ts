import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "brand-theme";
const ORDER: ThemeMode[] = ["auto", "light", "dark"];

function readMode(): ThemeMode {
  const explicit = document.documentElement.getAttribute("data-theme");
  return explicit === "light" || explicit === "dark" ? explicit : "auto";
}

function resolve(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  return mode === "auto" ? (prefersDark ? "dark" : "light") : mode;
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() =>
    typeof document === "undefined" ? "auto" : readMode(),
  );
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setPrefersDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const cycle = useCallback(() => {
    const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
    if (next === "auto") {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* storage unavailable */
      }
    } else {
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage unavailable */
      }
    }
    setMode(next);
  }, [mode]);

  return { mode, resolved: resolve(mode, prefersDark), cycle };
}
