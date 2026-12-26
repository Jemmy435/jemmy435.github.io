"use client";

import { useState } from "react";
import { contact, profile } from "@/content/profile";
import { plain } from "@/lib/todo";
import { Icon } from "./Icon";
import { T } from "./Text";
import { Ornament } from "./SectionHeading";
import s from "./Contact.module.css";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const email = plain(profile.email);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${email}`;
    }
  };

  return (
    <section className="section" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <div className={`panel ${s.panel}`}>
          <div className={s.text}>
            <h2 id="contact-h" className={s.title}>{contact.title}</h2>
            <Ornament />
            <p>{contact.intro}</p>
          </div>
          <div className={s.box}>
            <div className={s.row}>
              <a className={s.addr} href={`mailto:${email}`}><T v={profile.email} /></a>
              <button type="button" className="btn btn-ghost" onClick={copy}>
                <Icon name={copied ? "check" : "copy"} size={16} />
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className={s.links}>
              <a href={plain(profile.github)}>GitHub</a>
              {profile.linkedin && <a href={plain(profile.linkedin)}>LinkedIn</a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
