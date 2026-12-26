"use client";

import { useState } from "react";
import type { SkillLevel } from "@/types/content";
import { skillGroups, skillsHead } from "@/content/skills";
import { plain } from "@/lib/todo";
import { SectionHeading } from "./SectionHeading";
import { T } from "./Text";
import s from "./Skills.module.css";

type Filter = "all" | SkillLevel;
const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All" },
  { id: "prod", label: "Production" },
  { id: "learn", label: "Learning" },
];

export function Skills() {
  const [filter, setFilter] = useState<Filter>("all");
  const show = (level: SkillLevel) => filter === "all" || filter === level;

  return (
    <section className="section" id={skillsHead.id} aria-labelledby="skills-h">
      <div className="wrap">
        <SectionHeading head={skillsHead} titleId="skills-h" />
        <div className={s.top}>
          <ul className={s.legend}>
            <li><span className={s.lv} data-level="prod" />Used in production</li>
            <li><span className={s.lv} data-level="learn" />Learning now</li>
          </ul>
          <div className={s.segmented} role="group" aria-label="Filter skills">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className={s.groups} data-filter={filter}>
          {skillGroups.map((g) => {
            const visible = g.skills.filter((sk) => show(sk.level));
            return (
              <div key={g.title} className={s.group} hidden={visible.length === 0}>
                <h3>{g.title}</h3>
                <ul>
                  {g.skills.map((sk) => (
                    <li key={plain(sk.name)} className={s.skill} data-level={sk.level} hidden={!show(sk.level)}>
                      <span className={s.lv} data-level={sk.level} aria-hidden="true" />
                      <T v={sk.name} />
                      <span className="sr-only">{sk.level === "prod" ? " (used in production)" : " (learning now)"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
