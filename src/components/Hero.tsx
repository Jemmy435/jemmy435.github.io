import { profile } from "@/content/profile";
import { plain } from "@/lib/todo";
import { resolveHeroArt } from "@/lib/art";
import { Amplifier } from "./Amplifier";
import { HeroScene } from "./HeroScene";
import { Icon } from "./Icon";
import { T } from "./Text";
import s from "./Hero.module.css";

/**
 * The hero: the name and intro on the left, the amplifier on the right (its
 * orb switches the theme between Pneuma and Ousia), ambient light behind. Server component:
 * it looks for optional artwork in public/art/ at build time (src/content/art.ts).
 */
export function Hero() {
  const art = resolveHeroArt();
  return (
    <section id="hero" className={s.hero} aria-labelledby="name-h">
      <HeroScene art={art.backdrop} />
      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <p className={s.where}>
            <Icon name="pin" size={15} />
            <T v={profile.location} />
          </p>
          <h1 id="name-h" className={s.name}>
            <T v={profile.name} />
          </h1>
          <p className={s.lede}>
            <strong>{profile.headline}</strong> {profile.summary}
          </p>
          <div className={s.cta}>
            <a className={`btn ${s.primary}`} href="#work">View my work</a>
            <a className={`btn ${s.ghost}`} href={`mailto:${plain(profile.email)}`}>Email me</a>
            <span className={s.textLinks}>
              <a href={plain(profile.github)}>GitHub</a>
              {profile.linkedin && <a href={plain(profile.linkedin)}>LinkedIn</a>}
            </span>
          </div>
        </div>
        <div className={s.orbit}>
          <Amplifier art={art.vortex} className={s.amp} />
        </div>
      </div>
    </section>
  );
}
