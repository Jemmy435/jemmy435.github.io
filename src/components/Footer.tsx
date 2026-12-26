import { site } from "@/content/site";
import { profile } from "@/content/profile";
import { plain } from "@/lib/todo";
import { T } from "./Text";

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap site-foot-inner">
        <span>© {new Date().getFullYear()} <T v={profile.name} /></span>
        <span>
          {site.footerNote} <a href={plain(site.sourceHref)}>View source</a>
        </span>
        <p className="site-foot-fan">{site.fanNote}</p>
      </div>
    </footer>
  );
}
