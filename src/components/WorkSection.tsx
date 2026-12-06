import { projects, work } from "@/content/projects";
import { Astrolabe } from "./Astrolabe";
import { HydroConduit } from "./HydroConduit";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";
import s from "./WorkSection.module.css";

/** Projects on a drafting table: a hairline astrolabe behind the heading and a glass conduit feeding each card. */
export function WorkSection() {
  return (
    <section className={`section ${s.work}`} id={work.id} aria-labelledby="work-h">
      <div className={`wrap ${s.inner}`}>
        <Astrolabe className={s.astrolabe} />
        <SectionHeading head={work} titleId="work-h" />
        <div className={`cards ${s.cards}`}>
          <HydroConduit />
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      </div>
    </section>
  );
}
