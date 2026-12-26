import { projects, work } from "@/content/projects";
import { GearTrain } from "./GearTrain";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";
import s from "./WorkSection.module.css";

/** Projects on a drafting table, with hairline clockwork turning behind the heading. */
export function WorkSection() {
  return (
    <section className={`section ${s.work}`} id={work.id} aria-labelledby="work-h">
      <div className={`wrap ${s.inner}`}>
        <GearTrain className={s.astrolabe} />
        <SectionHeading head={work} titleId="work-h" />
        <div className={`cards ${s.cards}`}>
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      </div>
    </section>
  );
}
