import { experience, experienceHead } from "@/content/experience";
import { plain } from "@/lib/todo";
import { SectionHeading } from "./SectionHeading";
import { T } from "./Text";
import s from "./Timeline.module.css";

export function Timeline() {
  return (
    <section className="section" id={experienceHead.id} aria-labelledby="exp-h">
      <div className="wrap">
        <SectionHeading head={experienceHead} titleId="exp-h" />
        <ol className={s.timeline}>
          {experience.map((job) => (
            <li key={plain(job.title) + plain(job.when)} className={s.item}>
              <div className={s.when}>
                <T v={job.when} />
                {job.duration && <small><T v={job.duration} /></small>}
              </div>
              <div className={s.rail} aria-hidden="true"><span className={s.dot} /></div>
              <div className={s.body}>
                <h3 className={s.role}><T v={job.title} /></h3>
                <p className={s.org}><T v={job.org} /></p>
                {job.points.length > 0 && (
                  <ul className={s.pointsList}>
                    {job.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                )}
                {job.roles?.map((role) => (
                  <div key={plain(role.title)} className={s.subrole}>
                    <h4 className={s.subTitle}><T v={role.title} /></h4>
                    <ul className={s.pointsList}>
                      {role.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
