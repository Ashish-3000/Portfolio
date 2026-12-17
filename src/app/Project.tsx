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
};

export default function Project({ no, title, summary, stack, detail }: ProjectProps) {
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
      <div className={s.panel} id={`project-${no}`} aria-hidden={!open}>
        <div>
          <div className={s.projectBody}>
            <p>{detail}</p>
            <p className={s.stack}>{stack}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
