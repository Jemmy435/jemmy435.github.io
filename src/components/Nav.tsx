"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { profile } from "@/content/profile";
import { Icon } from "./Icon";
import { T } from "./Text";
import { setTheme, useTheme } from "@/lib/theme";
import s from "./Nav.module.css";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const theme = useTheme();
  const progress = useRef<HTMLSpanElement>(null);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");
  const current = theme === "light" ? site.themes.light : site.themes.dark;
  const other = theme === "light" ? site.themes.dark : site.themes.light;

  // Scroll progress, shown as a water line under the bar
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      progress.current?.style.setProperty("--p", p.toFixed(4));
      setScrolled(scrollY > 8);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);

  // Highlight the section in view
  useEffect(() => {
    const sections = site.nav.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={s.nav} data-scrolled={scrolled} data-open={open}>
      <div className={`wrap ${s.inner}`}>
        <a className={s.brand} href="#top" aria-label="Back to top">
          {/* The site's water-drop mark, the same as the browser tab icon */}
          <svg className={s.seal} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
            <circle cx="32" cy="32" r="29" fill="#0a2238" stroke="#b08a3e" strokeWidth="3" />
            <path d="M32 14c6 7.6 9 12.6 9 16.8a9 9 0 0 1-18 0C23 26.6 26 21.6 32 14z" fill="#58d0da" />
            <path d="M19 46h26" stroke="#b08a3e" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className={s.brandName}><T v={profile.name} /></span>
        </a>
        <nav aria-label="Sections">
          <ul className={s.links} id="menu">
            {site.nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Names the theme that is on. CSS picks the icon and label from html[data-theme], so they are right before hydration */}
        <button type="button" className={s.modeBtn} onClick={toggleTheme} title={`${current.name}: ${current.meaning}. Switch to ${other.name}.`}>
          <span className={s.modeIcon} aria-hidden="true">
            <svg className={s.moon} viewBox="0 0 24 24" focusable="false">
              <path d="M19.6 15.1A8.3 8.3 0 0 1 8.9 4.4a8.3 8.3 0 1 0 10.7 10.7z" />
              <path d="M16.6 4.2l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z" />
            </svg>
            <svg className={s.sun} viewBox="0 0 24 24" focusable="false">
              <circle cx="12" cy="12" r="4.4" />
              <path d="M12 2.2v3M12 18.8v3M2.2 12h3M18.8 12h3M5.1 5.1l2.1 2.1M16.8 16.8l2.1 2.1M5.1 18.9l2.1-2.1M16.8 7.2l2.1-2.1" />
            </svg>
          </span>
          <span className={s.modeLabel}>
            <span className={s.labelOusia}>
              {site.themes.dark.name}
              <span className="sr-only"> theme on, switch to {site.themes.light.name}</span>
            </span>
            <span className={s.labelPneuma}>
              {site.themes.light.name}
              <span className="sr-only"> theme on, switch to {site.themes.dark.name}</span>
            </span>
          </span>
        </button>
        <button
          type="button"
          className={`${s.iconBtn} ${s.menuBtn}`}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      <span className={s.progress} ref={progress} aria-hidden="true" />
    </header>
  );
}
