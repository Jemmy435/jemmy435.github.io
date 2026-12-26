import type { SectionHead } from "@/types/content";

/** Hairline rule with a four-point star: the one ornament under section titles. */
export function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 108 14" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" focusable="false">
      <path d="M0 7h45M63 7h45" />
      <path d="M54 1.5 L55.5 5.5 L59.5 7 L55.5 8.5 L54 12.5 L52.5 8.5 L48.5 7 L52.5 5.5 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SectionHeading({ head, titleId }: { head: SectionHead; titleId: string }) {
  return (
    <div className="sec-head">
      <h2 id={titleId}>{head.title}</h2>
      <Ornament />
      <p>{head.intro}</p>
    </div>
  );
}
