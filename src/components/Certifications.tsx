import type { CredentialGroup } from "@/types/content";
import { certifications } from "@/content/certifications";
import { gearPath } from "@/lib/gear";
import { SectionHeading } from "./SectionHeading";
import s from "./Certifications.module.css";

const RIM = gearPath(20, 27, 24.6);
const STAR = "M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z";

/** A brass medal: a toothed rim around a four-point star. Generic, with no vendor marks. */
function Medal() {
  return (
    <svg className={s.medal} viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
      <path d={RIM} className={s.rim} />
      <circle r="20" className={s.ring} />
      <circle r="16.5" className={s.dash} />
      <path d={STAR} className={s.star} />
    </svg>
  );
}

/** Laurel sprigs either side of the award. */
function Laurel() {
  const leaves = [0, 1, 2, 3, 4].map((i) => {
    const t = 0.12 + i * 0.2;
    const x = (1 - t) ** 2 * -14 + 2 * (1 - t) * t * -24 + t * t * -16;
    const y = (1 - t) ** 2 * 18 + 2 * (1 - t) * t * 2 + t * t * -16;
    return { x: +x.toFixed(1), y: +y.toFixed(1), a: -62 + i * 24 };
  });
  const sprig = (
    <g>
      <path d="M-14 18 Q-24 2 -16 -16" fill="none" />
      {leaves.map((l) => <ellipse key={l.a} cx={l.x} cy={l.y} rx="4.4" ry="1.8" transform={`rotate(${l.a} ${l.x} ${l.y})`} />)}
    </g>
  );
  return (
    <svg className={s.laurel} viewBox="-30 -22 60 44" aria-hidden="true" focusable="false">
      {sprig}
      <g transform="scale(-1 1)">{sprig}</g>
      <text x="0" y="6" textAnchor="middle" className={s.place}>1</text>
    </svg>
  );
}

function Group({ g }: { g: CredentialGroup }) {
  return (
    <div className={s.group}>
      <h3 className={s.groupTitle}>{g.title}</h3>
      <ul className={s.list}>
        {g.items.map((c) => (
          <li key={c.name} className={s.item}>
            <span className={s.itemName}>{c.name}</span>
            <span className={s.itemIssuer}>
              {c.issuer}
              {c.href && (
                <>
                  {" "}
                  <a className={s.link} href={c.href} target="_blank" rel="noopener noreferrer">
                    View credential<span className="sr-only"> for {c.name}</span>
                  </a>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Certifications() {
  const { featured, groups, award } = certifications;
  return (
    <section className="section" id={certifications.id} aria-labelledby="certs-h">
      <div className="wrap">
        <SectionHeading head={certifications} titleId="certs-h" />

        <ul className={s.featured}>
          {featured.map((c) => (
            <li key={c.name} className={s.feature}>
              <Medal />
              <div>
                <p className={s.issuer}>{c.issuer}</p>
                <h3 className={s.name}>{c.name}</h3>
                {c.href && <a className={s.link} href={c.href} target="_blank" rel="noopener noreferrer">View credential</a>}
              </div>
            </li>
          ))}
        </ul>

        {/* Shorter lists and the award on the left, the longest list on the right */}
        <div className={s.grid}>
          <div className={s.col}>
            {groups.slice(0, -1).map((g) => <Group key={g.title} g={g} />)}
            {award && (
              <div className={s.award}>
                <Laurel />
                <div>
                  <p className={s.issuer}>Award</p>
                  <h3 className={s.name}>{award.name}</h3>
                  <p className={s.event}>{award.event}, {award.issuer}</p>
                </div>
              </div>
            )}
          </div>
          <div className={s.col}>
            {groups.slice(-1).map((g) => <Group key={g.title} g={g} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
