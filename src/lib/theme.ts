"use client";

import { useSyncExternalStore } from "react";

/** The theme lives on <html data-theme>. ThemeScript sets it before the first paint. */
export type Theme = "light" | "dark";

const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Current theme, or null during server rendering. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function setTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode: the choice just won't persist */
  }
}
