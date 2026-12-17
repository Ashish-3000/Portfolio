"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Link2, Plus } from "lucide-react";
import s from "./Resume.module.css";

type ProjectProps = {
  no: string;
  title: string;
  summary: string;
  stack: string;
  detail: string;
  url?: string;
};

export default function Project({ no, title, summary, stack, detail, url }: ProjectProps) {
  const [open, setOpen] = useState(false);
  const slug = title.toLowerCase().replaceAll(" ", "-");
  useEffect(() => {
    const reveal = () => {
      if (location.hash === "#" + slug) setOpen(true);
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [slug]);

  return (
    <article id={slug} className={s.project}>
      <div className={s.projectSummary}>
        <span className={s.projectNo} aria-hidden="true">{no}</span>
        <h3 className={s.projectTitle}>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer">{title} <ArrowUpRight aria-hidden="true" /></a>
          ) : (
            <a href={`#${slug}`} onClick={() => setOpen(true)}>{title} <Link2 aria-hidden="true" /></a>
          )}
        </h3>
        <button aria-expanded={open} aria-label={`${title} details`}
          aria-controls={`project-${no}`} onClick={() => setOpen(!open)}>
          <Plus aria-hidden="true" />
        </button>
        <p className={s.projectText}>{summary}</p>
      </div>
      <div className={s.panel} id={`project-${no}`} inert={!open} aria-hidden={!open}>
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
