"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import s from "./Resume.module.css";

type ProjectProps = {
  no: string;
  title: string;
  summary: string;
  stack: string;
  detail: string;
  url?: string;
  link?: string;
};

export default function Project({ no, title, summary, stack, detail, url, link }: ProjectProps) {
  const [open, setOpen] = useState(false);
  return (
    <article className={s.project}>
      <h4>
        <button className={s.projectSummary} aria-expanded={open}
          aria-controls={`project-${no}`} onClick={() => setOpen(!open)}>
          <span className={s.projectNo} aria-hidden="true">{no}</span>
          <span className={s.projectTitle}>{title}</span>
          <span className={s.projectText}>{summary}</span>
          <Plus aria-hidden="true" />
        </button>
      </h4>
      <div className={s.panel} id={`project-${no}`} inert={!open} aria-hidden={!open}>
        <div>
          <div className={s.projectBody}>
            <p>{detail}</p>
            <p className={s.stack}>{stack}</p>
            {url && <a className={s.projectLink} href={url}>{link} ↗</a>}
          </div>
        </div>
      </div>
    </article>
  );
}
