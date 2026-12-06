import { profile } from "@/content/profile";
import { plain } from "@/lib/todo";
import { Icon } from "./Icon";
import { LakeScene } from "./LakeScene";
import { T } from "./Text";
import { ThemeOrbs } from "./ThemeOrbs";
import s from "./Hero.module.css";

/** Name and intro on the left; the theme orbs float over the lake city on the right. */
export function Hero() {
  return (
    <section className={s.hero} aria-labelledby="name-h">
      <LakeScene />
      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <p className={s.where}>
            <Icon name="pin" size={16} />
            <T v={profile.location} />
          </p>
          <h1 id="name-h" className={`display ${s.name}`}>
            <T v={profile.name} />
          </h1>
          <p className={s.lede}>
            <strong>{profile.headline}</strong> {profile.summary}
          </p>
          <div className={s.cta}>
            <a className="btn btn-primary" href="#work">View my work</a>
            <a className="btn btn-ghost" href={`mailto:${plain(profile.email)}`}>Email me</a>
            <span className={s.textLinks}>
              <a href={plain(profile.github)}>GitHub</a>
              {profile.linkedin && <a href={plain(profile.linkedin)}>LinkedIn</a>}
            </span>
          </div>
        </div>
        <div className={s.orbit}>
          <ThemeOrbs className="size-[var(--orb)]" />
          <span className={s.reflection} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
