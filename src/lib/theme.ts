"use client";

import { useSyncExternalStore } from "react";

/**
 * The theme lives on <html data-theme>: "dark" is Ousia (the default), "light"
 * is Pneuma. ThemeScript sets it before the first paint.
 */
export type Theme = "light" | "dark";

const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Current theme, or null during server rendering. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

let settle = 0;

/** The top of each theme's hero sky, for the browser's toolbar colour on phones. */
export const CHROME = { light: "#4aa0ea", dark: "#060d29" } as const;

function syncChrome(t: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", CHROME[t]);
}

export function setTheme(next: Theme) {
  const html = document.documentElement;
  // While this is set, buttons and links fade over the theme's 600ms instead of their quick hover timing
  html.dataset.switching = "";
  window.clearTimeout(settle);
  settle = window.setTimeout(() => delete html.dataset.switching, 700);
  html.dataset.theme = next;
  syncChrome(next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode: the choice just won't persist */
  }
}
