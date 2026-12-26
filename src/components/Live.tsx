"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A figure that knows when it is on screen, so the flow in its pipes rests while nobody can see it. */
export function Live({ className, variant, children }: { className?: string; variant?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { el.dataset.live = String(!!e?.isIntersecting); }, { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <figure ref={ref} className={className} data-variant={variant}>{children}</figure>;
}
