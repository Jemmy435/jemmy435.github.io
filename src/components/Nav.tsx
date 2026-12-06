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

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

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
        {/* Says which mode is on; CSS picks the label from html[data-theme], so it is right before hydration */}
        <button type="button" className={s.modeBtn} onClick={toggleTheme}>
          <span className={s.modeLight}>
            Light mode<span className="sr-only"> (switch to dark mode)</span>
          </span>
          <span className={s.modeDark}>
            Dark mode<span className="sr-only"> (switch to light mode)</span>
          </span>
          <svg className={s.mini} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle className={s.miniPneuma} cx="8.5" cy="8.5" r="5" />
            <circle className={s.miniOusia} cx="15.5" cy="15.5" r="5" />
          </svg>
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
