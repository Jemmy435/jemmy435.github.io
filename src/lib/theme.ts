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
let turns = 0;

/** Each theme's hero canvas, for the browser's toolbar colour on phones. */
export const CHROME = { light: "#f4f7fa", dark: "#0d1126" } as const;

function syncChrome(t: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", CHROME[t]);
}

export function setTheme(next: Theme) {
  const html = document.documentElement;
  // While this is set, buttons and links fade at the switch's pace instead of their quick hover timing,
  // and the hero's ambient orbs swell as they cross (800ms)
  html.dataset.switching = "";
  // The hero orb's vortex whirls a step on each switch, in the arriving form's own direction:
  // counter-clockwise into Ousia, clockwise into Pneuma (--turn)
  if (html.dataset.theme !== next) html.style.setProperty("--turn", String((turns += next === "dark" ? -1 : 1)));
  window.clearTimeout(settle);
  settle = window.setTimeout(() => delete html.dataset.switching, 900);
  html.dataset.theme = next;
  syncChrome(next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode: the choice just won't persist */
  }
}
